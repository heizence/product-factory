# 🏭 Product Factory 프로세스

모든 명령(스킬)이 따르는 규칙의 원본입니다. 명령마다 세부 절차는 `skills/<명령>/SKILL.md`에 있고, 여기에는 공통 규칙만 둡니다. 둘이 다르면 이 문서가 이깁니다.

---

## 1. 전제

| 항목 | 기준 |
|---|---|
| 규모 | 초기 버전, 사용자 1천~1만 명 |
| 운영 인프라 비용 | 웹만 만드는 제품은 VPS 한 대를 함께 씀(제품이 늘어도 추가 비용 없음). 그 밖의 구성은 0원이 목표. 무료 한도를 넘기 직전에 사람에게 알리고, 유료 전환은 사람이 결정 |
| 자동화 비용 | 로컬 Claude Code 세션(구독) 안에서 실행. 무인 GitHub Actions는 Claude를 부르지 않는 작업(테스트, keepalive)만 |
| 운영자 | 1명. 모든 승인을 혼자 한다 |
| 저장소 | 제품 1개 = 비공개 모노레포 1개 |

---

## 2. 흐름

```
/plan     (첫 회차) 시장 조사 → 피드백
          ① 기획 인터뷰 (사람이 답함): 아이디어, 지금 만드는 플랫폼(웹·앱·데스크톱), 기획, 저장소 이름
          → (첫 회차) 브리프 작성 → 플랫폼에 맞게 저장소 셋팅(/new-project 절차)
          → 기능 정의 · 여정 리허설 · 기술 검토 · 기술 스파이크 · 화면 목록 · 레퍼런스 수집
          ② 결정 묶음 (사람이 고름): 브리프 요약, ADR, 디자인 방향, 가정 목록
          → 목업 + 클릭 리허설 → 독립 계획 리뷰 → tasks.md(§0 사전 승인 표) → 시작 점검
          ③ 빌드 준비 (사람): 계획 검토, 빠진 키 넣기, §0 승인
          /build 실행 = 계획과 §0 승인
/build    시작 점검 → 개발 → QA(탐색 QA, 관점별 리뷰 포함) → 자동 수정(최대 3회)
          → feat/* 에서 dev 로 PR → CI → 자동 머지 관문 통과 시 dev 에 squash merge
          (시작한 뒤에는 묻지 않음)
(사람)   dev 를 써 보고 고칠 것을 말함 → /revise (횟수 제한 없음, 같은 방식으로 자동 머지)
          화면·계획이 바뀌면 코드 전에 바뀔 내용 + 목업 전/후 비교를 보여 주고 한 번 확인
/release  dev → main 릴리스 PR → (사람) 최종 확인
          → 태그 → 웹 배포 → 운영 DB 반영 → EAS 빌드·심사 제출
          (웹만이면 main 에 합쳐지는 순간 DB 반영과 배포가 자동으로 됨)
```

선택 명령: `/to-figma`(목업을 Figma로), `/add-stage`(stage 환경), `/add-desktop`(Tauri 데스크톱. 데스크톱을 플랫폼으로 고르면 `/plan`이 작업으로 넣음), `/new-project`(새 제품 저장소. 보통은 `/plan` 첫 회차가 실행).

**시간 예산.** `/plan` 3~4시간, `/build` 3~4시간을 써도 됩니다. 시간을 아끼려고 절차를 건너뛰지 않습니다. 사람이 기다리는 시간을 줄이는 대신, 사람이 답하는 순간을 앞쪽에 모읍니다.

### 2-1. 사람이 하는 일 (자동화하지 않음)

- 아이디어 구체화와 결정: 기획 인터뷰 답(아이디어, 플랫폼), 결정 묶음(브리프 승인 포함), 빌드 준비(`tasks.md` §0) 승인, dev를 써 본 의견, 릴리스 최종 확인
- 결제가 필요한 일: 스토어 개발자 계정, 코드서명 인증서, 유료 플랜 전환
- 계정 생성, 로그인, 키 발급과 `.env.*`·`supabase/functions/.env` 파일에 값 넣기
- Figma 인증(`/mcp`에서 한 번)

코드 리뷰와 dev 머지는 사람이 하지 않습니다. 관점별 자동 리뷰(§7)와 자동 머지 관문(§7-1)이 맡습니다. main 머지는 `/release` 최종 확인 뒤에만 합니다.

### 2-2. 사람에게 묻는 때

사람에게 묻는 것은 `/plan`의 세 창구와 `/release` 최종 확인뿐입니다. `/build`와 코드만 고치는 `/revise`는 시작하면 끝날 때까지 묻지 않습니다. 화면이나 계획이 바뀌는 `/revise`는 코드를 고치기 전에 한 번 묻습니다.

