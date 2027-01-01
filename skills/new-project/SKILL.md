---
name: new-project
description: Product Factory 뼈대로 새 제품 저장소를 만든다. 플랫폼(웹, 앱, 데스크톱)에 맞는 구성(웹만이면 Fastify + React + PostgreSQL, 앱 Expo, 둘 다면 웹은 루트·앱은 mobile/), 비공개 GitHub 저장소, 문서 규격 v3, DB·CI·스크립트, dev 브랜치와 보호 규칙까지. 보통은 /plan 첫 회차가 이 절차를 실행한다. "/new-project <이름>"으로 직접 쓸 수도 있다.
disable-model-invocation: true
---

# /new-project — 새 제품 저장소

먼저 이 스킬 폴더 기준 `../../PROCESS.md`(특히 §3)를 읽는다. 뼈대는 네 부분이다.

| 폴더 | 내용 |
|---|---|
| `../../scaffold/` | 공통: 문서, `design/`, `supabase/`, `scripts/`, `e2e/`, Playwright, CI, `.claude/settings.json`, `CLAUDE.md` |
| `../../scaffold-web/` | 웹(Vite + React + Tailwind). 자세한 것은 그 폴더의 `STACK.md` |
| `../../scaffold-expo/` | 앱(Expo). 자세한 것은 그 폴더의 `STACK.md` |
| `../../scaffold-web-vps/` | 웹만 만드는 제품의 서버, DB, 로그인, 통계, 배포. `../../tools/new-web.mjs`가 덧씌운다 |

`/plan` 첫 회차가 이 절차를 부르면 입력은 이미 정해져 있다(브리프, 플랫폼, 이름, 소유자, 위치, 식별자). 직접 실행했으면 아래 입력 중 빠진 것을 한 번에 묻는다.

## 입력

- 제품 이름(kebab-case).
- GitHub 소유자. 기본값은 `gh api user -q .login`의 결과.
- 만들 위치. 기본값은 현재 폴더 아래 `<이름>/`. 현재 폴더가 git 저장소 안이면(예: 이 플러그인 저장소) 저장소 안에 저장소가 생기므로, 그 저장소의 상위 폴더를 추천하고 확인받는다.
- 아이디어 브리프. `/plan`이 저장소 없이 쓴 브리프가 `~/.product-factory/briefs/`에 있으면 그것을 쓴다(여러 개면 어느 것인지 묻는다).
- **플랫폼.** 브리프의 `지금 만드는 플랫폼`. 없으면 추천 없이 묻는다(웹 / iOS / Android / 데스크톱, 여러 개 가능). 구성은 PROCESS.md §3:

| 지금 만드는 플랫폼 | 구성 |
|---|---|
| 웹만 | **웹 서버**: Fastify + React + PostgreSQL. 아래 "웹만일 때" 절차 |
| 데스크톱, 웹 + 데스크톱 | **웹**: 루트에 Vite 앱. 데스크톱은 `/plan`이 `/add-desktop`을 작업으로 넣는다 |
| iOS·Android만 | **앱**: 루트에 Expo 앱 |
| 웹(또는 데스크톱) + iOS·Android | **웹 + 앱**: 루트에 Vite 앱, `mobile/`에 Expo 앱(npm workspaces), 함께 쓰는 코드는 `shared/` |

- 앱이 있으면 식별자(`ios.bundleIdentifier`, `android.package`). 기본 추천 `com.<소유자>.<이름>`.

## 웹만일 때

아래 "절차"의 2~8단계 대신 이것을 한다.

1. 절차 1단계의 사전 확인. 단 `supabase`는 필요 없고 `node -v`는 22.13 이상이어야 한다. 이름은 서비스 주소(`<이름>.도메인`)가 되므로 영문 소문자, 숫자, `-`로 30자까지.
2. `node ../../tools/new-web.mjs <만들 폴더> --name "<표시 이름>"`(이 스킬 폴더 기준 경로). 그 폴더로 들어가 `git init -b main`.
3. `npm install && npx playwright install chromium && npm run env:init && npm run db:up && npm run db:migrate`. 포트 5433이 이미 쓰이면 어느 것이 쓰는지 알리고, 사람의 확인 없이 다른 제품의 컨테이너를 끄지 않는다.
4. 모두 통과해야 한다: `npm run typecheck && npm run lint && npm test && npm run e2e`.
5. 절차 7단계 "채우기" 중 문서에 해당하는 것과 `shared/site.ts`(한 줄 소개, 언어). 운영자 이름과 문의 이메일은 공개되므로 사람에게 받은 것만 넣고, 없으면 비워 둔다(첫 릴리스 전 점검이 잡는다).
6. 절차 9~12단계(git 훅, 저장소, 보호 규칙, 안내). 안내에서 `.env.dev`는 이미 만들어졌으므로 뺀다.

## 절차

웹만이 아닌 구성.

