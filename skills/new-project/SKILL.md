---
name: new-project
description: Product Factory 뼈대로 새 제품 저장소를 만든다. 비공개 GitHub 저장소 생성, 스택 선택(Expo 앱 또는 웹 전용 Vite), 앱 초기화, 문서 규격 v3, Supabase·CI·스크립트 설치, dev 브랜치와 보호 규칙까지. "/new-project <이름>"으로 쓴다.
disable-model-invocation: true
---

# /new-project — 새 제품 저장소

먼저 이 스킬 폴더 기준 `../../PROCESS.md`를 읽는다. 뼈대 파일은 `../../scaffold/`(공통 + Expo), 웹 전용 스택의 덧씌우기는 `../../scaffold-web/`에 있다.

## 입력

- 제품 이름(kebab-case). 없으면 묻는다.
- GitHub 소유자. 기본값은 `gh api user -q .login`의 결과. 다른 계정·조직이면 사람이 알려준다.
- 만들 위치. 기본값은 현재 폴더 아래 `<이름>/`. 현재 폴더가 git 저장소 안이면(예: 이 플러그인 저장소) 저장소 안에 저장소가 생기므로, 그 저장소의 상위 폴더를 추천하고 사람에게 확인받는다.
- 아이디어 브리프. `/idea`가 저장소 없이 쓴 브리프가 `~/.product-factory/briefs/`에 있으면 목록을 보여주고 어느 것을 가져올지 묻는다.
- **스택.** PROCESS.md §3. 브리프의 `플랫폼`에 적힌 **지금 만드는** 플랫폼으로 추천하고 사람에게 확인받는다.
  - 웹만(또는 웹 + 데스크톱)이면 **웹 전용**(Vite + React + Tailwind). "나중에 앱으로 낼 수도 있다"는 가능성만으로 Expo를 권하지 않는다. 앱이 필요해지면 그때 같은 저장소에서 스택을 바꾼다(PROCESS.md §3-2).
  - iOS나 Android가 있으면 **Expo**.
  - 브리프가 없거나 플랫폼이 비어 있으면 추천 없이 묻는다(웹이면 웹 전용, 앱이면 Expo).

## 절차

1. **사전 확인.** 아래를 모두 확인한다. 하나라도 빠지면 설치·설정 명령을 안내하고 멈춘다. 같은 이름의 폴더나 저장소가 있으면 멈추고 묻는다.
   - `gh auth status`: 쓰려는 계정이 활성이고 토큰 권한에 `repo`와 **`workflow`**가 있다. `workflow`가 없으면 `.github/workflows/`가 든 push가 거절되어 빈 저장소만 남는다. `GH_TOKEN` 환경변수가 설정돼 있으면 그 토큰이 우선 쓰이므로, `gh auth refresh -s workflow`가 아니라 토큰 자체를 바꿔야 한다고 알린다.
   - `node -v` 22 이상
   - `docker info`: 데몬이 실행 중이어야 한다(설치만으로는 부족)
   - `supabase --version`. 없으면 `brew install supabase/tap/supabase`
2. **앱 초기화.** 스택에 따라 한쪽만 한다.

   **Expo.** `npx create-expo-app@latest <이름> --template default --no-install` 후 그 폴더로 들어간다(빈 폴더가 이미 있으면 그 안에 만든다). 템플릿이 만드는 것 중 다음을 정리한다.
   - 지운다: 예제 화면(`src/app/index.tsx`, `src/app/explore.tsx` 등), `src/components/`, `src/hooks/`, `scripts/reset-project.js`
   - 남긴다: Expo Router 구조(`src/app/`), `src/constants/theme.ts`, `src/global.css`(theme.ts가 불러온다), `app.json`(아이콘·스플래시), `AGENTS.md`(Expo 버전별 주의사항), `.vscode/`
   - 템플릿이 만든 `.git`과 첫 커밋("Initial commit")은 그대로 둔다. 7단계의 커밋이 그 위에 올라간다.
   - 템플릿 구조가 이와 다르면(예: `src/` 없이 `app/`) 뼈대의 `src/` 경로를 그 구조에 맞춰 옮기고 사람에게 알린다.

   **웹 전용.** `npm create vite@latest <이름> -- --template react-ts --no-interactive` 후 그 폴더로 들어가 `git init -b main`(Vite 템플릿은 git 저장소를 만들지 않는다). 템플릿의 린트 설정(`.oxlintrc.json` 등)과 `tsconfig.*`는 남기고, 예제 파일은 3단계에서 지운다.