| 언제 | 명령 | 묻는 것 |
|---|---|---|
| ① `/plan` 시작 | `/plan` | 기획 인터뷰: (첫 회차) 시장 조사 피드백과 아이디어 질문, **지금 만드는 플랫폼**(첫 회차는 반드시), 기획의 모호한 점, (첫 회차) 저장소 셋팅 입력, 기술 스파이크 예산, 레퍼런스 사이트 브라우저 허용 |
| ② `/plan` 중간 | `/plan` | 결정 묶음: (첫 회차) 브리프 요약, ADR(§3-1), 디자인 방향(§10), 가정 목록. 한 번에 |
| ③ `/plan` 끝 | `/plan` | 빌드 준비: 계획 검토, 시작 점검에서 빠진 것(키 값, 로그인 등), `tasks.md` §0 |
| `/revise`가 화면이나 계획을 바꿀 때 (코드 전) | `/revise` | 바뀔 내용(FR, 화면, 바꾼 계획, 새 방향, §0 추가분)과 목업 전/후 비교(`tools/design-review.mjs`), 눌러 볼 목업 주소. 한 번에. 고칠 곳을 말하면 목업을 고쳐 다시 보여 줌 |
| 되돌리기 어려운 외부 작업 직전 | `/release` | 변경 요약, CHANGELOG |

창구 사이에 생긴 질문은 다음 창구로 모읍니다. 질문마다 추천 답을 함께 줍니다. 그 밖의 상황은 묻지 않고 아래처럼 처리합니다.

| 상황 | 처리 |
|---|---|
| `/build` 시작 점검(`npm run build:preflight`) 실패 | 고칠 수 있는 것(Docker 켜기, `supabase start`, 브라우저 설치, worktree 키 연결)은 스스로 고치고 다시 점검. 사람만 할 수 있는 것이 남으면 작업을 시작하기 전에 빠진 것을 모두 한 번에 알리고 끝냄 |
| 계획에 없는 기술 결정이 필요 | §2-4 기본값으로 처리하고 PR "보류한 것·판단한 것"에 남김 |
| §0에 없는 비용·범위·외부 작업 | 하지 않음. PR "보류한 것·판단한 것"에 남김 |
| `.env.*`에 필요한 변수가 비어 있음 | 시작 점검이 잡음. 빠진 변수 이름만 알림(값은 보지 않음) |
| 자동 수정 3회 실패 | `07-트러블슈팅.md`에 원인 분석. PR은 머지하지 않고 남긴 채 끝냄 |
| 자동 머지 관문(§7-1) 불통과 | 머지하지 않고 이유를 PR 코멘트로 남긴 채 끝냄 |
| 무료 한도 초과 위험 | 설계에 넣지 않음. `/plan`이면 ADR로 결정 묶음에, `/build`면 보류 |

### 2-3. 사전 승인 (`tasks.md` §0)

`/plan`이 `/build`에서 사람의 허락이 필요할 일을 미리 모두 적습니다. `/build` 실행이 이 표 전체의 승인입니다.

| 종류 | 예 | 적을 것 |
|---|---|---|
| 비용이 드는 점검 | 실제 AI 모델 점검, 유료 API 호출 | 무엇을, 몇 번, 예산 상한(달러) |
| 기획에서 덧붙인 범위 | 브리프에 없는데 추론해 넣은 FR | FR ID, 이유 |
| 외부 사이트 | 탐색 QA에서 열 외부 서비스 | 주소 |
| 민감 파일 변경 | `.github/workflows/`, `.claude/settings.json` | 파일, 이유 |
| 외부 작업 | push, PR, dev 자동 머지 | 기본으로 허용 |
| 키 | 채워야 할 변수 | 파일과 변수 이름(값은 쓰지 않음) |

예산을 넘기면 그 작업만 멈추고 나머지는 계속합니다.

### 2-4. 표에 없는 결정의 기본값

- 새 라이브러리, 새 외부 서비스, 스키마 대폭 변경이 필요 → 그 작업을 `보류`로 표시하고 다음 작업을 계속합니다. `필수` FR이 보류되면 자동 머지하지 않습니다.
- 계획 안에서 고를 수 있는 선택지가 여럿 → 되돌리기 쉽고, 돈이 들지 않고, 범위가 작은 쪽.
- 비용, 외부 공개, 데이터 삭제가 따르는 일 → 하지 않습니다.

판단은 모두 PR 본문 "보류한 것·판단한 것"에 남겨 `/revise`로 바로잡을 수 있게 합니다.

### 2-5. 긴 작업

- `tasks.md` 상태 열(`대기` / `진행` / `완료` / `보류`)을 작업마다 고쳐 그 작업 커밋에 함께 넣습니다. 대화가 압축되거나 끊겨도 `/build`를 다시 실행하면 첫 미완료 작업부터 이어 갑니다.
- 무거운 일(FR 묶음 구현, 관점별 리뷰, 계획 리뷰)은 서브에이전트에 맡깁니다. 구현은 한 번에 하나씩(같은 파일 충돌 방지), 리뷰는 병렬로.
- 서브에이전트나 CI를 기다리는 동안 턴을 끝내지 않습니다.
- 권한 프롬프트로 멈추지 않도록 제품 저장소 `.claude/settings.json`에 명령 허용 목록을 둡니다(§4). 브라우저 사이트 허용은 `/plan` 창구 ①에서 한 번에 받습니다.

---

## 3. 기술 스택과 저장소 구성