1. **사전 확인.** 아래를 모두 확인한다. 하나라도 빠지면 설치·설정 명령을 안내하고 멈춘다(브리프는 `~/.product-factory/briefs/`에 남아 있으므로 고친 뒤 다시 실행하면 된다). 같은 이름의 폴더나 저장소가 있으면 멈추고 묻는다.
   - `gh auth status`: 쓰려는 계정이 활성이고 토큰 권한에 `repo`와 **`workflow`**가 있다. `workflow`가 없으면 `.github/workflows/`가 든 push가 거절되어 빈 저장소만 남는다. `GH_TOKEN` 환경변수가 설정돼 있으면 그 토큰이 우선 쓰이므로, `gh auth refresh -s workflow`가 아니라 토큰 자체를 바꿔야 한다고 알린다.
   - `node -v` 22 이상
   - `docker info`: 데몬이 실행 중이어야 한다(설치만으로는 부족)
   - `supabase --version`. 없으면 `brew install supabase/tap/supabase`
2. **루트 초기화.**
   - 웹, 웹 + 앱: `npm create vite@latest <이름> -- --template react-ts --no-interactive` 후 그 폴더로 들어가 `git init -b main`(Vite 템플릿은 git 저장소를 만들지 않는다).
   - 앱: `npx create-expo-app@latest <이름> --template default --no-install` 후 그 폴더로 들어간다. 템플릿이 만든 `.git`과 첫 커밋은 그대로 둔다.
3. **공통 뼈대.** `../../scaffold/`의 내용을 숨김 파일까지 루트에 복사한다.
   - 덮어쓴다: `README.md`, `.gitignore`. `.gitignore`는 덮어쓴 뒤 템플릿에만 있던 항목(`*.tsbuildinfo`, `*.local`, `expo-env.d.ts`, `.metro-health-check*`, `.kotlin/`, `*.pem` 등)을 뒤에 덧붙인다.
   - 합친다: `.claude/settings.json`. 템플릿 쪽(`enabledPlugins` 등)과 뼈대 쪽(`permissions`의 `allow`, `deny`)의 키를 모두 남긴다.
   - 템플릿의 `LICENSE`(템플릿 저작권자 이름이 든 것)는 지운다. 비공개 저장소이고, 라이선스는 사람이 정한다.
4. **웹** (웹, 웹 + 앱). `../../scaffold-web/STACK.md`를 따른다. 요약:
   - `scaffold-web/`을 루트에 덮어쓴다(`STACK.md`, `stack.json`, `package.additions.json` 제외). `stack.json`의 `remove`(Vite 예제)를 지운다.
   - `package.json`: 템플릿의 `dev`, `build` 스크립트를 지우고 `package.additions.json`의 `scripts`를 합친다. 의존성은 적힌 버전으로 `npm install`(devDependencies는 `-D`). `vitest`는 템플릿의 `vite` 메이저를 지원해야 한다(`npm install`이 `edgesOut` 오류로 실패하면 대개 이것).
   - `tsconfig.*`는 주석이 있는 JSONC라 JSON으로 읽지 말고 글자로 고친다.
     - `tsconfig.app.json`: `"jsx": "react-jsx",` 다음 줄에 `"paths": { "@/*": ["./src/*"] },`. 웹 + 앱이면 `"@shared/*": ["./shared/*"]`도 넣고 `"include": ["src"]`를 `["src", "shared"]`로.
     - `tsconfig.node.json`: `include`에 `"playwright.config.ts", "e2e"`를 더하고, `"module": "nodenext",`를 `"module": "esnext",` + `"moduleResolution": "bundler",`로 바꾼다(e2e의 확장자 없는 import 때문).
   - `.env.example`은 `scaffold-web/.env.example` 그대로.
5. **앱** (앱, 웹 + 앱). `../../scaffold-expo/STACK.md`를 따른다. 요약:
   - 앱이면 루트가, 웹 + 앱이면 `npx create-expo-app@latest mobile --template default --no-install`로 만든 `mobile/`이 앱 폴더다(이미 git 저장소 안이라 `.git`을 만들지 않는다).
   - 템플릿 정리: 지운다 `src/app/explore.tsx`, `src/components/`, `src/hooks/`, `scripts/reset-project.js`. 웹 + 앱이면 `mobile/.claude/`(설정은 루트로 합친다)와 `mobile/LICENSE`도. 남긴다 `src/app/`(Expo Router), `src/constants/theme.ts`, `src/global.css`, `app.json`, `AGENTS.md`, `.vscode/`.
   - `scaffold-expo/`의 `app.config.ts`, `eas.json`, `global.d.ts`, `src/`를 앱 폴더에 덮어쓴다. 웹 + 앱이면 `mobile/app.config.ts`의 `from './package.json'`을 `from '../package.json'`으로(버전은 루트 하나).
   - 패키지와 공개값은 구성에 따라 다르다. 앱이면 `scaffold-expo/package.additions.json`, `scaffold-expo/.env.example`. 웹 + 앱이면 `scaffold-expo/web-and-app/`(STACK.md "웹과 앱").
   - 먼저 템플릿 의존성을 설치한다: 앱이면 루트에서 `npm install`, 웹 + 앱이면 루트 `package.json`에 `workspaces`를 넣은 뒤 루트에서 `npm install`. `npx expo install`은 `expo`가 설치돼 있어야 돈다.
   - Expo 계열 의존성(버전 `*`)은 앱 폴더에서 `npx expo install <이름>`(devDependencies는 `-- -D`)으로 SDK에 맞춘다. `npx expo install`이 devDependencies를 dependencies에 넣으면 옮긴다. 나머지는 적힌 버전으로 `npm install`(웹 + 앱이면 루트에서 `-w mobile`). `jest`는 `jest-expo`가 요구하는 메이저와 맞아야 한다.
