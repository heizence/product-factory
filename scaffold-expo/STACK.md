# 앱(Expo) 부분

`/new-project`가 지금 만드는 플랫폼에 iOS·Android가 있으면 이 폴더를 씁니다. 공통 뼈대(`scaffold/`)를 먼저 복사한 뒤에 씁니다. 이 파일(`STACK.md`)과 `package.additions.json`, `web-and-app/`은 복사하지 않습니다.

| 구성 | 앱 폴더 | 패키지 | 공개값 |
|---|---|---|---|
| **앱만** | 루트 | `package.additions.json`을 루트 `package.json`에 | `.env.example` 그대로 (`EXPO_PUBLIC_*`) |
| **웹 + 앱** | `mobile/` (npm workspaces) | `web-and-app/package.additions.json`의 `root`를 루트에, `mobile`을 `mobile/package.json`에 | 웹의 `.env.example` 뒤에 `web-and-app/env.append`를 덧붙임 |

## 앱만

루트가 Expo 앱입니다. `npm run web`(Expo 웹)은 출시용이 아니라 Playwright e2e와 화면 비교에 씁니다. 기본 배포 대상은 `db ios android`입니다(`scripts/release.sh`).

## 웹과 앱

웹은 루트의 Vite 앱, 앱은 `mobile/`의 Expo 앱입니다. 두 앱이 함께 쓰는 코드는 `shared/`에 두고 `@shared/*`로 불러옵니다(`web-and-app/shared/README.md`를 `shared/`에 복사).

- **workspaces.** 루트 `package.json`에 `"workspaces": ["mobile"]`. 의존성은 루트에서 한 번에 설치됩니다(`npm install`, 앱 쪽만이면 `-w mobile`). Expo는 workspaces를 알아보고 Metro가 저장소 전체(`shared/` 포함)를 봅니다.
- **React 버전.** 루트(웹)의 `react`, `react-dom`을 `mobile/package.json`의 버전과 **정확히 같게** 고정합니다. 다르면 React가 두 벌 설치되어 앱이 "Incompatible React versions"로 실패합니다. Expo SDK를 올릴 때도 같이 맞춥니다.
- **스크립트.** 루트에서 모두 실행합니다. `npm run app`(Expo 개발 서버), `ios`, `android`는 `.env.dev`를 읽어 `mobile/`에서 돕니다. `typecheck`, `test`는 두 앱을 함께 검사합니다. 린트는 루트 oxlint 하나가 `mobile/`까지 봅니다. 앱 쪽 `expo lint`(ESLint)는 루트에 설치된 TypeScript 7과 맞지 않아 쓰지 않고, `mobile/`에 `eslint`, `eslint-config-expo`가 생기면 지웁니다.
- **TypeScript.** 웹은 루트 TypeScript 7(`tsc -b`), 앱은 Expo가 정한 버전(`mobile/` 안에 설치)을 씁니다. `mobile/tsconfig.json`의 `paths`에 `"@shared/*": ["../shared/*"]`, `include`에 `"../shared/**/*.ts"`를 더합니다. Jest(`jest-expo`)는 이 `paths`를 그대로 따릅니다.
- **공개값.** `.env.*`에는 웹 이름(`VITE_*`)으로 값을 한 번만 넣습니다. 앱이 읽는 `EXPO_PUBLIC_*`는 `env.append`의 별칭 줄(`EXPO_PUBLIC_SUPABASE_URL=${VITE_SUPABASE_URL}`)이 가리킵니다. npm 스크립트의 `dotenv`와 `scripts/release.sh`(`source`)가 `${...}`를 펼칩니다. `npm run env:check`는 별칭 줄이 있는지도 확인합니다.
- **버전.** 제품 버전은 루트 `package.json` 하나입니다. `mobile/app.config.ts`가 `../package.json`에서 읽습니다.
- **QA.** Playwright e2e와 화면 비교는 웹을 봅니다. 앱은 단위 테스트(Jest)와 iOS 시뮬레이터 화면(`npm run ios` 후 `xcrun simctl io booted screenshot`)으로 봅니다.
- **배포.** `scripts/release.sh`가 `mobile/eas.json`을 보고 EAS 명령을 `mobile/`에서 실행합니다. 기본 대상은 `db web ios android`입니다. 빌드 직전에 `EXPO_PUBLIC_*` 값(별칭이 펼쳐진 값)을 EAS 환경변수로 올립니다. EAS 클라우드 빌드는 로컬 `.env.*`를 받지 않기 때문입니다.

## 웹 저장소에 앱 더하기

웹으로 시작한 제품에 앱이 필요해지면(PROCESS.md §3-2) 저장소를 새로 만들지 않고 `mobile/`을 더합니다. 웹 쪽 파일은 옮기지 않습니다.

1. `/plan`이 플랫폼 변경을 결정 묶음으로 묻고, `02`에 ADR(앱 추가, 함께 쓸 코드 범위)을 씁니다.
2. 루트에서 `npx create-expo-app@latest mobile --template default --no-install`. 그다음은 `/new-project` 5~6단계의 웹 + 앱과 같습니다.
3. 웹의 `src/lib`에서 플랫폼과 무관한 코드(타입, 도메인 로직, Supabase 조회)를 `shared/`로 옮기고 웹 쪽 import를 `@shared/*`로 바꿉니다. 웹 테스트의 기대값은 바꾸지 않습니다.
4. `.env.example`에 `web-and-app/env.append`를 덧붙이고, 사람에게 `.env.dev`·`.env.prod`에 같은 줄을 덧붙여 달라고 `tasks.md` "사람이 할 일"에 남깁니다(값은 열지 않음).
5. `README.md`, `docs/08-환경설정.md`, `docs/12-UI-설계.md`(화면마다 플랫폼)를 고칩니다.

## 앱 저장소에 웹 더하기

앱(Expo, 루트)으로 시작한 제품에 웹이 필요해지면 Expo 앱을 `mobile/`로 옮기고 루트에 웹을 둡니다.

1. ADR은 위와 같습니다.
2. `git mv`로 Expo 앱 파일(`src/`, `app.json`, `app.config.ts`, `eas.json`, `assets/`, `tsconfig.json`, `global.d.ts`, `AGENTS.md`)을 `mobile/`로 옮기고, `package.json`의 앱 의존성과 `jest` 설정을 `mobile/package.json`으로 옮깁니다.
3. 빈 임시 폴더에 `npm create vite@latest -- --template react-ts`로 만든 템플릿에서 루트 파일(`index.html`, `vite.config.ts`, `tsconfig.*`, 린트 설정)을 가져오고, `scaffold-web/`을 덧씌웁니다. 공통 파일(문서, `supabase/`, `scripts/`, `e2e/`)은 그대로 둡니다.
4. 루트 `package.json`을 웹 + 앱 구성으로 맞추고, 공개값은 웹 이름(`VITE_*`) + 별칭으로 바꿉니다. 사람에게 `.env.*`의 이름을 바꿔 달라고 남깁니다.
5. 기존 e2e는 Expo 웹을 보던 것이므로, 새 웹 화면에 같은 기대값으로 통과시킵니다(선택자만 고침).