`/plan` 첫 회차가 **지금 만드는 플랫폼**을 반드시 묻고(§2-2 ①), 그 답으로 저장소를 셋팅합니다(`/new-project` 절차). "나중에 앱으로 낼 수도 있다"는 가능성만으로 앱 구성을 고르지 않습니다. 플랫폼이 늘면 그때 같은 저장소에 더합니다(§3-2).

| 지금 만드는 플랫폼 | 구성 | 뼈대 |
|---|---|---|
| 웹만 | **웹 서버**: Fastify(Node.js) + React + PostgreSQL, 이미지 하나로 VPS에 배포. 규칙은 §3-3 | `tools/new-web.mjs`가 만듦 (`scaffold/` + `scaffold-web/` 일부 + `scaffold-web-vps/`) |
| 데스크톱, 웹 + 데스크톱 | **웹**: 루트에 Vite + React + TypeScript + Tailwind CSS v4 + React Router, 정적 SPA. 테스트 Vitest, 린트 oxlint. UI 요소는 Atlas 컴포넌트 코드를 가져와 고쳐 씀(§10-2) | `scaffold/` + `scaffold-web/` |
| iOS·Android | **앱**: 루트에 Expo(React Native) + Expo Router + TypeScript. 테스트 Jest, 린트 `expo lint` | `scaffold/` + `scaffold-expo/` |
| 웹 + iOS·Android | **웹 + 앱**: 웹은 루트(위의 웹), 앱은 `mobile/`(위의 앱). npm workspaces로 한 번에 설치·검사. 함께 쓰는 코드(타입, 도메인 로직, Supabase 조회)는 `shared/`에 두고 `@shared/*`로 불러옴. 린트는 루트 oxlint 하나 | 셋 모두 (`scaffold-expo/STACK.md` "웹과 앱") |
| (데스크톱 더하기) | 위 웹 구성을 Tauri로 감쌈. `/plan`이 ADR을 쓰고 `/build`가 `/add-desktop` 절차를 실행 | 위와 같음 |

모든 구성이 문서, `design/`, Playwright, CI, 스크립트 이름(`web`, `build:web`, `typecheck`, `lint`, `test`, `e2e`, `e2e:screens`, `mockup:screens`)을 함께 쓰므로 `/plan`, `/build`, `/release` 절차가 같습니다. 앱이 있으면 `ios`, `android`가 더해집니다. 아래 표는 웹 서버를 뺀 나머지 구성에 공통입니다(모바일 빌드·스토어 제출은 앱이 있을 때만).

| 영역 | 선택 | 무료 한도 메모 |
|---|---|---|
| 데스크톱 (선택) | Tauri로 웹 빌드를 감쌈. `/add-desktop` | 코드서명 인증서는 유료 → 사람 |
| 백엔드 | Supabase 무료 플랜(Postgres, Auth, Storage). 제품당 운영 프로젝트 1개 | 계정당 활성 무료 프로젝트 2개, DB 500MB, MAU 5만, 7일 무요청 시 일시정지 → keepalive |
| 개발·QA DB | 로컬 Supabase(Docker, `supabase start`) | 0원 |
| 웹 호스팅 | Cloudflare Pages (`vite build` 결과물). 최상위 `404.html`이 없으면 Pages가 SPA로 보고 모든 경로에 `index.html`을 줌(`_redirects`의 `/* /index.html 200`은 무한 루프로 보고 무시함) | 정적 요청 무제한 |
| 모바일 빌드 | QA는 네이티브 명령(`expo run:ios/android`). EAS Build는 심사 제출할 때만 | EAS 무료 월 30회(iOS 15회) |
| 스토어 제출 | EAS Submit | - |
| 로그 | Supabase `app_logs` 테이블, 30일 지나면 삭제 (pg_cron) | DB 500MB 안에서 |
| 모니터링 | 보류 (Sentry, PostHog 등은 넣지 않음) | - |
| CI | GitHub Actions, Linux 러너만 | 비공개 저장소 월 2,000분 |

### 3-1. 기술 검토가 필요한 요구

브리프나 계획에 아래가 있으면 `/plan`이 ADR 초안을 써서 결정 묶음(§2-2 ②)에 넣습니다.

- 실시간 기능(채팅, 협업 편집, 라이브 위치) → Supabase Realtime 한도 확인
- 결제·구독(인앱 결제 포함) → 스토어 정책, 수수료, 서버 검증
- 오프라인 동기화
- 데스크톱 앱
- 무거운 연산, AI·LLM 호출 → 호출 비용이 사용자 수에 비례
- 외부 API 연동, 푸시 알림, 위치·카메라 등 민감 권한
- 개인정보·민감정보 저장 (스토어 심사의 개인정보 항목과 연결)

### 3-2. 플랫폼 더하기와 스택 바꾸기

저장소를 새로 만들지 않고 같은 저장소에서 바꿉니다.

