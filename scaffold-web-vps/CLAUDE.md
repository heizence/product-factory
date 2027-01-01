# 프로젝트 규칙

이 저장소는 Product Factory 프로세스로 만든다. 공통 규칙의 원본은 플러그인의 `PROCESS.md`다(https://github.com/heizence/product-factory/blob/main/PROCESS.md). 아래는 이 저장소에서 꼭 지킬 것만 요약한다.

## 진행

- 흐름: 아이디어 브리프(사람) → `/plan`(인터뷰·결정 묶음·빌드 준비, 사람에게 세 번 묻는다) → `/build`(묻지 않음, 자동 머지) → dev를 써 본 의견(사람) → `/revise` 반복 → `/release`
- `/build`는 `tasks.md`와 승인된 계획만 따른다. `/build` 실행이 `tasks.md` §0 사전 승인이다. 시작 점검을 지나면 사람에게 묻지 않는다.
- 계획에 없는 기술 결정이나 §0에 없는 비용·범위는 하지 않고 `보류`로 두며, PR "보류한 것·판단한 것"에 남긴다.
- 자동 수정은 최대 3회. 넘으면 `docs/07-트러블슈팅.md`에 남기고 머지하지 않은 채 끝낸다.
- dev 머지는 자동 머지 관문(PROCESS.md §7-1)을 통과했을 때만 squash로. GitHub `--auto` 머지는 쓰지 않는다. main 머지는 `/release` 최종 확인 뒤에만.

## 브랜치와 커밋

- `feat/*` → `dev`(squash) → `main`(merge commit + 태그 `vX.Y.Z`). `main`, `dev`에 직접 커밋하지 않는다(릴리스 기록 커밋 제외).
- 커밋 메시지는 FR ID로 시작한다: `FR-AUTH-001: 이메일 로그인`.

## 환경변수와 비밀값

- `.env.dev`는 **열지 않는다.** 읽기, 출력, 검색, 복사 모두 하지 않는다. `npm run` 스크립트가 직접 읽는다. 처음 만들 때는 `npm run env:init`(로컬 DB 값과 임의의 키를 만든다).
- 운영 값은 서버의 `/srv/apps/<서비스>/.env`에만 있다. 이 저장소나 Mac에 `.env.prod`를 만들지 않는다. 바꾸는 것은 사람이 서버에서 `sudo set-env <서비스> <변수>`로 한다.
- 설정 여부는 dev는 `npm run env:check -- dev`, 운영은 `scripts/release.sh check`로만 확인한다(이름만 나온다).
- 브라우저에 필요한 공개값은 `server/config.ts`의 `publicConfig`로만 보낸다. 비밀값을 넣지 않는다. `VITE_*`는 쓰지 않는다.
- git worktree에는 `.env.dev`가 따라오지 않는다. `npm run env:link`로 연결한다.

## 구성

웹 전용 구성이다(PROCESS.md §3-3). Supabase, Cloudflare Pages를 쓰지 않는다.

- **검색에 나와야 하는 화면**은 `server/pages/`에 만든다. 서버가 HTML로 그린다. 경로는 `server/routes/pages.tsx`에 더하고 `PUBLIC_PATHS`(sitemap)에도 넣는다. `title`, `description`, `path`를 반드시 채운다.
- 공개 화면에서 눌러 쓰는 기능은 `server/pages/`에 빈 요소를 두고 `src/main.tsx`에서 React를 넣는다. 검색에 필요한 글은 빈 요소 안이 아니라 서버 HTML에 둔다.
- **로그인 후 화면**은 `src/app/pages/`, 경로는 `src/app/router.tsx`. 모두 `/app` 아래이고 검색에 나오지 않는다.
- **API**는 `server/routes/api.ts`(`/api/v1`). 입력은 Fastify JSON 스키마로 검증하고, 로그인 확인은 `getUser`로 한다. `getUser`가 활동 기록(`/admin` 통계)도 남긴다.
- 서버와 브라우저가 함께 쓰는 타입과 값은 `shared/`. 서비스 이름, 소개, 문의 이메일은 `shared/site.ts` 한 곳.
- 모든 명령은 루트에서 `npm run <스크립트>`로 실행한다.

## 데이터

- SQL은 `server/services/`에만 쓴다. 값은 항상 sql`… ${값}`로 넣는다. 문자열로 이어 붙이지 않는다.
- DB 변경은 `db/migrations/`에 새 파일로만(`npx dbmate new <이름>`). 이미 dev에 있는 파일은 고치지 않는다.
- 배포는 migration을 먼저 적용하고 코드를 바꾼다. 실패하면 코드만 되돌아가므로 **이전 코드도 돌아가는 변경**으로 나눈다(열 추가 → 코드 배포 → 다음 릴리스에서 옛 열 삭제).
- 사용자 데이터를 읽고 쓰는 SQL에는 반드시 `user_id` 조건을 넣는다. DB가 대신 막아 주지 않는다. 다른 사용자의 데이터에 접근하지 못하는지 e2e로 확인한다.
- 운영 DB에 직접 SQL을 실행하지 않는다.
- 오류는 던지면 서버가 로그와 Sentry에 남긴다. 개인정보(이메일, 전화번호, 토큰)는 로그와 `track()`에 넣지 않는다.

## 디자인

- UI를 만들거나 고칠 때는 `design/direction.md` 방향으로 unslop을 적용한다. 방향은 이미 승인됐으므로 다시 묻지 않는다.
- 목업 데이터는 `src/mocks/`에 둔다. `/build`가 실제 데이터로 바꾼다.
- UI 요소는 UI Pattern Atlas에서 고른 패턴을 따른다(`design/references.md` `UI 패턴` 표). 표의 접근성 항목을 지킨다.
- Atlas에서 복사한 코드(웹 `src/components/patterns/`)는 출처 머리말과 `THIRD_PARTY_NOTICES.md`를 지우지 않는다. 동작과 접근성은 두고 모양만 토큰으로 고친다.

## 비용

- 서버 한 대를 여러 제품이 함께 쓴다(제품당 메모리 512MB 한도). 짧은 주기 폴링, 큰 파일을 DB에 저장, 사용자 수에 비례해 유료 API 호출하는 설계는 ADR 없이 넣지 않는다.
