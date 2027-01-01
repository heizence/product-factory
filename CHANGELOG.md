# Changelog

Product Factory 플러그인의 변경 기록입니다. 버전은 `.claude-plugin/plugin.json`의 `version`과 같습니다.

## 0.6.0 — 2027-01-01

**웹만 만드는 제품**의 구성을 Supabase + Cloudflare Pages에서 Fastify + React + PostgreSQL(VPS)로 바꿨습니다. 검색에 나와야 하는 화면을 서버가 HTML로 그리고, 제품이 늘어도 비용이 늘지 않게 서버 한 대를 함께 씁니다. 앱, 웹 + 앱, 데스크톱 구성과 이미 만든 제품은 그대로입니다.

- `scaffold-web-vps/`, `tools/new-web.mjs`(새로 추가): 서버 HTML과 SEO 태그, 이메일·Google 로그인(Better Auth), DB migration(dbmate), 회원 통계 `/admin`, GA4와 유럽 방문자 동의, 개인정보처리방침 초안, CI와 배포, 이 기능들의 e2e 테스트.
- `PROCESS.md` §3-3(새로 추가): 명령이 Supabase, Cloudflare Pages를 말할 때 이 구성에서 무엇으로 바꿔 읽는지.
- `/release`: 이 구성은 main에 합치는 순간 배포됩니다. 합치기 전에 `scripts/release.sh check`, 합친 뒤 `scripts/release.sh wait`.
- `/add-stage`는 이 구성을 지원하지 않습니다.

## 0.5.0 — 2026-12-12

`/revise`가 화면을 바꿀 때 코드를 고치기 전에 목업 전/후 비교를 보여 주고 확인받습니다. 지금까지는 "화면 모양만 수정" 의견이 묻지 않고 바로 코드로 갔고, 사람은 dev에 머지된 뒤에야 바뀐 화면을 처음 봤습니다.

- `/revise`: 화면이 바뀌는 의견(모양, 화면 추가·삭제, 디자인 방향)이나 계획이 바뀌는 의견이 있으면, 목업을 고치고 기준 스크린샷을 다시 만든 뒤 한 번 묻습니다. 바뀔 내용, 화면별 전/후 비교, 눌러 볼 목업 주소를 함께 보여 줍니다. 고칠 곳을 말하면 목업을 고쳐 다시 보여 주고, 확인하면 같은 실행에서 코드 → QA → PR → dev 머지까지 묻지 않고 갑니다. 코드만 고치는 의견은 지금처럼 묻지 않습니다.
- `tools/design-review.mjs`(새 도구): dev 기준으로 커밋된 `design/screens/*.png`와 작업 폴더의 스크린샷을 비교해 `test-results/design-review/index.html`을 만듭니다. 화면(SCR ID)별로 웹 1440, 모바일 390, iOS를 전/후 나란히 놓고, 바뀐 화면·새 화면·지운 화면을 나눕니다. 플러그인에서 실행하므로 이미 만든 제품 저장소도 그대로 씁니다.
- 뼈대 `.claude/settings.json`: 비교 페이지를 띄우는 `npx serve`를 허용 목록에 더했습니다.
- `/plan`은 바뀌지 않습니다.

## 0.4.1 — 2026-12-11

0.4.0에서 고치지 못한 앱(Expo) 기준 문구를 웹 기준으로 고쳤습니다.

- 뼈대 `docs/12-UI-설계.md`: 목업은 웹이면 `src/app/pages/`의 React 화면, 앱이면 Expo Router 화면으로 만든다고 고쳤습니다. 디자인 토큰 원본은 웹 `src/styles/theme.css`, 앱 `src/constants/theme.ts`입니다.
- `/to-figma`: 웹 화면도 옮기고, 토큰 위치와 프레임 크기를 플랫폼에 맞춥니다.

## 0.4.0 — 2026-12-10