**플랫폼 더하기** (웹으로 시작했는데 앱이 필요해짐, 또는 그 반대): 새 범위이므로 `/plan` 다음 회차로 합니다. 창구 ①에서 플랫폼을 묻고, ADR(추가할 플랫폼, `shared/`로 옮길 코드)을 결정 묶음에서 받은 뒤 목업 전에 셋팅합니다.
- 웹에 앱 더하기: `mobile/`에 Expo 앱을 더합니다. 웹 쪽 파일은 옮기지 않습니다.
- 앱에 웹 더하기: Expo 앱을 `mobile/`로 옮기고 루트에 웹을 둡니다.
- 절차는 `scaffold-expo/STACK.md`의 "웹 저장소에 앱 더하기", "앱 저장소에 웹 더하기".

**스택 바꾸기** (같은 플랫폼을 다른 스택으로, 예: Expo로 만든 웹을 Vite + React로): `/revise`의 "기술 결정 변경"으로 다룹니다. 새 ADR(대안, 옮기는 범위, 감수한 것)을 쓰고 결정 묶음으로 한 번 묻습니다.
- **기능은 그대로 옮깁니다.** 이전 작업에 기능 변경을 섞지 않습니다. 기존 e2e와 단위 테스트가 "예전과 똑같이 동작한다"의 기준이므로, 테스트는 선택자 정도만 고치고 기대값은 바꾸지 않습니다. 미뤄 둔 기능 의견은 이전이 dev에 머지된 뒤 다음 `/revise`로 합니다.
- 그대로 쓰는 것: 문서, `design/`, `supabase/`, `scripts/`, `e2e/`, 스크립트 이름, 플랫폼과 무관한 `src/lib`(로직·저장·API 클라이언트). 새로 쓰는 것: 화면과 컴포넌트, 라우팅, 공개값 접두사(`EXPO_PUBLIC_*` ↔ `VITE_*`), 단위 테스트 실행기(Jest ↔ Vitest).
- 브라우저 저장소 키(localStorage, IndexedDB 이름)는 바꾸지 않아 사용자 데이터가 이어지게 합니다. 바꿔야 하면 읽어 옮기는 코드와 테스트를 함께 둡니다.
- 웹으로 옮길 때의 파일 단위 절차는 `scaffold-web/STACK.md`의 "기존 Expo 저장소를 옮길 때"(cueday v6에서 검증)를 따릅니다.

- **웹 서버에 앱이나 데스크톱 더하기**는 아직 정해 둔 절차가 없습니다. ADR로 정합니다. 앱은 이미 있는 `/api/v1`을 쓰는 것을 먼저 검토합니다.

### 3-3. 웹 서버 구성 (웹만 만드는 제품)

저장소 루트에 `server/`와 `compose.yaml`이 있으면 이 구성입니다. **명령(스킬)이 Supabase, Cloudflare Pages, `.env.prod`를 말하면 아래로 바꿔 읽습니다.** 0.6.0 전에 만든 웹 제품(Supabase)은 `server/`가 없으므로 지금까지와 같습니다.

| 명령이 말하는 것 | 웹 서버 구성에서 |
|---|---|
| 로컬 Supabase, `supabase start`, `supabase db reset` | `npm run db:up`, `npm run db:migrate`, `npm run db:reset` (Docker PostgreSQL) |
| `supabase/migrations/` | `db/migrations/` (dbmate. `npx dbmate new <이름>`) |
| RLS 정책 | 서버가 막음. `server/services/`의 SQL에 `user_id` 조건을 넣고, 다른 사용자의 데이터에 접근하지 못하는지 e2e로 확인. pgTAP 대신 e2e |
| Supabase Auth | Better Auth(`server/auth.ts`). 이메일, Google 로그인이 이미 들어 있음 |
| Supabase 호출, `src/lib/` 데이터 계층 | `server/services/`(SQL) → `server/routes/api.ts`(`/api/v1`) → 브라우저 |
| Edge Function과 그 비밀값 | `server/routes/`의 코드. 비밀값은 `.env.dev`와 서버 |
| `src/lib/logger.ts`, `app_logs` | 오류를 던지면 서버가 로그와 Sentry에 남김 |
| 화면 `src/app/pages/`, 경로 `src/app/router.tsx` | **검색에 나와야 하는 화면은 `server/pages/` + `server/routes/pages.tsx`**, 로그인 후 화면만 `src/app/` (`/app/*`) |
| 공개값 `VITE_*` | 쓰지 않음. `server/config.ts`의 `publicConfig` |
| `.env.prod`, `npm run env:check -- prod` | 서버의 `/srv/apps/<서비스>/.env`, `scripts/release.sh check` |
| `scripts/release.sh web db`, Cloudflare Pages 배포 | main에 합쳐지면 `.github/workflows/deploy.yml`이 배포. `scripts/release.sh wait`로 결과 확인 |
| GitHub Secrets를 쓰지 않음 | `DEPLOY_KEY` 하나만 씀. 그 서비스의 배포만 할 수 있는 키이고 `npm run deploy:setup`이 넣음 |
| `/add-stage` | 지원하지 않음. 로컬에서 확인하고 main으로 |

