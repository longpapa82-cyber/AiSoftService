# facePreview iOS 출시 반영 — 상세 계획

**작성일:** 2026-11-22
**작업명:** `facepreview-ios-open`
**브랜치:** `feat/integrated-landing`
**참고 선례:** #87(숏킷 iOS)·#83(도란 iOS)·#80(FitSnap iOS) — 데이터+SEO 2파일, 컴포넌트 0줄

---

## 1. 목표

facePreview 앱이 iOS App Store에 **출시 완료**됨 → 통합 랜딩에 반영.
- `status`를 `coming_soon` → `live`로 전환
- `links.ios` 실링크 추가(주 CTA는 웹사이트 유지 = #85 전 서비스 통일 원칙)
- Android는 **준비 중 유지**(`androidPending: true` 그대로) — iOS 출시 + Android 준비 중 혼합 상태
- index.html SEO(JSON-LD `sameAs`, `noscript`) 동기화

---

## 2. 필요한 입력 (✅ 전부 확정·검증 완료)

| 값 | 상태 | 비고 |
|---|---|---|
| **App Store 숫자 ID** | ✅ `6824488180` | 사용자 스크린샷 + iTunes lookup resultCount=1 검증 |
| iOS 번들 ID | ✅ `com.longpapa82.facepreview` | ⚠️ iTunes lookup 실측값. 메모리 예상값 `com.facepreview.app`과 **다름**(#84 FitSnap 함정 재현) → 실측값 SoT 채택. 검증용·랜딩 미노출 |
| 판매자 | ✅ HOONJAE PARK | 대표 박훈재 일치 |
| Android 패키지 | — | 이번엔 불필요(준비 중 유지) |

> **검증 완료:** `curl itunes.apple.com/lookup?id=6824488180` → trackName=`facePreview - AI 뷰티 미리보기`, sellerName=`HOONJAE PARK`. 즉시 구현 가능.

---

## 3. 현재 상태 (코드 확인 완료)

**`src/data/services.ts` (facepreview 엔트리, 1314~1404행)**
```ts
status: 'coming_soon',          // ← 'live'로 변경
links: {
  web: 'https://facepreview.vercel.app',
  androidPending: true,          // ← 유지 (Android 준비 중)
  // ios 없음                     // ← 추가
},
```

**`src/components/ui/StoreBadges.tsx` 렌더 분기 (수정 불필요)**
- 현재 `comingSoon` 분기: `[준비 중 App Store][준비 중 Google Play][웹사이트(골드)]`
- `live` 전환 후 분기: `ios`가 있으면 → `[App Store][Google Play 준비 중][웹사이트(골드)]`
  - `androidPending: true`가 live 분기에서 `else if`로 읽혀 Google Play "준비 중" 배지 자동 렌더
  - 주 CTA(골드)는 `web`(webIsLegal 미설정 → 기본 우선순위 = 웹사이트) 유지

**`src/sections/PromoSection.tsx` (366행)**
- `service.status === 'coming_soon'` 조건의 "COMING SOON" 오버레이 → `live` 전환 시 **자동 제거**

---

## 4. 수정 지점 (정확히 2파일)

### 4-1. `src/data/services.ts` — facepreview 엔트리

**(a) status 전환 (1319행)**
```ts
// AS-IS
status: 'coming_soon',
// TO-BE
status: 'live',
```

**(b) links 블록 (1323~1328행) — ios 추가, 주석 갱신, androidPending 유지**
```ts
// TO-BE
links: {
  // iOS 출시 완료(App Store id6824488180, 번들 com.longpapa82.facepreview — iTunes lookup 실측 검증) → live.
  // 주 CTA=웹사이트로 전 서비스 통일(#85) 유지 — web이 primary, ios는 보조 CTA로 자동 렌더.
  // Android는 출시 준비 중 → Google Play "준비 중" 배지(androidPending).
  ios: 'https://apps.apple.com/kr/app/id6824488180',
  web: 'https://facepreview.vercel.app',
  androidPending: true,
},
```

### 4-2. `index.html` — SEO 동기화 (2곳)

**(a) JSON-LD `sameAs` 배열 (120행 부근)** — facepreview.vercel.app **앞에** App Store 링크 삽입
```html
<!-- TO-BE: 119~120행 사이 -->
              "https://longpapa82-cyber.github.io/shortkit-web/",
              "https://apps.apple.com/kr/app/id6824488180",
              "https://facepreview.vercel.app",
              "https://soomtong-app.vercel.app"
```

**(b) `noscript` facePreview 섹션 (290~301행)**
- `<p>` 끝 "(iOS 출시 준비 중)" 문구 **제거**
- `<ul>`에 App Store `<li>` 추가(웹사이트 `<li>` 앞)
```html
<!-- TO-BE -->
          <ul>
            <li><a href="https://apps.apple.com/kr/app/id6824488180">App Store</a></li>
            <li><a href="https://facepreview.vercel.app">facePreview 웹사이트</a></li>
          </ul>
```

> **메타 키워드/설명(9·13·47·61행)은 수정 불필요** — facePreview는 이미 서비스 목록에 포함(출시 상태와 무관한 소개 텍스트).

---

## 5. 영향 범위 / 지표 (정직성 확인)

| 지표 | 변화 | 이유 |
|---|---|---|
| `SERVICE_COUNT` (Hero) | **불변** (12) | status 무관, `SERVICES_SORTED.length` |
| `PLATFORM_COUNT` (Hero) | **불변** | `links.ios` URL을 Set에 'iOS'로 집계 → 이미 타 앱 10개가 iOS 보유, Set 크기 불변 |
| `coming_soon` 서비스 수 | 2 → **1** (숨통만 잔존) | facePreview가 live로 전환 |
| facePreview 섹션 배지 | `[준비중][준비중][웹]` → `[App Store][Google Play 준비중][웹(골드)]` | StoreBadges live 분기 |
| 컴포넌트 코드 | **0줄 변경** | 전부 데이터+SEO 구동 |

---

## 6. 검증 계획

### 6-1. 빌드 / 타입
```bash
npm run build        # tsc + vite — 그린 확인
```

### 6-2. App Store 실링크 검증 (ID 확정 후)
```bash
# iTunes lookup으로 실제 존재 + 번들ID 대조
curl -s "https://itunes.apple.com/lookup?id=6824488180" | python3 -m json.tool | grep -E "bundleId|trackName|trackViewUrl"
# 기대: bundleId == com.longpapa82.facepreview, trackName에 facePreview
```

### 6-3. 회귀 증명 (Playwright 미설치 시 번들 grep 델타 — #87/#110 패턴)
```bash
# 로컬 빌드 산출물에서 coming_soon 카운트 델타 확인
grep -o "coming_soon" dist/assets/*.js | wc -l    # 2 → 1 (facePreview만 전환, 숨통 불변)
# facePreview 섹션에 App Store 링크 출현 + "준비 중" App Store 소거 확인
```

### 6-4. 멀티뷰포트 렌더 (Playwright 가용 시 — webapp-testing)
- 뷰포트 320·768·1024·1440에서 facePreview 섹션:
  - App Store 배지가 **활성 링크**(`<a>`)로 렌더
  - Google Play는 "준비 중" 비활성(`<span aria-disabled>`)
  - 웹사이트가 골드 주 CTA
  - "COMING SOON" 오버레이 **소거**
- 오버플로 0px 확인

### 6-5. 라이브 배포 검증 (배포 후)
```bash
vercel deploy --prod --yes
# 라이브 번들 해시가 로컬 빌드와 일치 = 최신 커밋 서빙 확인
# JSON-LD sameAs + noscript에 App Store 링크 출현, 번들 JS에 links.ios 출현
```

---

## 7. 실행 순서

1. ✅ **App Store ID 수령·검증 완료** — `6824488180`, iTunes lookup 통과(§6-2)
2. ~~iTunes lookup 검증~~ — 완료(번들 `com.longpapa82.facepreview` 확인)
3. `services.ts` 수정(§4-1)
4. `index.html` 수정(§4-2)
5. `npm run build` 그린 + 회귀 grep(§6-3)
6. (가용 시) Playwright 멀티뷰포트(§6-4)
7. 커밋 — `feat(promo): facePreview iOS(App Store) 출시 반영 — 실링크 추가`
8. `vercel deploy --prod --yes` + 라이브 검증(§6-5)
9. 메모리 업데이트 + git push (사용자 확인 후)

---

## 8. 리스크 / 주의

- **ID 오입력 리스크** → iTunes lookup 번들ID 대조가 가드(§6-2). 번들 불일치 시 중단.
- **Play 미인덱싱 함정 없음** — 이번엔 Android 링크 추가 안 함(준비 중 유지).
- **금역 준수** — facePreview 브랜드 룸(디자인/모션)은 **일절 미수정**. 데이터 전환만.
- **주 CTA 원칙** — webIsLegal 미설정 유지 → 웹사이트가 골드(전 서비스 통일 #85).
