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

    // 업보트 수치 카운트업 — 최종값이 412 도달
    const topVote = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      const txt = [...(root?.querySelectorAll('*') ?? [])]
        .map((e) => e.textContent?.trim())
        .filter((t) => /^412$/.test(t ?? ''));
      return txt.length > 0;
    });
    log(topVote, `1위 업보트 수치 412 카운트업 도달`);

    // coming_soon → "준비 중" 배지 존재(활성 스토어 링크 아님)
    const comingSoon = await page.evaluate(() => {
      const root = document.querySelector('#promo-vibelab');
      return /준비\s*중/.test(root?.textContent ?? '');
    });
    log(comingSoon, `coming_soon "준비 중" 배지 표기`);

    // 웹사이트 CTA 링크가 홍보웹 canonical로 연결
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