3. **뼈대 복사.** `../../scaffold/`의 내용을 숨김 파일까지 저장소 루트에 복사한다(`package.additions.json` 제외). 웹 전용이면 이 단계 끝의 **웹 전용 덧씌우기**로 마무리한다.
   - 덮어쓴다: `README.md`, `src/app/_layout.tsx`, `src/app/index.tsx`(자리표시 화면), `.gitignore`. `.gitignore`는 덮어쓴 뒤 템플릿에만 있던 항목(`expo-env.d.ts`, `*.tsbuildinfo`, `.metro-health-check*`, `.kotlin/`, `*.pem` 등)을 뒤에 덧붙인다.
   - 합친다: `.claude/settings.json`. 템플릿 쪽(`enabledPlugins` 등)과 뼈대 쪽(`permissions`: `/build` 명령 허용 목록 `allow`와 비밀값·위험 명령 차단 `deny`)의 키를 모두 남긴다.
   - 남긴다: `app.json`. `app.config.ts`가 그 위에 덮어쓴다.
   - `package.json`은 덮어쓰지 말고 `scaffold/package.additions.json`의 `scripts`, `jest`를 합친 뒤 `npm install`한다. 의존성은 이렇게 받는다.
     - 버전이 `*`인 Expo 계열 패키지는 SDK에 맞는 버전으로: dependencies는 `npx expo install <이름>`, devDependencies(`jest-expo`)는 `npx expo install <이름> -- -D`. `npx expo install`이 devDependencies 대신 dependencies에 넣으면 옮긴다.
     - 나머지는 적힌 버전으로 `npm install`(devDependencies는 `-D`). `jest`는 `jest-expo`가 요구하는 메이저와 맞아야 한다(`npm ls jest`에 invalid가 없어야 함). 다르면 jest-expo 쪽에 맞추고 사람에게 알린다.
   - 마지막에 `npx playwright install chromium`.
   - 확인: `npm run typecheck && npm run lint && npm test`가 통과해야 한다. 처음 `npm run lint`를 실행하면 Expo가 ESLint를 설치하고 `eslint.config.js`를 만든다. 그러면 한 번 더 실행해 통과를 확인한다. 남은 예제 코드 때문에 실패하면 그 예제를 지운다.

   **웹 전용 덧씌우기.** 위의 Expo 전용 항목(`app.json`, `npx expo install`, `jest`)은 건너뛰고 아래를 한다. 자세한 것은 `../../scaffold-web/STACK.md`.
   - `../../scaffold-web/`의 내용을 숨김 파일까지 덮어쓴다. `STACK.md`, `stack.json`, `package.additions.json`은 복사하지 않는다.
   - `scaffold-web/stack.json`의 `remove` 목록을 지운다(Expo 파일과 Vite 예제).
   - `package.json`: 템플릿의 `dev`, `build` 스크립트를 지우고 `scaffold-web/package.additions.json`의 `scripts`를 합친다. 의존성은 적힌 버전으로 `npm install`(devDependencies는 `-D`). `vitest`는 템플릿의 `vite` 메이저를 지원하는 버전이어야 한다(`npm install`이 `edgesOut` 오류로 실패하면 대개 이것).
   - `tsconfig.*`는 주석이 있는 JSONC라 JSON으로 읽지 말고 글자로 고친다.
     - `tsconfig.app.json`: `"jsx": "react-jsx",` 다음 줄에 `"paths": { "@/*": ["./src/*"] },`
     - `tsconfig.node.json`: `include`에 `"playwright.config.ts", "e2e"`를 더하고, `"module": "nodenext",`를 `"module": "esnext",` + `"moduleResolution": "bundler",`로 바꾼다(e2e의 확장자 없는 import 때문).
   - `README.md`의 Built With를 `Vite + React + TypeScript + Tailwind CSS — 웹`으로, `docs/08-환경설정.md`의 변수 이름을 `VITE_` 접두사로 고치고 Xcode·Android Studio·EAS 줄을 지운다.
   - 마지막에 `npx playwright install chromium`.
   - 확인: `npm run typecheck && npm run lint && npm test && npm run build:web`. 값이 없어도 빌드는 된다.
