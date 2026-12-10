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

- `.env.dev`, `.env.prod`, `.env.stage`, `supabase/functions/.env`는 **열지 않는다.** 읽기, 출력, 검색, 복사 모두 하지 않는다. 값이 필요한 명령은 `npm run` 스크립트나 `scripts/release.sh`가 직접 읽는다.
- 설정 여부는 `npm run env:check -- <dev|prod|stage>`와 `npm run build:preflight`로만 확인한다(이름만 나온다).
- git worktree에는 비밀값 파일이 따라오지 않는다. `npm run env:link`로 원본 checkout의 파일을 연결한다.
- 번들에 들어가는 값은 공개값 접두사(웹: `VITE_*`, 앱: `EXPO_PUBLIC_*`)로 시작하는 것만. 웹 + 앱이면 값은 `VITE_*`에만 넣고 `EXPO_PUBLIC_*`는 별칭 줄로 둔다. 서비스 롤 키, DB 비밀번호, 토큰은 앱 코드에 절대 넣지 않는다.

## 구성

- 지금 만드는 플랫폼에 맞춘 구성이다(PROCESS.md §3): 웹은 루트 Vite, 앱은 Expo(앱만이면 루트, 웹 + 앱이면 `mobile/`). 웹 + 앱이면 두 쪽이 함께 쓰는 로직은 `shared/`에 한 번만 쓴다.
- 모든 명령은 루트에서 `npm run <스크립트>`로 실행한다.

## 데이터

- DB 변경은 `supabase/migrations/`에 새 파일로만. 모든 테이블에 RLS를 켠다.
- 운영 DB에 직접 SQL을 실행하지 않는다.
- 오류는 `src/lib/logger.ts`로 `app_logs`에 남긴다. 개인정보(이메일, 전화번호, 토큰)는 로그에 넣지 않는다.

## 디자인

- UI를 만들거나 고칠 때는 `design/direction.md` 방향으로 unslop을 적용한다. 방향은 이미 승인됐으므로 다시 묻지 않는다.
- 목업 데이터는 `src/mocks/`에 둔다. `/build`가 실제 데이터로 바꾼다.
- UI 요소는 UI Pattern Atlas에서 고른 패턴을 따른다(`design/references.md` `UI 패턴` 표). 표의 접근성 항목을 지킨다.
- Atlas에서 복사한 코드(웹 `src/components/patterns/`)는 출처 머리말과 `THIRD_PARTY_NOTICES.md`를 지우지 않는다. 동작과 접근성은 두고 모양만 토큰으로 고친다.

## 비용

- 운영 인프라는 무료 한도 안에서. 짧은 주기 폴링, 큰 파일을 DB에 저장, 사용자 수에 비례해 유료 API 호출하는 설계는 ADR 없이 넣지 않는다.
