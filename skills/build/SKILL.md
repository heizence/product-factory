---
name: build
description: 승인된 계획(tasks.md)대로 개발하고 로컬 QA를 돌린 뒤, 통과하면 feat 브랜치에서 dev로 PR을 올린다. 실행하는 것 자체가 계획 승인이다. 자동 수정은 최대 3회. "/build"로 쓴다.
disable-model-invocation: true
---

# /build — 개발과 QA

먼저 이 스킬 폴더 기준 `../../PROCESS.md`와 저장소의 `CLAUDE.md`를 읽는다.

## 시작 조건

- 현재 브랜치가 `feat/*`이고 `tasks.md`가 있다. 없으면 `/plan`을 안내하고 멈춘다.
- `npm run env:check -- dev`가 통과한다. 빠진 변수가 있으면 이름만 알리고 멈춘다.
- 로컬 Supabase가 떠 있다(`supabase status`). 아니면 `supabase start`.

## 절차

1. **계획 승인 표시.** 이 명령이 실행됐다는 것이 사람의 승인이다. 01, 02, 03, 12와 `tasks.md`의 상태를 `승인`으로 바꾸고 `plan: 승인` 커밋을 남긴다.
2. **개발.** `tasks.md`를 위에서부터 따라간다.
   - 작업마다 테스트를 먼저 쓰고(수용 기준 → Jest 또는 Playwright) 구현한다.
   - FR 하나가 끝날 때마다 `FR-XXX-NNN: 요약` 커밋. 여러 FR을 한 커밋에 섞지 않는다.
   - 목업의 `src/mocks/` 데이터를 실제 Supabase 호출로 바꾼다. 화면 모양은 목업과 같게 유지한다.
   - DB 변경은 `supabase/migrations/`에 새 파일로만. 로컬에서 `supabase db reset`으로 확인한다.
   - UI를 새로 만들거나 고치면 `design/direction.md` 방향으로 `unslop`을 적용한다(묻지 않는다).
   - 오류는 `src/lib/logger.ts`로 `app_logs`에 남긴다.
   - **계획에 없는 기술 결정**(새 라이브러리, 새 외부 서비스, 스키마 대폭 변경)이 필요하면 멈춘다. 무엇이 빠졌는지 쓰고 `/plan`으로 돌아가라고 안내한다.
3. **QA.** PROCESS.md §7을 순서대로 돌린다.
   1. `npm run typecheck && npm run lint && npm test`
   2. `npm run e2e` (웹 빌드 + Playwright). 모든 `필수` FR의 수용 기준에 테스트가 있는지 확인한다.
   3. 화면 비교: `npm run e2e:screens`로 웹 스크린샷, `npm run ios`로 시뮬레이터를 띄워 `xcrun simctl io booted screenshot`으로 화면마다 찍는다(Expo Router 딥링크로 이동). `design/screens/`의 목업과 나란히 보고 다른 점을 적는다. 의도된 차이(실제 데이터)는 괜찮고, 레이아웃·색·간격이 다르면 실패다.
   4. 코드 리뷰: 서브에이전트에게 diff와 01·02 문서를 주고 계획과 어긋나는 곳, 비밀값 노출, 무료 한도를 넘길 패턴(짧은 주기 폴링, 대용량 파일을 DB에, 서비스 롤 키를 앱에)을 찾게 한다.
4. **자동 수정.** 실패하면 원인을 고치고 QA를 처음부터 다시 돌린다. **최대 3회.** 3회째도 실패하면 멈추고 `07-트러블슈팅.md`에 문제, 세운 가설(틀린 것 포함), 시도한 것을 남긴 뒤 사람에게 넘긴다.
5. **기록.** `13-QA.md`에 실행 기록(Q-NNN)과 수용 기준 추적 표를 쓴다. `12-UI-설계.md`의 화면 상태를 `QA 통과`로 바꾼다.
6. **PR.** 푸시하고 `gh pr create --base dev`. 본문에 포함 FR, QA 결과 요약, 화면 비교 결과, 리뷰할 곳을 쓴다. CI 결과를 기다리지 않고 PR 링크와 함께 보고한다.

## 보고

- PR 링크, 구현한 FR, QA 결과(자동 수정 횟수 포함)
- 사람이 리뷰할 것. 고칠 것이 있으면 PR 코멘트나 문서에 남기고 `/revise`