4. **채우기.** 뼈대 파일의 `{제품 이름}`, `{YYYY-MM-DD}` 같은 자리 중 지금 알 수 있는 것(이름, 날짜, 소유자)만 채운다. 문서의 상태 줄 날짜(`**갱신 :** {YYYY-MM-DD}`)는 오늘로 채우고, 본문 표의 예시 날짜는 그대로 둔다. Expo면 `app.json`의 `name`, `app.config.ts`의 `name`, `slug`, `ios.bundleIdentifier`, `android.package`는 사람에게 확인받은 값으로 채운다(기본 추천: `com.<소유자>.<이름>`). 웹 전용이면 `index.html`의 `<title>`과 `package.json`의 `name`을 채운다.
   - `docs/02-아키텍처-설계.md`에 고른 스택과 이유(브리프의 플랫폼)를 한 줄 남긴다.
   - 입력에서 고른 브리프가 있으면 `docs/00-아이디어-브리프.md`를 그 내용으로 바꾼다. 가져온 원본은 지우지 않는다.
5. **Supabase.** `supabase init`(이미 `supabase/config.*`가 있으면 건너뜀). CLI 버전에 따라 `config.toml` 또는 `config.jsonc`가 생긴다. `supabase/migrations/`의 `app_logs` migration이 들어 있는지 확인한다.
6. **git 훅.** `git config core.hooksPath .githooks`. 커밋 전 검사가 `scripts/check-public-env.mjs`를 돌린다. 검사가 막으면 원인을 고친다. 검사를 끄거나 `--no-verify`로 넘기지 않는다.
7. **첫 커밋과 저장소.** main에 첫 커밋 → `gh repo create <소유자>/<이름> --private --source . --push` → `dev` 브랜치 생성·푸시 → 기본 브랜치를 `dev`로. push가 거절되면 저장소는 이미 만들어진 상태이므로, 원인을 고친 뒤 `git push -u origin main`부터 이어간다.
8. **머지 설정과 브랜치 보호.** `gh repo edit --enable-squash-merge --delete-branch-on-merge`로 squash 머지를 켜고 머지된 브랜치를 자동으로 지우게 한다(`/build`의 자동 머지가 쓴다). 그다음 `gh api`로 `main`, `dev`에 "CI 통과 필수(체크 이름 `test`)"를 건다. 리뷰어는 필수로 하지 않는다. GitHub 무료 계정의 비공개 저장소는 보호 규칙을 쓸 수 없다(403 "Upgrade to GitHub Pro"). 그러면 그렇게 알리고 건너뛰며, PROCESS.md §6의 대체 규칙(합치기 전에 CI 결과를 직접 확인)을 안내한다.
9. **안내.** 첫 CI 실행(`gh run list --limit 2`)의 링크를 알린다. 결과를 기다리지는 않는다. 사람이 할 일을 체크리스트로 보여준다.
   - `.env.dev` 만들기(`cp .env.example .env.dev`, 값은 `supabase start` 출력). 값이 없어도 앱은 뜨지만 로그 기록은 건너뛴다.
   - `npm run build:preflight`로 `/build`에 필요한 것 확인(값은 보지 않음)
   - 운영 계정·키 등록은 출시 전에(`docs/08-환경설정.md` §4)
   - 다음 단계: 이 저장소 폴더에서 Claude Code를 연다 → 브리프가 없으면 `/idea` 또는 브리프 직접 작성 → 브리프 상태를 `승인`으로 → `/plan`

## 하지 않는 것

- `.env.*` 파일에 값을 쓰지 않는다. 계정을 만들거나 로그인하지 않는다.
- 운영 Supabase 프로젝트, Cloudflare 프로젝트를 만들지 않는다(사람이 출시 전에 만든다).
- 다른 계정의 인증 수단(예: 다른 계정에 연결된 SSH 키)으로 push를 우회하지 않는다.