6. **마무리 설치와 확인.** `npx playwright install chromium`. 그다음 모두 통과해야 한다.
   - 웹, 웹 + 앱: `npm run typecheck && npm run lint && npm test && npm run build:web`. 웹 + 앱은 같은 명령이 두 앱을 함께 검사한다.
   - 앱: `npm run typecheck && npm run lint && npm test`. 처음 `npm run lint`는 Expo가 ESLint를 설치하므로 한 번 더 실행해 통과를 확인한다.
   - 남은 예제 코드 때문에 실패하면 그 예제를 지운다.
7. **채우기.** 뼈대 파일의 `{제품 이름}`, `{YYYY-MM-DD}` 같은 자리 중 지금 알 수 있는 것(이름, 날짜, 소유자)만 채운다. 문서의 상태 줄 날짜는 오늘로, 본문 표의 예시 날짜는 그대로.
   - 웹: `index.html`의 `<title>`, `package.json`의 `name`.
   - 앱: `app.json`의 `name`, `app.config.ts`의 `name`, `slug`, `BUNDLE_ID`. 웹 + 앱이면 `mobile/package.json`의 `name`을 `<이름>-mobile`로.
   - `README.md` Built With와 `docs/08-환경설정.md`(사전 요구사항, 처음 실행, 환경변수 표)에서 구성에 해당하지 않는 줄을 지운다.
   - `docs/00-아이디어-브리프.md`를 브리프 내용으로 바꾼다. 가져온 원본은 지우지 않는다.
   - `docs/02-아키텍처-설계.md`에 구성과 이유(지금 만드는 플랫폼)를 한 줄 남긴다.
8. **Supabase.** `supabase init`(이미 `supabase/config.*`가 있으면 건너뜀). `supabase/migrations/`의 `app_logs` migration이 들어 있는지 확인한다.
9. **git 훅.** `git config core.hooksPath .githooks`. 커밋 전 검사가 막으면 원인을 고친다. 검사를 끄거나 `--no-verify`로 넘기지 않는다.
10. **첫 커밋과 저장소.** main에 첫 커밋 → `gh repo create <소유자>/<이름> --private --source . --push` → `dev` 브랜치 생성·푸시 → 기본 브랜치를 `dev`로. push가 거절되면 저장소는 이미 만들어진 상태이므로, 원인을 고친 뒤 `git push -u origin main`부터 이어간다.
11. **머지 설정과 브랜치 보호.** `gh repo edit --enable-squash-merge --delete-branch-on-merge`. 그다음 `gh api`로 `main`, `dev`에 "CI 통과 필수(체크 이름 `test`)"를 건다. 리뷰어는 필수로 하지 않는다. GitHub 무료 계정의 비공개 저장소는 보호 규칙을 쓸 수 없다(403 "Upgrade to GitHub Pro"). 그러면 알리고 건너뛰며, PROCESS.md §6의 대체 규칙을 안내한다.
12. **안내.** `/plan`이 부른 경우에는 결과(저장소 경로와 URL, 구성)만 돌려주고 `/plan`으로 돌아간다. 직접 실행했으면 첫 CI 실행 링크(`gh run list --limit 2`)와 사람이 할 일을 체크리스트로 보여준다.
    - `.env.dev` 만들기(`cp .env.example .env.dev`, 값은 `supabase start` 출력). 웹 + 앱이면 `EXPO_PUBLIC_*` 별칭 줄은 그대로 둔다.
    - `npm run build:preflight`로 `/build`에 필요한 것 확인(값은 보지 않음)
    - 운영 계정·키 등록은 출시 전에(`docs/08-환경설정.md` §4)
    - 다음 단계: 이 저장소 폴더에서 Claude Code를 열고 `/plan`

## 하지 않는 것

- `.env.*` 파일에 값을 쓰지 않는다(웹만일 때 `npm run env:init`이 로컬 값을 만드는 것은 예외). 계정을 만들거나 로그인하지 않는다.
- 운영 Supabase 프로젝트, Cloudflare 프로젝트, EAS 프로젝트를 만들지 않는다. 서버에 서비스를 등록하지 않는다(사람이 출시 전에 만든다).
- 다른 계정의 인증 수단(예: 다른 계정에 연결된 SSH 키)으로 push를 우회하지 않는다.
- 플랫폼을 추측하지 않는다. "나중에 앱으로 낼 수도 있다"는 가능성만으로 앱 구성을 고르지 않는다.
