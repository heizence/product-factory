---
name: new-project
description: Product Factory 뼈대로 새 제품 저장소를 만든다. 비공개 GitHub 저장소 생성, Expo 앱 초기화, 문서 규격 v3, Supabase·CI·스크립트 설치, dev 브랜치와 보호 규칙까지. "/new-project <이름>"으로 쓴다.
disable-model-invocation: true
---

# /new-project — 새 제품 저장소

먼저 이 스킬 폴더 기준 `../../PROCESS.md`를 읽는다. 뼈대 파일은 `../../scaffold/`에 있다.

## 입력

- 제품 이름(kebab-case). 없으면 묻는다.
- GitHub 소유자. 기본값은 `gh api user -q .login`의 결과. 다른 계정·조직이면 사람이 알려준다.
- 만들 위치. 기본값은 현재 폴더 아래 `<이름>/`.

## 절차

1. **사전 확인.** `gh auth status`, `node -v`(22 이상), `docker info`, `supabase --version`을 확인한다. 빠진 도구는 설치 명령을 안내하고 멈춘다. 같은 이름의 폴더나 저장소가 있으면 멈추고 묻는다.
2. **Expo 앱 초기화.** `npx create-expo-app@latest <이름> --template default` 후 그 폴더로 들어간다. 예제 화면·컴포넌트·훅(`src/app/`의 예제 화면, `src/components/`, `src/hooks/`의 예제)은 지우고 Expo Router 구조(`src/app/`), `src/constants/theme.ts`, `app.json`(아이콘·스플래시)은 남긴다. 템플릿 구조가 이와 다르면(예: `src/` 없이 `app/`) 뼈대의 `src/` 경로를 그 구조에 맞춰 옮기고 사람에게 알린다.
3. **뼈대 복사.** `../../scaffold/`의 내용을 숨김 파일까지 저장소 루트에 복사한다(`README.md`, `src/app/_layout.tsx`, `.gitignore`는 덮어쓴다. `app.json`은 지우지 않는다. `app.config.ts`가 그 위에 덮어쓴다). `package.json`은 덮어쓰지 말고 `scaffold/package.additions.json`의 `scripts`, `dependencies`, `devDependencies`, `jest`를 합치고 `package.additions.json`은 지운 뒤 `npm install`한다. 버전이 `*`인 Expo 계열 패키지는 `npx expo install <이름>`으로 SDK에 맞는 버전을 받는다. 마지막에 `npx playwright install chromium`.
   - 확인: `npm run typecheck && npm run lint && npm test`가 통과해야 한다. 남은 예제 코드 때문에 실패하면 그 예제를 지운다.
4. **채우기.** 뼈대 파일의 `{제품 이름}`, `{YYYY-MM-DD}` 같은 자리 중 지금 알 수 있는 것(이름, 날짜, 소유자)만 채운다. `app.config.ts`의 `name`, `slug`, `ios.bundleIdentifier`, `android.package`는 사람에게 확인받은 값으로 채운다(기본 추천: `com.<소유자>.<이름>`).
5. **Supabase.** `supabase init`(이미 `supabase/`가 있으면 건너뜀). `supabase/migrations/`의 `app_logs` migration이 들어 있는지 확인한다.
6. **git 훅.** `git config core.hooksPath .githooks`. 커밋 전 검사가 `scripts/check-public-env.mjs`를 돌린다.
7. **첫 커밋과 저장소.** main에 첫 커밋 → `gh repo create <소유자>/<이름> --private --source . --push` → `dev` 브랜치 생성·푸시 → 기본 브랜치를 `dev`로.
8. **브랜치 보호.** `gh api`로 `main`, `dev`에 "CI 통과 필수(체크 이름 `test`)"를 건다. 리뷰어는 필수로 하지 않는다. 비공개 저장소의 무료 계정에서 보호 규칙이 막히면 그렇게 알리고 건너뛴다.
9. **안내.** 사람이 할 일을 체크리스트로 보여준다.
   - `.env.dev` 만들기(`cp .env.example .env.dev`, 값은 `supabase start` 출력)
   - 운영 계정·키 등록은 출시 전에(`docs/08-환경설정.md` §4)
   - 다음 단계: `/idea` 또는 브리프 직접 작성 → `/plan`

## 하지 않는 것

- `.env.*` 파일에 값을 쓰지 않는다. 계정을 만들거나 로그인하지 않는다.
- 운영 Supabase 프로젝트, Cloudflare 프로젝트를 만들지 않는다(사람이 출시 전에 만든다).