- **화면 나누기.** `/plan` 11단계에서 화면마다 `공개`(검색에 나와야 함) / `로그인 후`를 `12` 화면 목록에 적습니다. 공개 화면의 글은 서버 HTML에 있어야 합니다. 공개 화면에서 눌러 쓰는 기능만 React로 넣습니다.
- **SEO.** 공개 화면마다 제목, 설명, 대표 주소를 채우고 sitemap(`PUBLIC_PATHS`)에 넣습니다. 내용에 맞는 구조화 데이터(JSON-LD)를 넣습니다.
- **통계.** 방문과 유입은 GA4(유럽은 동의한 뒤에만), 가입자·활성 사용자·재방문은 `/admin`. 제품의 핵심 행동 1~3개는 `track()`으로 남기고 `01`에 적습니다.
- **기본 테스트.** `e2e/base.spec.ts`는 뼈대의 기능(로그인, 관리자, 동의, SEO) 테스트입니다. 첫 화면의 문구를 바꿔 깨지면 선택자만 고치고 확인하는 내용은 줄이지 않습니다.

---

## 4. 저장소 구조 (제품 저장소)

```
<제품>/
├── README.md                프로젝트 README = 문서 홈 (문서 규격 2층)
├── CLAUDE.md                이 프로세스를 가리키는 프로젝트 규칙
├── .claude/settings.json    .env.* 읽기 차단 + /build 명령 허용 목록
├── .env.example             변수 이름만. 값은 .env.dev / .env.prod / (.env.stage)
├── docs/                    문서 규격 v3 (00~14)
├── design/
│   ├── direction.md         승인된 디자인 방향 (unslop 5줄)
│   ├── references.md        레퍼런스와 UI 패턴: 관련 서비스, 디자인 리소스, 가져올 패턴, Atlas 패턴 (§10-1, §10-2)
│   ├── references/          사람이 모은 레퍼런스 스크린샷 (선택)
│   ├── screens/             목업 기준 스크린샷 (QA 비교 기준)
│   └── figma/links.md       /to-figma 결과 링크
├── tasks.md                 /plan 이 만든 작업 목록 (/build 의 입력)
├── src/                     웹 (웹, 웹 + 앱). 루트에 vite.config.ts, index.html
│   ├── app/router.tsx       경로 (React Router)
│   ├── app/pages/           화면
│   ├── components/patterns/ Atlas에서 가져와 고친 컴포넌트 (출처 머리말 유지)
│   ├── styles/theme.css     디자인 토큰 (Tailwind @theme)
│   ├── lib/                 supabase, logger, 데이터 계층
│   └── mocks/               목업용 가짜 데이터
│   (앱만이면 src/ 는 Expo 앱: app/ 화면(Expo Router), constants/theme.ts 디자인 토큰, lib/, mocks/)
├── mobile/                  앱 (웹 + 앱일 때만). Expo 앱, 구조는 앱만일 때의 루트와 같음
├── shared/                  웹과 앱이 함께 쓰는 코드 (웹 + 앱일 때만, @shared/*)
├── THIRD_PARTY_NOTICES.md   가져온 코드의 라이선스 고지 (웹, Atlas를 복사하면 생김)
├── supabase/                migrations/, seed.sql, config.toml 또는 config.jsonc (Supabase CLI 3.x)
├── e2e/                     Playwright 테스트 (FR 수용 기준과 연결)
├── scripts/                 env-check, build:preflight, env:link, release 등
└── .github/workflows/       ci.yml, keepalive.yml
```

웹 서버 구성(§3-3)은 `src/`, `supabase/`, `keepalive.yml` 대신 아래와 같습니다. 나머지는 같습니다.

```
├── server/                  Fastify. pages/(공개 화면), routes/(주소), services/(SQL), auth.ts, config.ts
├── src/                     브라우저. main.tsx, app/(로그인 후 화면 /app/*), components/, lib/
├── shared/                  서버와 브라우저가 함께 쓰는 타입과 값. site.ts(서비스 이름, 문의처)
├── db/migrations/           DB 구조 변경 (dbmate)
├── compose.yaml, Dockerfile 개발용 DB, 배포 이미지
└── .github/workflows/       ci.yml, deploy.yml(main → VPS)
```

---

## 5. 문서 규칙

- 문서 규격은 이 저장소의 `standard/DOC-STANDARD.md`(v3)를 따릅니다.
- 문서마다 맨 위에 상태 줄을 둡니다: `> **상태 :** 초안 | 승인 · **갱신 :** YYYY-MM-DD`. `/plan`이 쓰면 초안, 사람이 `/build`를 실행하면 계획 문서들이 승인으로 바뀝니다.
- 기능 요구사항 ID는 `FR-도메인-번호`. 브랜치, 커밋, 테스트, CHANGELOG가 모두 이 ID로 연결됩니다.
- 결정하면 `02`의 ADR, 막히면 `07`, QA 결과는 `13`, 릴리스는 `14`에 그때그때 남깁니다.

---

## 6. 작업 단위와 브랜치

