# Changelog

Product Factory 플러그인의 변경 기록입니다. 버전은 `.claude-plugin/plugin.json`의 `version`과 같습니다.

## 0.4.0 — 2026-12-07

웹만 만드는 제품을 위한 웹 전용 스택을 더하고, 모든 제품이 UI 요소를 [UI Pattern Atlas](https://ui-pattern-atlas.pages.dev)(ydj515, MIT)의 패턴에서 고르게 했습니다.

### 웹 전용 스택

- `/new-project`가 브리프의 플랫폼으로 스택을 추천하고 확인받습니다. iOS·Android가 있으면 Expo(기본값), 웹만이면 웹 전용.
- `scaffold-web/`: Vite + React + TypeScript + Tailwind CSS v4 + React Router + Vitest. `scaffold/` 위에 덧씌웁니다. 문서, Supabase, Playwright, CI, 스크립트 이름은 Expo와 같아서 `/plan`, `/build`, `/release` 절차가 그대로입니다.
- 공개값 접두사 `VITE_*`를 커밋 전 검사, CI, `CLAUDE.md`, PROCESS.md §8에 더했습니다.
- `scripts/release.sh`: 웹 전용이면 `vite build`로 빌드하고, 대상을 주지 않으면 `db web`만 배포합니다.
- `/release`, `/add-desktop`이 웹 전용 스택을 다룹니다.
- 스택은 지금 만드는 플랫폼으로 고릅니다. 웹은 웹 전용, 모바일 앱은 Expo. "나중에 앱으로 낼 수도 있다"는 가능성만으로 Expo를 고르지 않고, 브리프에 플랫폼이 없으면 추천 없이 묻습니다(PROCESS.md §3, `/new-project`).
- PROCESS.md §3-2 스택 바꾸기: 저장소를 새로 만들지 않고 같은 저장소에서 옮깁니다. `/revise`의 기술 결정 변경으로 다루고, 기능 변경과 섞지 않으며, 테스트 기대값과 브라우저 저장소 키를 유지합니다. 웹 전용으로 옮기는 파일 단위 절차는 `scaffold-web/STACK.md`.

### 기존 제품 저장소에 적용하기

웹만 만드는데 Expo로 시작한 저장소(예: cueday)는 `/revise`로 웹 전용 스택 이전을 요청합니다. 절차는 `scaffold-web/STACK.md` "기존 Expo 저장소를 옮길 때"입니다.

### UI 패턴 사전 (PROCESS.md §10-2)

- `tools/atlas.mjs`: Atlas 저장소를 `tools/atlas.lock`의 커밋으로 `~/.product-factory/ui-pattern-atlas`에 받아 `search`, `list`, `show`, `copy`를 합니다. 사이트를 열지 않습니다.
- `/plan`: 화면을 만들 때마다 요소별로 패턴을 골라 `design/references.md` `5. UI 패턴` 표(이유, 접근성 항목)와 `12` 화면 목록의 `패턴` 열에 남깁니다. 웹 전용은 목업에 Atlas 컴포넌트를 복사해 토큰과 unslop으로 고쳐 씁니다.
- `/build`: UI·접근성 리뷰가 UI 패턴 표의 접근성 항목과 Atlas 출처 표기를 확인합니다.
- `copy`는 파일마다 출처 머리말을 붙이고 `THIRD_PARTY_NOTICES.md`에 MIT 라이선스를 남깁니다. Atlas의 `design-style` 분류로 모양을 정하지 않습니다.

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
