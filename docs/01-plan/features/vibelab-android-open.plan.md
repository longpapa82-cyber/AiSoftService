# vibeLab Android 출시 반영 — Plan

- **Feature ID**: `vibelab-android-open`
- **작성일**: 2026-12-30
- **작성자**: AI Soft 랜딩 팀
- **선례**: `fitsnap-android-open`(d571295), `shortkit Android open`(135238d), vibeLab iOS open(21efa8f)
- **상태**: Plan 승인 대기

---

## 1. 배경 / 목표

vibeLab(바이브랩)은 **iOS는 이미 출시 완료**(App Store `id6841915325`, 번들 `com.hoonjaepark.vibelab`, 2026-12-11 라이브)되어 서비스 엔트리가 `status: 'live'` + `androidPending: true`(Google Play "준비 중" 배지) 상태다. 이번 작업은 **Android(Google Play) 출시가 완료**됨에 따라, 랜딩 사이트에서 Google Play 실링크를 활성화하고 "준비 중" 배지를 정식 다운로드 배지로 전환하는 것이다.

### 성공 기준 (Definition of Done)
- vibeLab 카드/홍보 섹션의 Google Play 배지가 "준비 중"에서 **실제 Play 스토어 링크**로 전환된다.
- JSON-LD `sameAs`, noscript 폴백에 Google Play URL이 반영되어 SEO/접근성이 동기화된다.
- `PLATFORM_COUNT`(히어로·기술·소개 섹션의 플랫폼 집계)가 Android 링크 추가로 정확히 반영된다.
- `npm run build` 성공, grep 검증 통과(아래 §6).
- 깨진 링크 0건 (Play 링크 HTTP 200 + 타이틀 대조 완료).

---

## 2. 사전 검증 결과 (완료 — 이 계획의 핵심 입력)

> ⚠️ **SoT 경고**: app.json을 맹신하지 말 것. vibeLab iOS 출시 당시 app.json의 `ai.vibelab.app`은 **실제 App Store 번들(`com.hoonjaepark.vibelab`)과 달랐던 오답**이었다. Android도 동일한 함정이 실재한다.

| 패키지 후보 | 출처 | Play Store 응답 | 판정 |
|---|---|---|---|
| `ai.vibelab.app` | `vibeLab/app/app.json:16` | **HTTP 404 "찾을 수 없음"** | ❌ 오답 (app.json 그대로 쓰면 깨진 링크) |
| `com.hoonjaepark.vibelab` | iOS 번들과 동일 패턴 | **HTTP 200**, og:title = `바이브랩 - Google Play 앱` | ✅ **확정** |

### 확정된 Android 링크
```
https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab
```

검증 명령 (재현 가능):
```bash
curl -sSL -o /dev/null -w "HTTP %{http_code}\n" \
  "https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab&hl=ko"
# → HTTP 200
curl -sSL "https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab&hl=ko" \
  | grep -o '<meta property="og:title" content="[^"]*"'
# → content="바이브랩 - Google Play 앱"
```

---

## 3. 변경 범위 — 2개 파일, 컴포넌트 변경 0

선례(`d571295`, `135238d`)와 동일하게 **데이터 + SEO 템플릿만** 수정한다. StoreBadges 등 UI 컴포넌트는 데이터를 읽어 자동 렌더하므로 손대지 않는다.

### 파일 1: `src/data/services.ts` (vibeLab 엔트리, ~L1540–1678)