| 항목 | 규칙 |
|---|---|
| 작업 단위 | 기능 1개 또는 여러 개. 한 번에 맡긴 기능 묶음 = 브랜치 1개 = PR 1개 |
| 브랜치 | `feat/<짧은-요약>` (dev에서 분기) |
| 커밋 | 기능(FR)마다 따로. 메시지 앞에 FR ID: `FR-AUTH-001: 이메일 로그인` |
| 계획과 코드 | `/plan`과 `/build`는 같은 `feat/*` 브랜치에서 이어서 진행. PR 하나에 계획과 코드가 함께 담김 |
| dev 합치기 | QA 통과 후 PR → 자동 머지 관문(§7-1) 통과 → `/build`·`/revise`가 squash merge. 사람 리뷰를 기다리지 않음 |
| main 합치기 | `/release`가 dev → main 릴리스 PR → 사람 최종 확인 → merge commit + 태그 |
| 보호 | dev, main 모두 CI 통과 필수. 리뷰어 지정은 필수 아님(1인). GitHub 무료 계정의 비공개 저장소는 보호 규칙을 쓸 수 없다. 그때는 대체 규칙을 따른다: 명령은 dev·main에 직접 push하지 않고(릴리스 기록 커밋 제외), PR을 합치기 전에 그 PR의 CI 통과를 확인한다(자동 머지 관문) |
| stage | 기본 없음. `/add-stage`로 추가하면 dev → stage → main |

---

## 7. QA

`/build`는 `feat/*`에서 아래를 모두 통과해야 PR을 올립니다. CI가 1~2를 한 번 더 돌립니다.

1. 타입 검사, 린트, 단위 테스트(웹 Vitest, 앱 Jest. 웹 + 앱은 루트 명령이 둘 다 돌림)
2. Playwright: 웹 빌드에서 FR 수용 기준마다 테스트 1개 이상. 테스트 이름은 `tasks.md`에 미리 정한 이름(FR ID 포함)
3. 화면 비교: 주요 화면을 데스크톱(1440)과 모바일(390) 웹으로 찍어 `design/screens/` 목업과 자동 비교(`npm run e2e:screens`, 화면마다 차이 비율). 기준(기본 2%)을 넘는 화면만 나란히 보고 판정. 앱이 있으면 iOS 시뮬레이터(`npm run ios` 후 `xcrun simctl io booted screenshot`)로 앱 화면도(웹 + 앱이면 Playwright는 웹, 앱 화면은 시뮬레이터가 기준). Android는 시간이 되면 같은 방식
4. 탐색 QA: 브라우저로 Use Case와 `01`의 여정 리허설 표(빈 상태, 오류, 경계)를 사람처럼 따라감. 테스트에 없는 문제를 찾으면 고치고 테스트를 더함
5. 실제 백엔드 점검: `tasks.md` §0에 승인된 것만, 예산 안에서. 결과와 비용은 `06`에
6. 관점별 리뷰(서브에이전트 병렬): 보안·비용(비밀값 노출, 무료 한도를 넘길 패턴, 남용), 계획 일치(FR, ADR, 상태 전이표), UI·접근성(디자인 방향, 390px, `design/references.md` UI 패턴 표의 접근성 항목, Atlas 출처 표기), 테스트 커버리지. 지적을 막는 문제 / 고칠 것 / 참고로 나눠 받고, 막는 문제와 고칠 것은 고침

실패하면 고치고 처음부터 다시 돌립니다. PR CI 실패도 횟수에 들어갑니다. 3회 안에 통과하지 못하면 `07-트러블슈팅.md`에 남기고 머지하지 않은 채 끝냅니다. 결과는 `13-QA.md`에 기록합니다.

### 7-1. 자동 머지 관문

PR을 올린 뒤 아래가 모두 맞으면 `/build`(`/revise`)가 dev에 squash merge합니다.

1. §7 QA 통과, 관점별 리뷰의 막는 문제 0
2. `필수` FR이 모두 `완료`(보류 없음)
3. migration은 새 파일만: `git diff --diff-filter=MDR --name-only origin/dev -- supabase/migrations/ db/migrations/`가 비어 있음
4. 민감 파일을 바꾸지 않음: `.github/workflows/`, `.claude/settings.json`, `.githooks/`, `scripts/check-public-env.mjs`, `scripts/release.sh`, `scripts/deploy-setup.sh`, `Dockerfile`. 바꿔야 하면 `tasks.md` §0에 적혀 있어야 함
5. PR CI 통과: `gh pr checks <번호> --watch --fail-fast`를 한 번 실행해 끝날 때까지 기다림(짧은 주기로 반복 조회하지 않음)

통과하면 `gh pr merge <번호> --squash`로 합치고 원격 `feat/*` 브랜치를 지웁니다. 하나라도 어긋나면 머지하지 않고 어긋난 항목을 PR 코멘트로 남깁니다. GitHub 자동 머지(`--auto`)는 쓰지 않습니다. 보호 규칙이 있어야 CI를 기다리는데, 무료 계정의 비공개 저장소는 보호 규칙을 쓸 수 없습니다.

---

## 8. 환경변수와 비밀값

