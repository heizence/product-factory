# 웹 전용 스택 덧씌우기

`/new-project`가 웹 전용 스택(Vite + React + Tailwind)을 고르면, `scaffold/`(공통 + Expo 기본값)를 복사한 **뒤에** 이 폴더를 덮어씁니다. 이 파일(`STACK.md`)과 `stack.json`, `package.additions.json`은 복사하지 않습니다.

- `stack.json`의 `remove`: `scaffold/`에서 복사됐지만 웹 전용에는 필요 없는 Expo 파일. 덮어쓴 뒤 지웁니다.
- `package.additions.json`: `npm create vite@latest -- --template react-ts`가 만든 `package.json`에 합칩니다(Expo용 `scaffold/package.additions.json` 대신).
- 그 밖의 파일: 같은 경로에 덮어씁니다.

공통 파일(문서, `design/`, `supabase/`, `scripts/`, `e2e/`, `playwright.config.ts`, CI, `.claude/settings.json`)은 두 스택이 함께 씁니다. 스크립트 이름(`web`, `build:web`, `typecheck`, `lint`, `test`, `e2e`, `e2e:screens`, `mockup:screens`)이 같아서 `/plan`, `/build`, `/release`의 절차가 그대로 동작합니다.

Vite 템플릿의 `tsconfig.app.json`, `tsconfig.node.json`은 주석이 있는 JSONC라 덮어쓰지 않고 `/new-project`가 글자로 고칩니다(`@/*` 경로 별칭, `playwright.config.ts`와 `e2e`를 타입 검사에 포함, `moduleResolution: bundler`). 자세한 것은 `skills/new-project/SKILL.md` 3단계.

Atlas 컴포넌트는 `src/components/patterns/<slug>/`로 복사합니다(`tools/atlas.mjs copy`). 규칙은 그 폴더의 `README.md`와 PROCESS.md §10-2.

## 기존 Expo 저장소를 옮길 때

웹만 만드는데 Expo로 시작한 제품을 같은 저장소에서 웹 전용으로 옮기는 절차입니다. 원칙은 PROCESS.md §3-2(기능은 그대로, 테스트 기대값은 바꾸지 않음, 브라우저 저장소 키 유지)입니다.

1. **ADR.** `02-아키텍처-설계.md`에 새 ADR(웹 스택 이전)을 쓰고 `/revise` 결정 묶음으로 묻습니다. 옮기는 범위, 그대로 쓰는 것, 감수한 것(화면 코드를 새로 씀, 기준 스크린샷 다시 확인)을 적습니다.
2. **덧씌우기.** 이 폴더를 새 저장소 때와 같이 덮어쓰되 `src/lib`, `src/mocks`, `e2e/`, `supabase/`, 문서는 덮어쓰지 않습니다. 기존 `src/lib/logger.ts`, `src/lib/supabase.ts`는 이 폴더의 것으로 바꾸고(공개값을 `import.meta.env.VITE_*`로 읽음), 나머지 `src/lib`에서 `react-native`·`expo-*`를 쓰는 곳만 브라우저 API로 고칩니다.
3. **패키지.** `package.json`에서 Expo·React Native 의존성과 `jest-expo`를 빼고 `package.additions.json`을 합칩니다. 스크립트 이름은 같으므로 CI와 `scripts/release.sh`는 그대로 돕니다(웹 전용 분기는 `vite.config.ts`가 있으면 켜짐).
4. **설정 파일.** `stack.json`의 `remove`(`app.config.ts`, `eas.json`, `global.d.ts`)와 `app.json`, `babel.config.js`, `metro.config.js`, `expo-env.d.ts`, `.expo/`를 지웁니다. 빈 임시 폴더에 `npm create vite@latest -- --template react-ts`로 만든 템플릿에서 `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, 린트 설정을 가져와 기존 것(Expo 설정을 쓰는 `tsconfig.json`, `eslint.config.js`)을 바꾸고, `skills/new-project/SKILL.md` 3단계처럼 고칩니다.
5. **공개값.** `.env.example`과 `08-환경설정.md`의 `EXPO_PUBLIC_*`를 `VITE_*`로 바꾸고, 사람에게 `.env.dev`·`.env.prod`의 이름만 바꿔 달라고 `tasks.md` "사람이 할 일"에 남깁니다(값은 열지 않음).
6. **단위 테스트.** Jest 테스트를 Vitest로 돌립니다. 대개 `jest.fn` → `vi.fn` 같은 이름만 바뀌고 기대값은 그대로입니다.
7. **화면.** Expo Router 화면을 `src/app/pages/`와 `src/app/router.tsx`로 옮깁니다. 주소(경로)는 바꾸지 않습니다. 화면마다 `View`·`Text`·`Pressable`을 HTML 요소(`button`, `dialog`, `input`)로 바꾸고, 직접 만든 초점 가두기·키보드 처리는 브라우저 기본 동작이나 Atlas 패턴(PROCESS.md §10-2)으로 대신합니다. `testID`는 `data-testid`로 옮겨 e2e 선택자를 그대로 씁니다.
8. **확인.** `npm run typecheck && npm run lint && npm test && npm run e2e`가 기대값 변경 없이 통과하고, `npm run e2e:screens`의 차이를 `13-QA.md`에 남깁니다. 같은 브라우저에 저장된 기존 데이터가 이어지는지 탐색 QA로 확인합니다.
