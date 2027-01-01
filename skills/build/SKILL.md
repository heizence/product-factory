---
name: build
description: 승인된 계획(tasks.md)대로 개발하고, 로컬 QA·탐색 QA·관점별 리뷰를 돌린 뒤 feat 브랜치에서 dev로 PR을 올리고, 자동 머지 관문을 통과하면 dev에 합친다. 실행하는 것 자체가 계획과 tasks.md §0의 승인이며, 시작한 뒤에는 사람에게 묻지 않는다. 자동 수정은 최대 3회. 끊겼으면 다시 실행하면 이어서 한다. "/build"로 쓴다.
disable-model-invocation: true
---

# /build — 개발, QA, 자동 머지

먼저 이 스킬 폴더 기준 `../../PROCESS.md`(특히 §2-2~§2-5, §7)와 저장소의 `CLAUDE.md`를 읽는다.

**시작 점검을 지나면 사람에게 묻지 않는다.** 필요한 승인은 `tasks.md` §0에 있고, 이 명령을 실행한 것이 그 승인이다. 표에 없는 결정은 PROCESS.md §2-4 기본값으로 처리하고 PR 본문 "보류한 것·판단한 것"에 남긴다. 서브에이전트나 CI를 기다리는 동안 턴을 끝내지 않는다. 3~4시간을 써도 된다. 시간을 아끼려고 QA를 줄이지 않는다.

저장소에 `server/`와 `compose.yaml`이 있으면 웹 서버 구성이다. 아래의 Supabase, `app_logs` 같은 말은 PROCESS.md §3-3 표대로 바꿔 읽는다.

## 시작 점검 (작업 전에 한 번)

1. 현재 브랜치가 `feat/*`이고 `tasks.md`가 있다. 없으면 `/plan`을 안내하고 끝낸다.
2. `npm run build:preflight`를 돌린다.
   - 스스로 고칠 수 있는 것은 고치고 다시 점검한다: worktree 키 연결(`npm run env:link`), Docker(`open -a Docker` 후 `docker info`가 될 때까지 기다림), 로컬 Supabase(`supabase start`), Playwright 브라우저(`npx playwright install chromium`).
   - 사람만 할 수 있는 것(키 값, `gh` 로그인, push 권한)이 남으면 빠진 것을 **모두 한 번에** 이름만 알리고 끝낸다. 아직 아무것도 바꾸지 않았으므로, 고친 뒤 `/build`를 다시 실행하면 된다.
3. **이어서 하기.** `tasks.md` 상태 열에 `완료`가 있으면 끊긴 실행이다. 계획 승인 표시를 건너뛰고 첫 `대기`·`진행` 작업부터 이어 간다. QA 단계에서 끊겼으면 `13-QA.md`의 마지막 기록을 보고 이어 간다.

## 절차

1. **계획 승인 표시.** 01, 02, 03, 12와 `tasks.md`의 상태를 `승인`으로 바꾸고 `tasks.md` §0에 승인 날짜를 적는다. `plan: 승인` 커밋.
2. **개발.** `tasks.md`를 위에서부터 따라간다.
   - 작업마다 테스트를 먼저 쓰고(`tasks.md`의 테스트 이름 그대로) 구현한다.
   - FR 하나가 끝날 때마다 `FR-XXX-NNN: 요약` 커밋. 여러 FR을 한 커밋에 섞지 않는다. 작업이 끝날 때마다 상태 열을 `완료`로 고쳐 그 커밋에 넣는다.
   - FR 묶음은 구현 서브에이전트에 맡길 수 있다. 작업 번호, 계획 문서 경로, 완료 조건, 테스트 이름, 지킬 규칙(`CLAUDE.md`)을 주고, 한 번에 하나씩 같은 작업 트리에서 진행한다. 돌아온 결과는 diff와 테스트로 확인한다.
   - 목업의 `src/mocks/` 데이터를 실제 Supabase 호출로 바꾼다. 화면 모양은 목업과 같게 유지한다.
   - DB 변경은 `supabase/migrations/`에 새 파일로만. dev에 이미 있는 migration은 고치지 않는다. 로컬에서 `supabase db reset`으로 확인한다.
   - UI를 새로 만들거나 고치면 `design/direction.md` 방향으로 `unslop`을 적용한다(묻지 않는다).
   - 목업에 없던 UI 요소가 필요하면 `/plan` 11단계와 같은 방식으로 Atlas에서 패턴을 골라 `design/references.md` `UI 패턴` 표에 덧붙인다(PROCESS.md §10-2). 웹이면 `node <atlas> copy <slug> src/components/patterns`로 가져와 고쳐 쓴다. `<atlas>`는 이 스킬 폴더 기준 `../../tools/atlas.mjs`의 절대 경로.
   - 오류는 `src/lib/logger.ts`(앱은 앱 폴더의 같은 파일)로 `app_logs`에 남긴다.
   - 웹 + 앱이면 플랫폼과 무관한 로직(타입, 도메인 로직, Supabase 조회)은 `shared/`에 한 번만 쓰고 두 쪽이 불러온다. 같은 로직을 두 쪽에 따로 쓰지 않는다.
   - `tasks.md`에 `/add-desktop` 절차 작업이 있으면(데스크톱 ADR 채택) 그 스킬의 절차를 기술 검토 없이 실행한다.
   - **계획에 없는 기술 결정**(새 라이브러리, 새 외부 서비스, 스키마 대폭 변경)이 필요하면 멈추지 않는다. 그 작업을 `보류`로 바꾸고 이유를 적은 뒤 다음 작업으로 간다(PROCESS.md §2-4).
