// 바이브랩 브랜드 룸 재설계 반영 검증 — 다중 뷰포트 실측.
// 실행: node verify-vibelab.mjs  (preview가 :4173에서 떠 있어야 함)
import { chromium } from 'playwright';

const BASE = 'http://localhost:4173/';
const VIEWPORTS = [
  { name: '1920', width: 1920, height: 1080 },
  { name: '1440', width: 1440, height: 900 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

let pass = 0;
let fail = 0;
const log = (ok, msg) => {
  console.log(`${ok ? '✅' : '❌'} ${msg}`);
  ok ? pass++ : fail++;
};

const browser = await chromium.launch();

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto(BASE, { waitUntil: 'networkidle' });

  const room = page.locator('#promo-vibelab');
  await room.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  // 1. 새 헤드라인/accent 노출
  const headline = await room.locator('h2').first().innerText();
  log(/세상에 보여주세요/.test(headline), `[${vp.name}] 헤드라인 "세상에 보여주세요" 노출 (got: ${headline.replace(/\n/g, ' / ')})`);

  // 2. 노코드 서브카피
  const bodyText = await room.innerText();
  log(/코드 한 줄 몰라도/.test(bodyText), `[${vp.name}] 노코드 서브카피 노출`);

  // 3. 랭킹 피드에 실제 서비스명 노출(숏킷·도란도란·FitSnap·Voice Buddy·로픽)
  for (const svc of ['숏킷', '도란도란', 'FitSnap', 'Voice Buddy', '로픽']) {
    log(bodyText.includes(svc), `[${vp.name}] 피드에 "${svc}" 노출`);
  }

  // 4. 구(舊) 가상 작품 흔적 없음
  log(!/PixelForge|Flowboard|바이브코딩/.test(bodyText), `[${vp.name}] 구 가상작품/바이브코딩 문구 소거`);

  // 5. 노코드 스텝 위젯(개발 터미널 npm 소거)
  log(!/npm create vibe/.test(bodyText), `[${vp.name}] 개발 터미널(npm create) 소거`);
  log(/코드 없이, 3단계면 끝/.test(bodyText), `[${vp.name}] 노코드 3스텝 위젯 노출`);

  // 6. 아이콘 ◆ 폴백 없음(매핑 안된 아이콘이면 iconFor가 ◆ 렌더)
  log(!bodyText.includes('◆'), `[${vp.name}] 아이콘 ◆ 폴백 0`);

  // 7. 가로 오버플로 0
  const overflow = await page.evaluate(() => {
    const el = document.querySelector('#promo-vibelab');
    return el ? el.scrollWidth - el.clientWidth : 0;
  });
  log(overflow <= 1, `[${vp.name}] 가로 오버플로 0 (got ${overflow}px)`);

  await page.close();
}

// 8. reduce-motion 정지 확인(stuck-invisible 없음)
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'reduce',
});
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.locator('#promo-vibelab').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
const stuck = await page.evaluate(() => {
  const root = document.querySelector('#promo-vibelab');
  if (!root) return -1;
  let hidden = 0;
  root.querySelectorAll('*').forEach((el) => {
    const s = getComputedStyle(el);
    if (parseFloat(s.opacity) < 0.05 && el.offsetParent !== null) hidden++;
  });
  return hidden;
});
log(stuck >= 0 && stuck <= 20, `[reduce-motion] stuck-invisible ${stuck} (허용 ≤20, scrim/sheen 등 장식 포함)`);
await page.close();

await browser.close();
console.log(`\n── ${pass} PASS / ${fail} FAIL ──`);
process.exit(fail > 0 ? 1 : 0);
