# 프로젝트 규칙

이 저장소는 Product Factory 프로세스로 만든다. 공통 규칙의 원본은 플러그인의 `PROCESS.md`다(https://github.com/heizence/product-factory/blob/main/PROCESS.md). 아래는 이 저장소에서 꼭 지킬 것만 요약한다.

## 진행

- 흐름: 아이디어 브리프(사람) → `/plan` → 사람 검토 → `/build` → PR 리뷰(사람) → `/revise` 반복 → `/release`
- `/build`는 `tasks.md`와 승인된 계획만 따른다. 계획에 없는 기술 결정이 필요하면 멈추고 `/plan`으로 돌아간다.
- 자동 수정은 최대 3회. 넘으면 `docs/07-트러블슈팅.md`에 남기고 멈춘다.

## 브랜치와 커밋

- `feat/*` → `dev`(squash) → `main`(merge commit + 태그 `vX.Y.Z`). `main`, `dev`에 직접 커밋하지 않는다(릴리스 기록 커밋 제외).
- 커밋 메시지는 FR ID로 시작한다: `FR-AUTH-001: 이메일 로그인`.

## 환경변수와 비밀값

- `.env.dev`, `.env.prod`, `.env.stage`는 **열지 않는다.** 읽기, 출력, 검색, 복사 모두 하지 않는다. 값이 필요한 명령은 `npm run` 스크립트나 `scripts/release.sh`가 직접 읽는다.
- 설정 여부는 `npm run env:check -- <dev|prod|stage>`로만 확인한다(이름만 나온다).
- 앱에 들어가는 값은 `EXPO_PUBLIC_*`만. 서비스 롤 키, DB 비밀번호, 토큰은 앱 코드에 절대 넣지 않는다.

## 데이터

- DB 변경은 `supabase/migrations/`에 새 파일로만. 모든 테이블에 RLS를 켠다.
- 운영 DB에 직접 SQL을 실행하지 않는다.
- 오류는 `src/lib/logger.ts`로 `app_logs`에 남긴다. 개인정보(이메일, 전화번호, 토큰)는 로그에 넣지 않는다.

## 디자인

- UI를 만들거나 고칠 때는 `design/direction.md` 방향으로 unslop을 적용한다. 방향은 이미 승인됐으므로 다시 묻지 않는다.
- 목업 데이터는 `src/mocks/`에 둔다. `/build`가 실제 데이터로 바꾼다.

## 비용

- 운영 인프라는 무료 한도 안에서. 짧은 주기 폴링, 큰 파일을 DB에 저장, 사용자 수에 비례해 유료 API 호출하는 설계는 ADR 없이 넣지 않는다.