3. **QA.** PROCESS.md §7을 순서대로 돌린다.
   1. `npm run typecheck && npm run lint && npm test` (웹 + 앱이면 이 명령이 두 앱을 함께 검사)
   2. `npm run e2e` (웹 빌드 + Playwright). 모든 `필수` FR의 수용 기준마다 `tasks.md`의 테스트 이름이 있는지 확인한다.
   3. 화면 비교: `npm run e2e:screens`가 데스크톱·모바일 스크린샷을 찍고 화면마다 차이 비율을 `test-results/screens/*.json`에 남긴다. 2%를 넘는 화면만 목업·현재·차이 이미지를 나란히 보고 판정한다. 의도된 차이(실제 데이터)는 괜찮고, 레이아웃·색·간격이 다르면 실패다. 앱이 있으면 `npm run ios` 후 `xcrun simctl io booted screenshot`으로 앱 화면마다 찍어 `design/screens/SCR-NNN.ios.png`와 같은 방식으로 본다.
   4. 탐색 QA: `npm run web`을 띄우고 브라우저 도구로 Use Case와 `01` 여정 리허설 표를 사람처럼 따라간다(1440, 390). 앱이 있으면 iOS 시뮬레이터에서도 핵심 Use Case를 따라간다. 테스트에 없는 문제를 찾으면 고치고 그 경우의 테스트를 더한다.
   5. 실제 백엔드 점검: `tasks.md` §0에 있는 것만, 예산 상한 안에서. 결과와 비용은 `06-성능-테스트.md`에 쓴다. §0에 없으면 하지 않는다.
   6. 관점별 리뷰: 서브에이전트 4개를 병렬로 띄워 각자 diff(`git diff origin/dev...`)와 필요한 문서를 읽게 한다. 보안·비용 / 계획 일치(FR, ADR, 상태 전이표, 남용 시나리오) / UI·접근성(디자인 방향, 390px, `design/references.md` `UI 패턴` 표의 접근성 항목을 화면마다 점검, Atlas에서 가져온 코드의 출처 머리말과 `THIRD_PARTY_NOTICES.md`) / 테스트 커버리지. 지적을 `막는 문제` / `고칠 것` / `참고`로 나눠 받고, 앞의 둘은 고친다.
4. **자동 수정.** 실패하면 원인을 고치고 QA를 처음부터 다시 돌린다. PR CI 실패도 횟수에 들어간다. **최대 3회.** 3회째도 실패하면 `07-트러블슈팅.md`에 문제, 세운 가설(틀린 것 포함), 시도한 것을 남기고, PR을 draft로 올려(이미 있으면 그대로) 실패 내용을 본문에 쓴 뒤 머지하지 않고 끝낸다.
5. **기록.** `13-QA.md`에 실행 기록(Q-NNN)과 수용 기준 추적 표를 쓴다. `12-UI-설계.md`의 화면 상태를 `QA 통과`로 바꾼다.
6. **PR.** 푸시하고 `gh pr create --base dev`. 본문(`.github/pull_request_template.md`)에 포함 FR, QA 결과(자동 수정 횟수), 화면 비교, 관점별 리뷰 결과, 보류한 것·판단한 것, 자동 머지 관문 결과, **써 볼 것**(dev에서 사람이 확인하면 좋은 시나리오 3~5개)을 쓴다.
7. **자동 머지.** PROCESS.md §7-1 관문을 순서대로 확인한다.
   - CI는 `gh pr checks <번호> --watch --fail-fast`를 한 번 실행해(오래 걸리면 백그라운드로) 끝날 때까지 기다린다. 짧은 주기로 반복 조회하지 않는다. 실패하면 원인을 고쳐 푸시하고 다시 기다린다(자동 수정 횟수에 포함).
   - 모두 통과하면 `gh pr merge <번호> --squash`, 원격 브랜치가 남아 있으면 `git push origin --delete <브랜치>`. 로컬은 `git fetch origin`으로 dev 최신을 받아 둔다(worktree에서는 dev를 체크아웃하지 않는다).
   - 하나라도 어긋나면 머지하지 않고 어긋난 항목을 `gh pr comment`로 남긴다.

## 보고

- 머지 여부: 머지 커밋, 또는 머지하지 않은 이유와 PR 링크
- 구현한 FR, QA 결과(자동 수정 횟수 포함), 실제 백엔드 점검 비용
- 보류한 것·판단한 것
- 써 볼 것: dev에서 `npm run web`으로 확인할 시나리오. "고칠 것을 말씀해 주시면 `/revise`로 반영합니다."

## 하지 않는 것

- 시작 점검을 지난 뒤 사람에게 묻지 않는다.
- `tasks.md` §0에 없는 비용 작업, 범위 추가, 외부 사이트 접속을 하지 않는다.
- GitHub 자동 머지(`--auto`), main 머지, dev·main 직접 push, force push를 하지 않는다.
- 검사를 끄거나 `--no-verify`로 넘기지 않는다. 테스트를 지우거나 건너뛰어 통과시키지 않는다.
