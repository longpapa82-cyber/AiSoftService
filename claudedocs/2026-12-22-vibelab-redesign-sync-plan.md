# 바이브랩(VibeLab) 홈 재설계 → 통합 랜딩 반영 상세 계획

- **작성일**: 2026-12-22
- **대상 서비스**: `vibelab` (order 13, 통합 랜딩의 13번째·최신 서비스)
- **트리거**: vibelab.link 홈페이지가 **전면 재설계**됨 → 이쪽 랜딩의 브랜드 룸을 라이브와 정합
- **브랜치**: `feat/integrated-landing`
- **사용자 결정(확정)**:
  1. 쇼케이스 피드를 **실제 AI Soft 서비스**(숏킷·도란도란·FitSnap·Voice Buddy·로픽)로 교체
  2. 포지셔닝을 **전면 반영**("코드 한 줄 몰라도 OK" 노코드·누구나)

---

## 1. 배경 — 무엇이 바뀌었나

라이브 `https://vibelab.link/`(WebFetch 실측)와 현재 브랜드 룸(`src/data/services.ts` 1541~1682)을 비교.

| 요소 | 현재 (랜딩) | 재설계 (vibelab.link) | 변경 |
|---|---|---|---|
| **헤드라인** | "밤새 만든 그 작품, / 오늘의 **랭킹에**" | "AI로 만든 작품을, / **세상에 보여주세요**" | ✅ 교체 |
| **포지셔닝** | 바이브코딩 **메이커 커뮤니티**(개발자 중심) | **노코드** — "코드 한 줄 몰라도 괜찮아요"(누구나) | ✅ 전면 전환 |
| **서브카피** | "바이브코딩으로 만든 작품을 올리면 메이커들이…" | "코드 한 줄 몰라도 괜찮아요. 아이디어를 앱·웹으로 만들고, 여기서 공유하고 응원받으세요." | ✅ 교체 |
| **benefit(WHY)** | 작품 등록 / 업보트·랭킹 / 메이커 커뮤니티 | ① 서랍 속 작품에게 관객을 ② 첫 좋아요·댓글 ③ 실시간 랭킹 ④ 포트폴리오 | ✅ 정렬 |
| **HOW IT WORKS** | (없음) | 3-step: 업로드 → 반응 → 메이커 정체성 축적 | ⚠️ 신규(선택) |
| **쇼케이스 피드** | 가상 작품 5개(PixelForge 등) | **실제 서비스** 숏킷·도란도란·FitSnap·Voice Buddy·로픽 | ✅ 교체(확정) |
| **CTA** | web(주) + iOS(보조) + Android 준비중 | "작품 둘러보기" + "지금 시작하기" | — 유지(링크 동일) |
| **좌하단 위젯** | `$ npm create vibe@latest` 개발 터미널 | (노코드 메시지와 상충) | ✅ 비개발 톤으로 교체 |
| **테마/모션** | 인디고+민트 라이트 에디토리얼 × 글래스 | 동일 계열(클린 모던, 중립 배경) | — 유지 |

**핵심 진단**: 아키텍처 변경이 아니라 **데이터 레이어 리프레시**다.
`rankingFeed` 비주얼 구조(등록→업보트→랭킹 루프)는 재설계에도 그대로 유효(라이브도 실시간 랭킹·좋아요·피드 유지). 따라서 **컴포넌트 재작성 없이** `services.ts`의 vibelab 블록 중심으로 카피·피드 데이터를 교체하고, 노코드 톤과 상충하는 1개 위젯만 손본다.

---

## 2. 변경 범위(파일)

| 파일 | 변경 | 비고 |
|---|---|---|
| `src/data/services.ts` | **주 변경** — vibelab 블록(1541~1682)의 copy·features·highlights·rankingFeed·promo | 데이터만 |
| `src/sections/PromoSection.tsx` | **소폭** — 좌하단 `vibeTerminal` 위젯을 노코드 톤으로(문구만) 또는 제거 | 라인 541~558 |
| `src/sections/PromoSection.module.css` | 위젯 유지 시 무변경 / 제거 시 미사용 스타일 정리 | 선택 |
| `index.html` | JSON-LD/noscript의 vibelab 설명 문구 동기(description 변경 시) | SEO 정합 |

> 메모리 #112~#115 교훈대로 **전부 `:global(#promo-vibelab)` 또는 vibelab 데이터에만 스코프** → 타 12개 서비스 회귀 0.

---

## 3. 단계별 작업

### Phase 1 — 카피/포지셔닝 전면 전환 (services.ts)

**1-A. 상단 메타(name/tagline/description)**
- `tagline`: `'바이브코딩 작품을 공유하고 발견하다'`
  → `'코드 한 줄 몰라도, 누구나 만들고 공유하는 곳'` (노코드 톤)
- `description`: 개발자 중심 → "AI로 아이디어를 앱·웹으로 만들고, 서랍에 넣어두지 말고 바이브랩에 올려 발견·응원받는 커뮤니티" 톤으로 재작성.

