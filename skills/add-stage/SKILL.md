---
name: add-stage
description: 제품 저장소에 stage 환경을 추가한다. stage 브랜치, .env.stage 이름 목록, Cloudflare Pages 미리보기 배포, Supabase stage 프로젝트 연결, 릴리스 흐름을 dev → stage → main으로 바꾼다. "/add-stage"로 쓴다.
disable-model-invocation: true
---

# /add-stage — stage 환경 추가

먼저 이 스킬 폴더 기준 `../../PROCESS.md` §6, §8을 읽는다.

웹 서버 구성(`server/`와 `compose.yaml`이 있음, PROCESS.md §3-3)은 지원하지 않는다. 그렇게 알리고 끝낸다.

## 먼저 알릴 것 (멈추고 확인)

- Supabase 무료 플랜은 계정당 활성 프로젝트가 2개다. stage 프로젝트를 만들면 이 제품이 2개를 다 쓰고, 다른 제품의 운영 프로젝트를 만들 자리가 없어진다. 다른 방법: Supabase 브랜칭(유료), 또는 stage가 운영 DB를 읽기 전용으로 쓰는 방식(권장하지 않음).
- 사람의 "예"를 받은 뒤 진행한다.

## 절차

1. dev에서 `stage` 브랜치를 만들어 푸시하고 보호 규칙(CI 통과 필수)을 건다. GitHub 무료 계정의 비공개 저장소라 보호 규칙이 막히면(403) 그렇게 알리고 건너뛴다. 이때는 PROCESS.md §6의 대체 규칙을 따른다.
2. `.env.example`에 stage용 설명을 더하고, `docs/08-환경설정.md`의 표에 stage 행을 채운다. `.env.stage` 값은 사람이 넣는다.
3. `scripts/release.sh`가 `stage` 대상을 받도록 한다: `.env.stage`를 읽어 DB migration → `wrangler pages deploy --branch stage`(미리보기 URL). 앱은 EAS `preview` 프로필(내부 배포)이지만 EAS 한도를 쓰므로 기본은 웹만.
4. `/release` 흐름을 dev → stage(자동 확인 없이 배포) → 사람이 stage 확인 → stage → main으로 바꾼다고 `CLAUDE.md`에 적는다.
5. 사람이 할 일 체크리스트를 보여준다: Supabase stage 프로젝트 생성, `.env.stage` 채우기.