`/idea`를 `/plan`에 합쳐 아이디어 구체화부터 기획까지 한 명령으로 하고, `/plan`이 지금 만드는 플랫폼(웹, 앱, 데스크톱)을 반드시 물어 그에 맞게 저장소를 셋팅하게 했습니다. 웹은 Vite + React, 앱은 Expo이고, 둘 다 필요하면 웹은 루트·앱은 `mobile/`에 따로 둡니다. 모든 제품이 UI 요소를 [UI Pattern Atlas](https://ui-pattern-atlas.pages.dev)(ydj515, MIT)의 패턴에서 고릅니다.

### `/plan`이 아이디어부터 (`/idea` 삭제)

- 첫 회차: 시장 조사 → 피드백 → 기획 인터뷰(창구 ①: 아이디어, **지금 만드는 플랫폼**, 기획, 저장소 이름·소유자·위치·식별자) → 브리프 → 저장소 셋팅(`/new-project` 절차) → 기획. 브리프 승인은 결정 묶음(창구 ②)에서 받습니다.
- 플랫폼 질문은 첫 회차에 반드시 하고, 다음 회차에는 브리프에 플랫폼이 없거나 추가 기능이 새 플랫폼을 요구할 때 합니다. "나중에 앱으로 낼 수도 있다"는 이유로 앱을 추천하지 않습니다.
- 셋팅이 중간에 멈추면(`gh` 권한, Docker 등) 브리프가 `~/.product-factory/briefs/`에 남고, 다시 `/plan`을 실행하면 이어 갑니다.
- 브리프 양식의 `플랫폼`을 `지금 만드는 플랫폼`과 `나중에 고려`로 나눴습니다.

### 플랫폼별 저장소 구성 (PROCESS.md §3)

| 지금 만드는 플랫폼 | 구성 |
|---|---|
| 웹(데스크톱 포함) | 루트에 Vite + React + TypeScript + Tailwind CSS v4 + React Router + Vitest + oxlint |
| iOS·Android | 루트에 Expo |
| 웹 + iOS·Android | 웹은 루트, 앱은 `mobile/`(npm workspaces), 함께 쓰는 코드는 `shared/`(`@shared/*`) |

- 뼈대를 `scaffold/`(공통) + `scaffold-web/`(웹) + `scaffold-expo/`(앱)으로 나눴습니다. `/new-project`가 플랫폼에 맞게 조합합니다.
- 웹 + 앱: 루트 `react`를 앱의 버전과 정확히 맞춥니다(두 벌 설치 방지). 린트는 루트 oxlint 하나(앱의 `expo lint`는 루트 TypeScript 7과 맞지 않음). 공개값은 `VITE_*`에 한 번만 넣고 `EXPO_PUBLIC_*`는 `${VITE_...}` 별칭 줄로 둡니다.
- 데스크톱을 고르면 `/plan`이 ADR을 쓰고 `/build`가 `/add-desktop` 절차를 작업으로 실행합니다.
- `scripts/release.sh`: 대상을 주지 않으면 저장소 구성으로 정합니다(웹 `db web`, 앱 `db ios android`, 웹 + 앱 `db web ios android`). 웹 + 앱이면 EAS를 `mobile/`에서 실행합니다.
- 공개값 접두사 `VITE_*`를 커밋 전 검사, CI, `CLAUDE.md`, PROCESS.md §8에 더했습니다.

### 플랫폼 더하기와 스택 바꾸기 (PROCESS.md §3-2)

- 플랫폼 더하기(웹에 앱, 앱에 웹)는 `/plan` 다음 회차로, 같은 저장소에 `mobile/`을 더하거나 앱을 `mobile/`로 옮깁니다(`scaffold-expo/STACK.md`).
- 스택 바꾸기(같은 플랫폼을 다른 스택으로)는 `/revise`의 기술 결정 변경으로, 기능 변경과 섞지 않고 테스트 기대값과 브라우저 저장소 키를 유지합니다.
- `scaffold-web/STACK.md` "기존 Expo 저장소를 옮길 때"에 cueday v6에서 얻은 것을 더했습니다: 옛 `EXPO_PUBLIC_*` 값 이어 받기(다음 `/release`에서 지움), e2e 기대값이 바뀌면 `<dialog>`로 바꾸지 않기, Expo 플러그인·`LICENSE` 정리, 함수 타입 검사와 테스트.

### cueday v6에서 고친 것

- `public/_redirects`(`/* /index.html 200`)를 뺐습니다. Cloudflare Pages가 무한 루프로 보고 무시합니다. 최상위 `404.html`이 없으면 Pages가 SPA로 처리합니다.
- 웹 개발 서버를 8081 포트로 고정했습니다(Edge Function 로컬 CORS와 맞춤).
- 웹 화면 경로를 문서와 뼈대 모두 `src/app/pages/`로 맞췄습니다.

### 앱 운영 빌드의 공개값

- EAS 클라우드 빌드는 로컬 셸 변수와 gitignore된 `.env.*`를 받지 않습니다([Expo 문서](https://docs.expo.dev/eas/environment-variables/faq/)). 그래서 지금까지의 `release.sh`로 만든 스토어 빌드에는 Supabase URL과 anon key가 비어 들어갈 수 있었습니다.
- `scripts/release.sh`가 앱 빌드 직전에 `EXPO_PUBLIC_*` 공개값만 `eas env:set`으로 EAS 환경변수(plaintext, prod `production`, stage `preview`)에 올립니다. 비밀값은 올리지 않습니다. 값이 비어 있으면 빌드 전에 멈춥니다.
- `eas.json` build profile에 `environment`를 적었고, `08-환경설정.md` §4에 `eas init`(EAS 프로젝트 연결)을 더했습니다.

### UI 패턴 사전 (PROCESS.md §10-2)

- `tools/atlas.mjs`: Atlas 저장소를 `tools/atlas.lock`의 커밋으로 `~/.product-factory/ui-pattern-atlas`에 받아 `search`, `list`, `show`, `copy`를 합니다. 사이트를 열지 않습니다.
- `/plan`: 화면을 만들 때마다 요소별로 패턴을 골라 `design/references.md` `5. UI 패턴` 표(이유, 접근성 항목)와 `12` 화면 목록의 `패턴` 열에 남깁니다. 웹은 목업에 Atlas 컴포넌트를 복사해 토큰과 unslop으로 고쳐 씁니다. 앱은 동작과 접근성 항목을 보고 직접 구현합니다.
- `/build`: UI·접근성 리뷰가 UI 패턴 표의 접근성 항목과 Atlas 출처 표기를 확인합니다.
- `copy`는 파일마다 출처 머리말을 붙이고 `THIRD_PARTY_NOTICES.md`에 MIT 라이선스를 남깁니다. Atlas의 `design-style` 분류로 모양을 정하지 않습니다.

### 기존 제품 저장소

- cueday는 v6(heizence/cueday#7)에서 이미 웹을 Vite + React로 옮겼습니다.
- 뼈대는 저장소를 만들 때 복사되므로, 기존 저장소의 스크립트·문서는 자동으로 바뀌지 않습니다.

## 0.3.0 — 2026-12-06

cueday v2를 만들면서 `/plan`과 `/build` 중간에 여러 번 멈췄습니다(브리프 승인, 비밀값 파일, worktree에 없는 `.env.dev`, 비용 승인, 덧붙인 범위 확인, Auto-fix 질문). 사람이 확인할 것을 `/plan` 앞뒤로 모으고, `/build`는 시작하면 끝날 때까지 묻지 않게 했습니다. 사람의 PR 검수 대신 자동 리뷰와 자동 머지 관문으로 dev에 합칩니다.

### 바뀐 절차

- `/plan`
  - 사람에게 묻는 것을 세 창구로 모았습니다: ① 기획 인터뷰(grill-me 방식, 스파이크 예산, 브라우저 허용), ② 결정 묶음(ADR, 디자인 방향, 가정 목록), ③ 빌드 준비(키, `tasks.md` §0).
  - `/plan` 실행이 브리프 승인입니다. 브리프가 `초안`이어도 멈추지 않습니다.
  - 새 단계: 여정 리허설(빈 상태·오류·경계를 표로), 상태 전이표와 비용·남용 시나리오, 기술 스파이크, 목업 클릭 리허설(1440·390), 독립 계획 리뷰(서브에이전트 3개), 테스트 이름까지 쓰는 작업 분해, 시작 점검.
  - 시간 예산 3~4시간. 시간을 아끼려고 절차를 줄이지 않습니다.
- `/build`
  - 시작 점검(`npm run build:preflight`)을 지나면 묻지 않습니다. 실행이 `tasks.md` §0 사전 승인입니다.
  - 계획에 없는 결정은 멈추지 않고 그 작업을 `보류`로 둔 채 계속합니다. §0에 없는 비용·범위는 하지 않습니다. 모두 PR "보류한 것·판단한 것"에 남깁니다.
  - QA에 데스크톱·모바일 화면 자동 비교, 탐색 QA, 승인된 실제 백엔드 점검, 관점별 병렬 리뷰(보안·비용 / 계획 일치 / UI·접근성 / 테스트 커버리지)를 넣었습니다.
  - **자동 머지.** 관문(QA 통과, 막는 문제 0, 필수 FR 완료, migration은 새 파일만, 민감 파일 변경 없음, PR CI 통과)을 모두 통과하면 dev에 squash merge합니다. GitHub `--auto`는 쓰지 않습니다.
  - `tasks.md` 상태 열을 작업마다 커밋해, 끊기면 다시 실행해 이어 갑니다.
  - 자동 수정 3회 실패는 멈춤이 아니라 "머지하지 않고 끝냄"입니다.
- `/revise`: dev를 써 본 의견을 채팅으로 받습니다. 앞선 PR이 이미 머지됐으면 새 브랜치를 만듭니다. 코드만 고치면 묻지 않고, 계획이 바뀌면 계획을 고친 뒤 한 번만 묻습니다. 끝나면 같은 관문으로 자동 머지합니다.
- `/new-project`: squash 머지와 머지된 브랜치 자동 삭제를 켭니다.
- `PROCESS.md`: §2 흐름과 시간 예산, §2-2 사람에게 묻는 때, §2-3 사전 승인, §2-4 표에 없는 결정의 기본값, §2-5 긴 작업, §6 dev 합치기, §7 QA, §7-1 자동 머지 관문, §8 함수 비밀값과 worktree를 고쳤습니다.

### 뼈대

- `scripts/preflight.mjs`(`npm run build:preflight`): Node, `.env.dev`, 함수 비밀값, Docker, 로컬 Supabase, `gh` 로그인, push 권한, squash 머지, Playwright 브라우저, 작업 트리를 한 번에 확인합니다. 값은 보지 않습니다.
- `scripts/link-env.mjs`(`npm run env:link`): worktree에 원본 checkout의 비밀값 파일을 심볼릭 링크로 연결합니다.
- `.claude/settings.json`: `/build`가 쓰는 명령 허용 목록, 함수 비밀값과 위험 명령(main·dev push, force push, `--auto` 머지, 운영 DB push, `--no-verify`) 차단을 넣었습니다.
- `tasks.md`: §0 사전 승인과 빌드 준비, 테스트 이름 열, 상태 값(`대기` / `진행` / `완료` / `보류`).
- 화면 비교: `screens`(1440 → `SCR-NNN.web.png`)와 `screens-mobile`(390 → `SCR-NNN.mobile.png`) 두 프로젝트. 현재 화면과 목업의 차이 비율을 `test-results/screens/*.json`과 차이 이미지로 남깁니다(`pixelmatch`, `pngjs`).
- 문서: 01에 결정 기록과 가정, 여정 리허설 표. 02에 상태 전이·남용 시나리오, 기술 스파이크, 계획 리뷰. 08에 worktree와 함수 비밀값. PR 템플릿에 관점별 리뷰, 보류한 것, 자동 머지 관문, 써 볼 것.

### 기존 제품 저장소에 적용하기

뼈대는 새 저장소에만 들어갑니다. 이미 있는 저장소는 다음을 옮겨야 합니다: `scripts/preflight.mjs`, `scripts/link-env.mjs`, `package.json` 스크립트 2개(`build:preflight`, `env:link`)와 화면 비교 스크립트, `.claude/settings.json`의 `allow`·`deny`, `tasks.md` §0, `e2e/screens.spec.ts`와 `playwright.config.ts`의 화면 프로젝트(이전 `SCR-NNN.web.png`는 iPhone 너비였으므로 `npm run mockup:screens`로 다시 만듦), `gh repo edit --enable-squash-merge --delete-branch-on-merge`.

## 0.2.0 — 2026-12-06

첫 제품(cueday) 리뷰에서 "디자인이 투박하다"는 의견이 나와, 디자인 방향을 정하기 전에 레퍼런스를 모으는 단계를 넣었습니다.

### 바뀐 절차

- `/plan`: 디자인 방향 앞에 **레퍼런스 수집** 단계를 넣었습니다(5단계, 뒤 단계 번호가 하나씩 밀림).
  - 새 서비스를 만들 때(첫 회차)와 디자인을 다시 할 때만 합니다. 화면을 더할 때는 하지 않고, 기존에 없던 새로운 패턴이 필요할 때만 그 패턴을 찾아 덧붙입니다.
  - 관련 서비스 6~10개(브리프 `3-1`)와 디자인 리소스 6~10개를 브라우저 도구로 보고 `design/references.md`에 화면별로 가져올 패턴을 남깁니다.
  - 디자인 리소스는 무료이고 공개 라이선스(CC0, CC BY, MIT 등)가 명시된 것만 씁니다.
  - 디자인 방향은 레퍼런스를 근거로 제안하고, 승인 요청 때 레퍼런스 요약을 함께 보여줍니다.
  - 사람이 디자인을 다시 하자고 하면 방향이 이미 있어도 레퍼런스부터 다시 하고 새 방향을 승인받습니다.
- `/revise`: "투박하다", "다른 앱을 참고해 다시" 같은 의견을 디자인 방향 변경으로 분류합니다.
- `PROCESS.md`
  - §10-1 레퍼런스: 언제 모으는지, 사이트 목록(UI Store, Figma Community)과 규칙(공개 라이선스 리소스만, 패턴만 가져오기, 브라우저로 열기, 봇 확인·로그인이 필요한 곳은 쓰지 않음)을 넣었습니다.
  - §2-2: 디자인을 다시 하자는 요청도 `/plan`이 멈추는 지점에 넣었습니다.
  - §4: `design/references.md`, `design/references/`를 저장소 구조에 넣었습니다.

### 뼈대

- `scaffold/design/references.md` 템플릿을 넣었습니다.
- `docs/12-UI-설계.md` §1에 레퍼런스 링크 줄을 넣었습니다.

## 0.1.1 — 2026-12-05

첫 제품 저장소(cueday)를 만들면서 드러난 문제를 고쳤습니다.

### 수정

- **뼈대 CI가 처음부터 실패하던 문제.** e2e 테스트가 0개일 때 Playwright가 실패하지 않도록 `e2e`, `e2e:screens`, `mockup:screens`에 `--pass-with-no-tests`를 붙였습니다.
- **비밀값 검사(`check-public-env.mjs`).** 한글 파일 이름을 읽지 못하던 문제, 큰 변경(`package-lock.json`)에서 `ENOBUFS`로 멈추던 문제, `supabase init` 설정 주석의 `service_role` 단어를 비밀값으로 잡던 문제를 고쳤습니다. (#1)
- **jest 버전.** Expo SDK 58의 `jest-expo`에 맞춰 `jest`, `@types/jest`를 `^30`으로 올렸습니다. (#1)
- **Supabase 값이 없으면 앱이 멈추던 문제.** `src/lib/supabase.ts`가 값이 없을 때 시작 시점에 예외를 던지지 않습니다. 로거는 기록을 건너뛰고, Supabase를 실제로 쓰는 코드는 쓰는 순간 안내 메시지와 함께 실패합니다(`isSupabaseConfigured`).
- **화면이 없는 새 앱.** `src/app/index.tsx` 자리표시 화면을 뼈대에 넣어, 웹에서 "Unmatched route"가 뜨지 않습니다.

### 바뀐 절차

- `/new-project`
  - 사전 확인에 `gh` 토큰의 `workflow` 권한과 Docker 데몬 실행 여부를 넣었습니다.
  - 현재 create-expo-app이 만드는 것(`.git`과 첫 커밋, `.claude/settings.json`, `AGENTS.md`, 첫 lint 때 생기는 `eslint.config.js`)을 어떻게 다룰지 적었습니다.
  - `jest-expo`를 devDependencies로 넣는 방법, 플러그인 저장소 안에 만들지 않는 위치 규칙, push가 거절된 뒤 이어가는 방법을 적었습니다.
- `/idea`: 저장소가 없을 때 브리프를 `~/.product-factory/briefs/`에 씁니다. `/new-project`가 그 브리프를 `docs/00`으로 가져옵니다.
- `/add-stage`: 보호 규칙이 막히면 건너뜁니다.
- `PROCESS.md`
  - §4: Supabase CLI 3.x의 `config.jsonc`를 반영했습니다.
  - §6: 무료 계정 비공개 저장소의 브랜치 보호 대체 규칙을 넣었습니다.
- `README.md`: 업데이트를 받으려면 버전을 올려야 한다는 안내를 넣었습니다.

## 0.1.0

- 첫 버전: 프로세스, 명령 9개, 문서 규격 v3, 제품 뼈대.