**1-B. promo 히어로 카피**
- `kicker`: `'Vibe Coding Community'` → `'No-Code · Anyone Can Make'` (또는 `'누구나 만드는 AI 작품'`)
- `headline` + `headlineAccent`:
  - 현재: `'밤새 만든 그 작품,\n오늘의 '` + accent `'랭킹에'`
  - 변경: `'AI로 만든 작품을,\n'` + accent `'세상에 보여주세요'`
  - ⚠️ 렌더러(`PromoSection.tsx` 462~471)는 **마지막 줄 끝에 accent**를 붙임. headline 2번째 줄을 빈 문자열로 두면 accent가 단독 줄로 → 라이브의 "세상에 보여주세요"가 강조 줄로 자연스럽게 렌더. (줄바꿈·accent 조합은 실측 스크린샷으로 확인)
- `subcopy`: 라이브 문구로 교체 — `'코드 한 줄 몰라도 괜찮아요. 아이디어를 앱·웹으로 만들고, 여기서 공유하고 응원받으세요.'`

**1-C. features(3종, 하단 카드)** — 라이브 WHY 4카드를 3개로 압축(이 랜딩은 3-card 그리드):
- 서랍 속 작품에게 **관객**을 (아이콘 `visibility` 또는 기존 `rocket_launch`)
- 첫 **좋아요·댓글**로 피드백 (아이콘 `favorite`/`forum`)
- **실시간 랭킹 + 포트폴리오** 축적 (아이콘 `trending_up`)
- ⚠️ 아이콘 키는 `LINE_ICONS` 또는 `iconFor` 폴백 매핑 **반드시 확인**(메모리 #93·#112 교훈: 미매핑 시 런타임 ◆ 폴백, tsc 사각).

**1-D. highlights(3칩)** — 노코드 톤으로:
- `{ value: '노코드', label: '코딩 0줄' }`
- `{ value: '무료', label: '등록·좋아요·댓글' }`
- `{ value: '실시간', label: '작품 랭킹' }`
- 아이콘 매핑 동일 확인.

### Phase 2 — 쇼케이스 피드를 실제 서비스로 교체 (확정)

라이브 피드가 노출하는 실제 서비스: **숏킷·도란도란·FitSnap·Voice Buddy·로픽**.

**2-A. 데이터 소스 결정(권장안 먼저)**

- **옵션 A(권장) — `SERVICES` 배열에서 파생**:
  동일 랜딩에 이미 존재하는 형제 서비스의 `name`/`iconUrl`/`tagline`을 재사용 → 형제 서비스 변경 시 드리프트 0. `rankingFeed.works`를 하드코딩 대신 `SERVICES.filter(id ∈ [...])`로 매핑.
  - 장점: 단일 진실 소스(SoT), 유지보수 최소.
  - 단점: `rankingFeed` 타입에 `cover`(Unsplash URL) 대신 로컬 `iconUrl`을 쓰게 되어 **비주얼이 커버 이미지→아이콘**으로 바뀜 → `RankingFeedVisual`의 `rankFeatCover`/`rankPostThumb`가 아이콘용으로 보이도록 CSS 소폭 조정 필요(배경 패딩/contain). 라이브도 썸네일이라 커버형이 더 근접할 수 있음 → **2-B 참고**.

- **옵션 B — vibelab.link 실제 썸네일 추출**:
  라이브 피드의 서비스별 커버 이미지를 그대로 가져와 `cover`에 박음(현 구조 그대로, CSS 무변경). 각 서비스의 홍보 썸네일을 `src/assets/promo/vibelab/`에 반입하거나 원격 URL 사용.
  - 장점: 라이브와 픽셀 근접, 컴포넌트/CSS 무변경.
  - 단점: 이미지 출처·사이즈 관리, 썸네일 변경 시 수동 동기.

> **결정 필요 지점**: 실행 단계 진입 시 옵션 A/B 중 택1. 기본은 **B(현 구조 유지·라이브 근접)**로 가되, 이미지 확보가 어려우면 A로 폴백. (이 선택은 CSS 변경량을 좌우하므로 Phase 2 착수 직전 1회 확정)

**2-B. works 내용(5개, 투표수 내림차순 유지)**
각 항목: `name`(서비스명) / `tagline`(한 줄 설명) / `maker`(제작사 표기, 예 `aisoft`) / `votes`(예시 수치) / `type`(web|app) / `tags` / `cover`.
- 라이브 설명 기준 tagline 예: 숏킷="유튜브 영상 30초 요약", 도란도란="AI 친구 상담", FitSnap="AI 가상 피팅", Voice Buddy="실시간 통역", 로픽="AI 계약서 분석".
- `maker`는 가상 핸들(`dev_bear` 등) 대신 **`aisoft`/`AI Soft`** 통일(실제 제작사).
- `rank`/`votes`는 **예시**임을 disclaimer에 명시(아래 2-C).

**2-C. disclaimer 문구 조정**
현재: "표시된 작품·메이커·수치는…예시이며 실제 이용자·실적이 아닙니다."
→ 실제 서비스로 바뀌므로 **"작품은 실제 AI Soft 서비스이나, 순위·수치는 서비스 소개를 위한 예시"**로 정정(수치만 예시임을 분명히).

### Phase 3 — 노코드 톤 상충 위젯 정리 (PromoSection.tsx)

좌하단 `vibeTerminal`(`$ npm create vibe@latest`, 라인 541~558)은 **개발자 터미널** → 노코드 메시지와 상충.
- **택1**:
  - (권장) 문구를 비개발 톤으로 교체: 터미널 UI는 유지하되 명령을 `아이디어 → 앱·웹 → 공유` 같은 **노코드 스텝 칩**으로, 또는 "스크린샷 한 장이면 등록 끝" 카피 위젯으로.
  - 또는 위젯 **제거**(빈 공간은 highlights/CTA가 메움) + 관련 CSS(`vibeTerminal*`) 정리.
- `aria-hidden` 유지(장식), reduce-motion 가드 유지.

### Phase 4 — SEO/메타 동기 (index.html)

- vibelab 관련 JSON-LD `description`/noscript 설명이 있으면 **Phase 1의 새 description과 문구 동기**(메모리 #114·#115 패턴: sameAs·noscript 동기 필수).
- `links`(web/ios/androidPending)·`status: live`·`order 13`는 **불변**(URL·출시상태 변경 아님).

### Phase 5 — 검증

메모리 #112~#115에서 확립된 vibelab 검증 루틴 그대로:
1. `tsc` 그린 (아이콘 키 미매핑 시 여기선 안 잡힘 → 아래 3·4로 보강).
2. `npm run build` 그린.
3. **Playwright 다중 뷰포트 실측**(1920·1440·768·390):
   - 오버플로 0
   - 헤드라인 2줄 + accent 줄 정상 렌더(잘림 없음)
   - 랭킹 피드 5개 렌더 + 실제 서비스명 노출
   - highlights 3칩 아이콘 ◆ 폴백 **0**
   - 라이브 업보트 틱(`useLiveUpvotes`) 동작 — 멀티프레임 실측(#114: 틱 상향 드리프트 주의, 정확일치 assertion 금지)
4. **reduce-motion 가드**: 모션 전부 정지(stuck-invisible baseline 비교로 회귀 0 증명).
5. **회귀 격리 증명**: 변경이 `#promo-vibelab`/vibelab 데이터에만 — 타 12개 서비스 번들 불변(소스 grep + dist 델타).
6. ⚠️ `verify-vibelab.mjs`가 있으면(#114에서 갱신) **새 카피·새 피드에 맞춰 assertion 갱신** 필요("랭킹에"→"세상에" 등 stale 문구 제거).

---

## 4. 리스크 & 주의

| 리스크 | 대응 |
|---|---|
| 아이콘 키 미매핑 → 런타임 ◆ (tsc 사각) | Phase 1·3에서 `LINE_ICONS`/`iconFor` grep 선확인(#93·#112) |
| headline accent 줄바꿈 깨짐 | 렌더러는 "마지막 줄 끝 accent" → 실측 스크린샷으로 2줄+accent 확인 |
| 실제 서비스 이미지 확보(옵션 B) | 확보난이도 높으면 옵션 A(SERVICES 파생)로 폴백 |
| `verify-vibelab.mjs` stale assertion | 새 카피/피드 기준으로 갱신(#114 교훈) |
| 노코드 톤 vs 개발 터미널 상충 | Phase 3에서 위젯 교체/제거 |
| 라이브 검증 샌드박스 제약 | 번들 content-hash 바이트일치 + 콘텐츠 출현으로 최신 서빙 증명(#87·#115) |

---

## 5. 산출물 / 완료 기준(DoD)

- [ ] vibelab 헤드라인·서브카피·kicker가 라이브 노코드 메시지와 정합
- [ ] features 3종 + highlights 3칩 노코드 톤, 아이콘 ◆ 폴백 0
- [ ] 랭킹 피드 5개 = 실제 AI Soft 서비스(숏킷·도란·FitSnap·Voice Buddy·로픽)
- [ ] disclaimer가 "수치만 예시" 톤으로 정정
- [ ] 개발 터미널 위젯 → 노코드 톤 교체 또는 제거
- [ ] index.html SEO 설명 동기(description 변경 시)
- [ ] tsc·build 그린 / Playwright 4뷰포트 오버플로 0 / reduce-motion 정지 / 타 12서비스 회귀 0
- [ ] (배포·push·메모리 저장은 사용자 확인 후 별도)

---

## 6. 열린 결정(실행 직전 1회 확정)

1. **쇼케이스 이미지 전략**: 옵션 B(라이브 썸네일 반입, CSS 무변경·권장) vs 옵션 A(SERVICES 아이콘 파생, CSS 소폭 조정).
2. **HOW IT WORKS 3-step 섹션**: 신규 비주얼로 추가할지(라이브엔 있음) vs 이번 범위에서 제외(현 3-card 그리드로 충분). 기본=제외(스코프 최소), 요청 시 추가.
3. **좌하단 위젯**: 노코드 톤 교체 vs 완전 제거.
