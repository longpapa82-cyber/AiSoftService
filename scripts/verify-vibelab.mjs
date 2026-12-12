// 바이브랩(vibelab) 신규 서비스 검증 — 다중 뷰포트 오버플로·랭킹 피드 렌더·coming_soon 배지·reduce-motion.
// 사용: node scripts/verify-vibelab.mjs (preview 서버가 :4173에서 떠 있어야 함)
import { chromium } from 'playwright';

const browser = await chromium.launch();
let pass = true;
const log = (ok, m) => {
  if (!ok) pass = false;
  console.log(`${ok ? '✅' : '❌'} ${m}`);
};

const VIEWPORTS = [320, 375, 768, 1024, 1440];

// 1) 다중 뷰포트 가로 오버플로 0 (전 서비스 공통 불변식)
for (const w of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });
  const overflow = await page.evaluate(
    () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
  );
  log(overflow === 0, `[${w}px] 가로 오버플로 ${overflow}px`);
  await ctx.close();
}

// 2) 바이브랩 섹션 존재 + 랭킹 피드 렌더 + coming_soon 배지
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle' });

  const section = page.locator('#promo-vibelab');
  const exists = (await section.count()) > 0;
  log(exists, `#promo-vibelab 섹션 존재`);

  if (exists) {
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500); // 업보트 카운트업(durationMs 1400) 완주 대기

    // 랭킹 피드 작품 3개 렌더 (홍보웹 Showcase 상위 3)
    const names = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return [...(root?.querySelectorAll('*') ?? [])]
        .map((e) => e.textContent?.trim())
        .filter((t) => t && ['PixelForge', 'Flowboard', 'Prism UI'].includes(t));
    });
    log(
      names.includes('PixelForge') && names.includes('Flowboard') && names.includes('Prism UI'),
      `랭킹 피드 작품 3개 렌더 (${[...new Set(names)].join(', ') || 'none'})`
    );

    // 업보트 수치 카운트업 — 412에서 시작해 useLiveUpvotes 틱으로 상향 드리프트(#112).
    // 라이브 피드라 정확히 412가 아닌 412 이상(413·414…)이 정상 — 하한만 검증.
    const topVoteOk = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return [...(root?.querySelectorAll('*') ?? [])]
        .map((e) => e.textContent?.trim())
        .some((t) => /^\d{3}$/.test(t ?? '') && Number(t) >= 412);
    });
    log(topVoteOk, `1위 업보트 수치 카운트업(≥412, 라이브 틱 상향)`);

    // iOS 출시 완료 → App Store 활성 링크(id6841915325) 렌더
    const iosLink = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return [...(root?.querySelectorAll('a') ?? [])].some((a) =>
        a.href.includes('apps.apple.com/kr/app/id6841915325')
      );
    });
    log(iosLink, `App Store 활성 링크(id6841915325) 렌더`);

    // Android는 출시 준비 중 → "준비 중" 배지 잔존(iOS 아닌 Android에 한함)
    const androidPending = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return /준비\s*중/.test(root?.textContent ?? '');
    });
    log(androidPending, `Android "준비 중" 배지 잔존`);

    // 웹사이트 CTA 링크가 홍보웹 canonical로 연결(주 CTA 유지)
    const webLink = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return [...(root?.querySelectorAll('a') ?? [])].some((a) =>
        a.href.includes('longpapa82-cyber.github.io/vibelab-web')
      );
    });
    log(webLink, `홍보웹 CTA 링크(vibelab-web) 연결`);
  }
  await ctx.close();
}

await browser.close();
console.log(pass ? '\n✅ VIBELAB VERIFY PASS' : '\n❌ VIBELAB VERIFY FAIL');
process.exit(pass ? 0 : 1);