- 웹 서버 구성(§3-3)은 운영 값을 서버에만 두고 `.env.prod`를 만들지 않습니다. 아래 중 `.env.prod`, EAS, Supabase에 대한 것은 해당하지 않습니다.
- 값은 로컬 `.env.dev`, `.env.prod`(필요하면 `.env.stage`)에만 둡니다. 모두 `.gitignore`. 커밋하는 것은 이름만 적은 `.env.example`.
- 비밀번호 관리자(1Password, Bitwarden 등)에 `.env.prod`를 백업해 둡니다. 사람이 합니다.
- **Claude는 `.env.*` 파일을 열지 않습니다.** 프로젝트 `.claude/settings.json`이 읽기를 막고, 값은 스크립트가 직접 읽습니다. 설정 여부는 `npm run env:check -- <dev|prod|stage>`로 이름과 설정 여부만 확인합니다.
- 이름 규칙: 번들에 들어가는 공개값은 웹 `VITE_*`, 앱 `EXPO_PUBLIC_*`. 웹 + 앱이면 값은 `VITE_*`에 한 번만 넣고, `EXPO_PUBLIC_*`는 `.env.*` 안에서 `${VITE_...}`를 가리키는 별칭 줄로 둡니다(`scaffold-expo/STACK.md`). 서버·배포 전용 비밀값은 그 밖의 이름. 커밋 전 검사(`scripts/check-public-env.mjs`)가 비밀값으로 보이는 이름이 공개값 접두사로 시작하거나 코드에 하드코딩되면 막습니다.
- Edge Function 비밀값은 `supabase/functions/.env`에 둡니다(이름은 `supabase/functions/.env.example`). 같은 규칙으로 열지 않습니다.
- git worktree에는 gitignore된 `.env.*`가 따라오지 않습니다. `npm run env:link`가 원본 checkout의 파일을 심볼릭 링크로 연결합니다(내용은 읽지 않음). `/plan`이 브랜치를 만들 때와 `/build` 시작 점검에서 실행합니다.
- EAS 클라우드 빌드는 로컬 셸 변수와 gitignore된 `.env.*`를 받지 않습니다. 그래서 `scripts/release.sh`가 앱 빌드 직전에 `EXPO_PUBLIC_*` 공개값만 EAS 환경변수(plaintext, prod는 `production`, stage는 `preview`)로 올립니다. 비밀값은 EAS에 올리지 않습니다(`eas env:push`로 파일째 올리지 않음).
- GitHub Secrets는 쓰지 않습니다. keepalive에 필요한 운영 Supabase URL과 anon key는 원래 앱에 공개되는 값이라 저장소 Variables에 둡니다.
- 협업자가 생기거나 무인 배포가 필요해지면 `.env.prod`를 GitHub Environment로 옮깁니다.

---

## 9. 버전과 릴리스

- SemVer. 1.0.0 정식 출시 전에는 `0.x`. 기능 추가는 minor, 수정은 patch.
- 빌드 번호는 (Expo의 경우) EAS 원격 버전(`appVersionSource: remote`, `autoIncrement`)이 올립니다.
- `CHANGELOG.md`와 `14-릴리스.md`는 dev에 합쳐진 PR 제목과 FR ID로 `/release`가 씁니다.
- 태그 `vX.Y.Z`를 main에 붙입니다. 롤백은 이전 태그로 웹을 다시 배포하고, DB는 되돌리는 migration을 새로 추가합니다(운영 DB를 직접 고치지 않음). 웹 서버 구성은 서버에 남은 이전 버전으로 되돌립니다(제품의 `docs/14-릴리스.md` §3).
- `/release`는 이 Mac의 main 브랜치에서만 실행합니다.

---

## 10. 디자인

- 목업은 화면 컴포넌트(웹은 `src/app/pages/`, 웹 서버 구성의 공개 화면은 `server/pages/`, 앱은 Expo Router 화면) + 가짜 데이터(`src/mocks/`, 웹 + 앱이면 `shared/`)로 만듭니다. `/build`는 가짜 데이터를 실제 데이터 연결로 바꿉니다.
- 새 서비스를 만들 때(첫 회차) 디자인 방향을 정하기 전에 레퍼런스를 모읍니다(§10-1). 방향과 목업은 레퍼런스에서 가져올 패턴을 근거로 만듭니다.
- 모든 UI 작업에 `unslop`을 적용합니다. 첫 회차에 사람이 방향을 승인하면 `design/direction.md`에 고정하고, 그다음부터는 묻지 않고 그 방향으로 적용합니다. 사람이 디자인을 다시 하자고 하면(예: "투박하다", "다른 앱들을 참고해 다시") 레퍼런스부터 다시 모으고 새 방향을 승인받습니다.
- Figma는 선택입니다. `/to-figma`가 `figma:figma-generate-design`으로 옮기고 링크를 `design/figma/links.md`와 `12-UI-설계.md`에 남깁니다.
- UI 요소(입력, 목록, 확인, 빈 상태 등)는 매번 새로 지어내지 않고 UI Pattern Atlas의 패턴에서 고릅니다(§10-2).
- unslop은 CC BY 4.0입니다. 출처: Damir Sokolovsky, https://github.com/heydamir/unslop

### 10-1. 레퍼런스

`/plan`이 모으고 `design/references.md`에 남깁니다.

**언제 모으는가**

- 새 서비스를 만들 때(첫 회차).
- 사람이 디자인을 다시 하자고 할 때(§10).
- 화면을 새로 더할 때는 모으지 않습니다. 기존 레퍼런스와 디자인 방향으로 만듭니다. 단, 기존 기능이나 레퍼런스에 없는 **새로운 패턴**이 필요한 화면이면 그 패턴에 한해 찾아 `design/references.md`에 덧붙입니다.