**3.1 links 블록 (L1554–1559 부근)**
```ts
// BEFORE
links: {
  web: 'https://vibelab.link/',
  ios: 'https://apps.apple.com/kr/app/id6841915325',
  androidPending: true,          // ← 제거
},

// AFTER
links: {
  web: 'https://vibelab.link/',
  ios: 'https://apps.apple.com/kr/app/id6841915325',
  android: 'https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab',  // ← 추가
},
```
- 링크 순서는 기존 엔트리 순서(web → ios → android) 유지.
- 주 CTA는 전 서비스 통일 규칙(#85)에 따라 **web이 primary** 유지 — android는 보조 배지로 자동 렌더.

**3.2 상태 주석 갱신 (status 위 주석 블록)**
```ts
// iOS·Android 모두 출시 완료.
// iOS = App Store id6841915325(번들 com.hoonjaepark.vibelab — iTunes lookup 실측 검증, 2026-12-11 라이브).
// Android = com.hoonjaepark.vibelab(Play 프로덕션 공개, 2026-12-30 curl 200 + og:title "바이브랩" 대조 검증).
//   ⚠️ app.json(vibeLab/app/app.json:16)의 ai.vibelab.app은 iOS/Android 공통 오답 — 실 스토어 패키지가 SoT.
// 주 CTA=웹사이트로 전 서비스 통일(#85) 유지 — web이 primary, ios/android는 보조 CTA로 자동 렌더.
```
- `status: 'live'`는 이미 live이므로 **변경 없음**.

### 파일 2: `index.html` (SEO/접근성 — 항상 쌍으로 동기화)

**3.3 JSON-LD `sameAs` 배열 (L123–124)**
```html
<!-- BEFORE -->
"https://apps.apple.com/kr/app/id6841915325",
"https://vibelab.link/"

<!-- AFTER -->
"https://apps.apple.com/kr/app/id6841915325",
"https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab",
"https://vibelab.link/"
```
- 순서 규칙: iOS → Android → web.

**3.4 noscript 폴백 (L330–336)**
```html
<!-- BEFORE -->
<li><a href="https://apps.apple.com/kr/app/id6841915325">바이브랩 App Store</a></li>
<li><a href="https://vibelab.link/">바이브랩 웹사이트</a></li>

<!-- AFTER -->
<li><a href="https://apps.apple.com/kr/app/id6841915325">바이브랩 App Store</a></li>
<li><a href="https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab">바이브랩 Google Play</a></li>
<li><a href="https://vibelab.link/">바이브랩 웹사이트</a></li>
```
- 링크 순서(App Store → Google Play → Web)가 배지 렌더 순서와 일치하도록 배치.

---

## 4. 영향 분석

| 영역 | 영향 | 비고 |
|---|---|---|
| vibeLab 카드 StoreBadges | "준비 중" Google Play → 활성 Play 링크 배지 | `androidPending` 분기 → `android` 분기로 자동 전환 |
| vibeLab 홍보(Promo) 섹션 | Google Play 배지 활성화 | 동일 데이터 참조, 코드 변경 불필요 |
| `PLATFORM_COUNT` (Hero/Technology/About) | Android URL이 Set 집계에 포함되어 플랫폼 수 반영 | `androidPending`은 미집계였으므로 실제 +1 효과 발생 가능 — 빌드 후 수치 확인 |
| `androidPending: true` 총 카운트 | 3 → **2** (facePreview, doran 잔존) | grep 검증 지표 |
| SEO (JSON-LD/noscript) | Play URL 추가로 구조화 데이터 완성도↑ | sitemap.xml/manifest는 **변경 불필요**(서비스별 스토어 URL 미포함 구조) |

---

## 5. 실행 순서 (브랜치 작업)

> 현재 브랜치 `feat/integrated-landing`에 미커밋 변경 다수 존재. 이 작업은 **독립 feature 브랜치**에서 진행 권장.

1. `git checkout -b feat/vibelab-android-open` (또는 팀 관례에 따름)
2. `src/data/services.ts` — links 블록 수정 + 주석 갱신 (§3.1, §3.2)
3. `index.html` — sameAs 추가 (§3.3) + noscript `<li>` 추가 (§3.4)
4. `npm run build`
5. §6 검증 grep 전체 통과 확인
6. 커밋: `feat(vibelab): Android(Google Play) 출시 반영 — 실링크 추가 + androidPending 해제`
7. 배포(기존 파이프라인) 및 실환경에서 배지 렌더 육안 확인

---

## 6. 검증 체크리스트 (완료 게이트)

```bash
# 1) androidPending 카운트 3 → 2 감소
grep -c "androidPending: true" src/data/services.ts     # 기대값: 2

# 2) vibelab android 링크 소스 반영
grep -n "com.hoonjaepark.vibelab" src/data/services.ts  # 기대: links.android 1건

# 3) index.html 반영 (sameAs + noscript = 2건)
grep -c "com.hoonjaepark.vibelab" index.html            # 기대값: 2

# 4) 빌드 산출물에 Play 링크 반영 (sameAs + noscript)
npm run build
grep -o "com.hoonjaepark.vibelab" dist/**/*.html dist/**/*.js 2>/dev/null | wc -l  # 기대: ≥2

# 5) 깨진 링크 방지 재확인
curl -sSL -o /dev/null -w "Play HTTP %{http_code}\n" \
  "https://play.google.com/store/apps/details?id=com.hoonjaepark.vibelab"  # 기대: 200
```

- [ ] `androidPending: true` 카운트 2
- [ ] services.ts에 `android` 링크 1건 + 주석 갱신
- [ ] index.html sameAs + noscript 각 1건 (총 2건)
- [ ] `npm run build` 성공
- [ ] 빌드 산출물에 Play 링크 반영
- [ ] Play 링크 HTTP 200 유지
- [ ] 실환경 육안: vibeLab 카드·홍보 섹션 Google Play 배지 활성 + 클릭 시 정상 Play 페이지

---

## 7. 리스크 & 롤백

| 리스크 | 완화 |
|---|---|
| 잘못된 패키지명 → 404 Play 링크 | **이미 차단됨** — `ai.vibelab.app`(404) 배제, `com.hoonjaepark.vibelab`(200) 확정 |
| noscript/sameAs 순서 불일치 | §3.3/§3.4에 순서 명시(iOS→Android→Web) |
| PLATFORM_COUNT 비정상 증가 | Set 집계 구조상 실 URL만 반영 — 빌드 후 수치 육안 확인 |
| 잔존 androidPending(facePreview/doran) 오염 | grep 카운트 2로 명시 검증 |

**롤백**: 2개 파일 변경만 되돌리면 즉시 이전 상태 복원(`git revert <commit>`).

---

## 8. 범위 밖 (YAGNI)

- facePreview / doran의 Android 상태 — 이번 작업 대상 아님(각자 출시 시 별도).
- Play 스토어 배지 아이콘·디자인 변경 — 기존 StoreBadges 그대로.
- sitemap.xml / site.webmanifest / og-image — 서비스별 스토어 URL을 담지 않는 구조이므로 변경 불필요.
