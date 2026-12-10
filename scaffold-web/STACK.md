# 웹(Vite + React) 부분

`/new-project`가 지금 만드는 플랫폼에 웹(또는 데스크톱)이 있으면 이 폴더를 루트에 덮어씁니다. 공통 뼈대(`scaffold/`)를 먼저 복사한 뒤에 씁니다. 이 파일(`STACK.md`)과 `stack.json`, `package.additions.json`은 복사하지 않습니다. 웹과 앱을 함께 만들면 앱은 `mobile/`에 따로 둡니다(`scaffold-expo/STACK.md` "웹과 앱").

- `stack.json`의 `remove`: Vite 템플릿의 예제 파일. 덮어쓴 뒤 지웁니다.
- `package.additions.json`: `npm create vite@latest -- --template react-ts`가 만든 `package.json`에 합칩니다.
- 그 밖의 파일: 같은 경로에 덮어씁니다.

스크립트 이름(`web`, `build:web`, `typecheck`, `lint`, `test`, `e2e`, `e2e:screens`, `mockup:screens`)이 앱 구성과 같아서 `/plan`, `/build`, `/release`의 절차가 그대로 동작합니다.

- **tsconfig.** Vite 템플릿의 `tsconfig.app.json`, `tsconfig.node.json`은 주석이 있는 JSONC라 덮어쓰지 않고 `/new-project`가 글자로 고칩니다(`@/*` 경로 별칭, `playwright.config.ts`와 `e2e`를 타입 검사에 포함, `moduleResolution: bundler`). 자세한 것은 `skills/new-project/SKILL.md` 4단계.
- **화면과 경로.** 화면은 `src/app/pages/`, 경로는 `src/app/router.tsx`(React Router). 주소 하나에 화면 하나.
- **개발 서버.** `npm run web`은 8081 포트로 고정합니다(`vite.config.ts`). Edge Function의 로컬 CORS 허용 주소와 `docs/04`, `docs/08`이 이 포트를 씁니다.
- **정적 호스팅.** Cloudflare Pages는 최상위 `404.html`이 없으면 SPA로 보고 모든 경로에 `index.html`을 줍니다. `public/_redirects`에 `/* /index.html 200`을 두지 않습니다(Pages가 무한 루프로 보고 무시함). 로컬 e2e는 `serve -s`가 같은 일을 합니다.
- **Atlas.** 컴포넌트는 `src/components/patterns/<slug>/`로 복사합니다(`tools/atlas.mjs copy`). 규칙은 그 폴더의 `README.md`와 PROCESS.md §10-2.

## 기존 Expo 저장소를 옮길 때

웹만 만드는데 Expo로 시작한 제품을 같은 저장소에서 웹으로 옮기는 절차입니다(예: cueday v6, ADR-007). 원칙은 PROCESS.md §3-2(기능은 그대로, 테스트 기대값은 바꾸지 않음, 브라우저 저장소 키 유지)입니다. 이 원칙이 아래 어느 단계와 부딪히면 원칙이 이깁니다.

1. **ADR.** `02-아키텍처-설계.md`에 새 ADR(웹 스택 이전)을 쓰고 `/revise` 결정 묶음으로 묻습니다. 옮기는 범위, 그대로 쓰는 것, 감수한 것(화면 코드를 새로 씀, 기준 스크린샷 다시 확인)을 적습니다.
2. **덧씌우기.** 이 폴더를 새 저장소 때와 같이 덮어쓰되 `src/lib`, `src/mocks`, `e2e/`, `supabase/`, 문서는 덮어쓰지 않습니다. 기존 `src/lib/logger.ts`, `src/lib/supabase.ts`는 이 폴더의 것으로 바꾸고(공개값을 `import.meta.env.VITE_*`로 읽음), 나머지 `src/lib`에서 `react-native`·`expo-*`를 쓰는 곳만 브라우저 API로 고칩니다.
3. **패키지.** `package.json`에서 Expo·React Native 의존성과 `jest-expo`를 빼고 `package.additions.json`을 합칩니다. 스크립트 이름은 같으므로 CI와 `scripts/release.sh`는 그대로 돕니다(`vite.config.ts`가 있으면 웹 빌드).
4. **설정 파일.** `app.config.ts`, `eas.json`, `global.d.ts`, `app.json`, `babel.config.js`, `metro.config.js`, `expo-env.d.ts`, `.expo/`를 지웁니다. 빈 임시 폴더에 `npm create vite@latest -- --template react-ts`로 만든 템플릿에서 `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, 린트 설정을 가져와 기존 것(Expo 설정을 쓰는 `tsconfig.json`, `eslint.config.js`)을 바꾸고, `skills/new-project/SKILL.md` 4단계처럼 고칩니다. Edge Function이 있으면 함수용 `tsconfig.functions.json`을 `tsconfig.json`의 `references`에 더하고, 함수 단위 테스트를 Vitest `test.include`에 넣습니다.
5. **정리.** `.claude/settings.json`의 Expo 플러그인(`enabledPlugins`)과 `Bash(npx expo *)` 허용, 템플릿 `LICENSE`의 Expo 저작권 줄을 지웁니다.
6. **공개값.** `.env.example`과 `08-환경설정.md`의 `EXPO_PUBLIC_*`를 `VITE_*`로 바꾸고, 사람에게 `.env.dev`·`.env.stage`·`.env.prod`의 이름만 바꿔 달라고 `tasks.md` "사람이 할 일"과 PR 본문에 남깁니다(값은 열지 않음). 사람이 바꾸기 전에도 빌드와 점검이 돌도록 `vite.config.ts`와 `scripts/env-check.mjs`가 옛 이름의 값을 이어 받게 하고(`VITE_X`가 없고 `EXPO_PUBLIC_X`가 있으면 그 값), 다음 `/release`에서 이어 받기를 지웁니다.
7. **단위 테스트.** Jest 테스트를 Vitest로 돌립니다. 대개 `jest.fn` → `vi.fn` 같은 이름만 바뀌고 기대값은 그대로입니다. `jest-expo`처럼 브라우저 없는 환경이면 `test.environment: 'node'`로 둡니다.
8. **화면.** Expo Router 화면을 `src/app/pages/`와 `src/app/router.tsx`로 옮깁니다. 주소(경로)는 바꾸지 않습니다. 화면마다 `View`·`Text`·`Pressable`을 HTML 요소(`button`, `input`)로 바꿉니다. `testID`는 `data-testid`로 옮겨 e2e 선택자를 그대로 씁니다. 직접 만든 초점 가두기·키보드 처리를 `<dialog>`나 Atlas 패턴으로 바꾸는 것은 e2e 기대값이 그대로일 때만 합니다(예: 이름 붙은 배경을 눌러 닫는 테스트가 있으면 `::backdrop`으로 바꾸지 않고 기존 구현을 씁니다).
9. **확인.** `npm run typecheck && npm run lint && npm test && npm run e2e`가 기대값 변경 없이 통과하고, `npm run e2e:screens`의 차이를 `13-QA.md`에 남깁니다. 같은 브라우저에 저장된 기존 데이터가 이어지는지 탐색 QA로 확인합니다. 깊은 주소(예: `/items/<id>`) 새로고침은 다음 stage 배포 때 확인하도록 PR "써 볼 것"에 넣습니다.