**무엇을 보는가** (첫 회차와 디자인을 다시 할 때)

1. **관련 서비스 6~10개.** 같은 문제를 푸는 실제 서비스. 브리프 `3-1. 경쟁·대체 제품`에서 고르고, 부족하면 더 찾습니다. 화면을 보고 패턴만 메모합니다. 화면이나 자산은 가져오지 않습니다.
2. **디자인 리소스 6~10개.** 아래 사이트에서 같은 분야의 UI 키트와 템플릿.

| 사이트 | 보는 것 | 쓸 수 있는 것 |
|---|---|---|
| [UI Store](https://www.uistore.design/categories/apps/) | 무료 UI 키트 모음 (Figma, Sketch, XD) | 사이트에 라이선스 표시가 없음. 키트 원본 페이지에서 공개 라이선스를 확인한 것만 |
| [Figma Community](https://www.figma.com/community) | 무료 UI 키트, 템플릿 | 파일 페이지의 "Licensed under"가 CC BY 4.0 또는 CC0인 것만. "Community Free Resource License"는 수정·2차 저작을 막으므로 제외 |

규칙:

- **무료이고 저작권에서 자유로운 리소스만 씁니다.** 무료로 받을 수 있고, 상업적 사용과 수정을 허용하는 공개 라이선스(CC0, CC BY, MIT 등)가 명시된 것만 레퍼런스로 삼습니다. 유료, 회원 전용, 라이선스 표시 없음, 독자 라이선스(재배포·수정 금지 등)는 제외합니다. CC BY는 출처 표기가 조건이므로 `design/references.md`에 작성자와 링크를 남깁니다.
- **패턴을 가져오고, 화면을 베끼지 않습니다.** 정보 배치, 흐름, 상호작용, 밀도처럼 구조를 가져옵니다. 관련 서비스의 로고, 일러스트, 아이콘, 고유한 화면 구성은 옮기지 않습니다.
- **사이트는 브라우저로 엽니다.** 위 사이트는 자동 수집(WebFetch)을 막거나 JS로만 그려집니다. 브라우저 도구(데스크톱 앱의 앱 안 브라우저 `mcp__Claude_Browser__*`, 또는 Claude in Chrome)로 엽니다. 봇 확인(CAPTCHA)은 넘기지 않고, 로그인이 필요한 곳은 쓰지 않습니다.
- 사람이 직접 고른 레퍼런스(링크, 스크린샷)가 있으면 그것을 먼저 씁니다. 스크린샷은 `design/references/`에 둡니다.

### 10-2. UI 패턴 사전 (UI Pattern Atlas)

[UI Pattern Atlas](https://ui-pattern-atlas.pages.dev)(ydj515, MIT)는 UI 패턴 594개를 한국어로 정리한 사전입니다. 패턴마다 언제 쓰나 / 쓰지 말아야 하나, 대안, 접근성 항목이 있고, 상당수는 React 컴포넌트 코드가 있습니다.

- **모든 제품이 씁니다.** `/plan`이 화면을 만들 때마다(회차 상관없이) 화면 요소마다 패턴을 고르고 `design/references.md` `5. UI 패턴` 표와 `12` 화면 목록의 `패턴` 열에 남깁니다. `/build`가 목업에 없던 요소를 더할 때도 같습니다.
- **접근성 항목은 QA 점검표입니다.** `/build`의 UI·접근성 리뷰가 표의 항목을 화면마다 확인합니다.
- **코드는 웹만 가져옵니다.** Atlas 컴포넌트는 React DOM용이라 Expo(React Native)에서는 돌지 않습니다. 앱은 동작과 접근성 항목을 보고 직접 구현합니다. 웹은 `tools/atlas.mjs copy <slug> src/components/patterns`로 가져와 `design/direction.md` 토큰과 unslop으로 모양을 고칩니다. 동작과 접근성(포커스, 키보드, ARIA)은 바꾸지 않습니다.
- **출처 표기.** `copy`가 파일마다 출처 머리말(패턴 링크, 저작권, 원본 커밋)을 붙이고 제품 저장소의 `THIRD_PARTY_NOTICES.md`에 MIT 라이선스 전문을 한 번 남깁니다. 둘 다 지우지 않습니다.
- **모양은 Atlas에서 가져오지 않습니다.** `design-style` 분류(글래스모피즘, 뉴모피즘 등)는 쓰지 않습니다. 모양은 레퍼런스(§10-1)와 `design/direction.md`가 정합니다. `dark-patterns` 분류는 피할 것을 확인하는 데만 씁니다.
- **고정 커밋으로 로컬에서 읽습니다.** `tools/atlas.mjs`가 저장소를 `~/.product-factory/ui-pattern-atlas`에 `tools/atlas.lock`의 커밋으로 받아 두고 `search`, `list`, `show`, `copy`를 합니다. 사이트를 브라우저로 열 필요가 없습니다. Atlas를 새 커밋으로 올릴 때는 플러그인에서 `atlas.lock`을 바꾸고 릴리스합니다.
