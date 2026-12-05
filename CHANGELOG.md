# Changelog

Product Factory 플러그인의 변경 기록입니다. 버전은 `.claude-plugin/plugin.json`의 `version`과 같습니다.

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
