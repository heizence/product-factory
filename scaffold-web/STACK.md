# 웹 전용 스택 덧씌우기

`/new-project`가 웹 전용 스택(Vite + React + Tailwind)을 고르면, `scaffold/`(공통 + Expo 기본값)를 복사한 **뒤에** 이 폴더를 덮어씁니다. 이 파일(`STACK.md`)과 `stack.json`, `package.additions.json`은 복사하지 않습니다.

- `stack.json`의 `remove`: `scaffold/`에서 복사됐지만 웹 전용에는 필요 없는 Expo 파일. 덮어쓴 뒤 지웁니다.
- `package.additions.json`: `npm create vite@latest -- --template react-ts`가 만든 `package.json`에 합칩니다(Expo용 `scaffold/package.additions.json` 대신).
- 그 밖의 파일: 같은 경로에 덮어씁니다.

공통 파일(문서, `design/`, `supabase/`, `scripts/`, `e2e/`, `playwright.config.ts`, CI, `.claude/settings.json`)은 두 스택이 함께 씁니다. 스크립트 이름(`web`, `build:web`, `typecheck`, `lint`, `test`, `e2e`, `e2e:screens`, `mockup:screens`)이 같아서 `/plan`, `/build`, `/release`의 절차가 그대로 동작합니다.

Vite 템플릿의 `tsconfig.app.json`, `tsconfig.node.json`은 주석이 있는 JSONC라 덮어쓰지 않고 `/new-project`가 글자로 고칩니다(`@/*` 경로 별칭, `playwright.config.ts`와 `e2e`를 타입 검사에 포함, `moduleResolution: bundler`). 자세한 것은 `skills/new-project/SKILL.md` 3단계.

Atlas 컴포넌트는 `src/components/patterns/<slug>/`로 복사합니다(`tools/atlas.mjs copy`). 규칙은 그 폴더의 `README.md`와 PROCESS.md §10-2.
