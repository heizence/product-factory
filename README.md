# 🏭 Product Factory

**아이디어부터 스토어 심사 제출까지, 초기 제품을 적은 비용으로 만드는 Claude Code 개발 프로세스**

**요약** — 사용자 1천~1만 명 규모의 초기 제품을 반복해서 만들기 위한 템플릿입니다. 사람은 아이디어, 기획 질문에 대한 답, 승인, 결제만 하고, 기획·목업·개발·QA·리뷰·dev 머지·릴리스는 Claude Code 명령이 진행합니다. `/build`는 시작하면 끝날 때까지 묻지 않습니다. `/plan`이 처음에 지금 만드는 플랫폼(웹, 앱, 데스크톱)을 묻고 그에 맞게 저장소를 셋팅합니다. 웹만 만들면 Fastify + React + PostgreSQL을 VPS 한 대에 배포합니다. 앱은 Expo(iOS·Android), 웹과 앱이면 웹(Vite)은 루트·앱은 `mobile/`에 두고 백엔드와 호스팅은 Supabase + Cloudflare Pages 무료 플랜입니다. UI 요소는 [UI Pattern Atlas](https://ui-pattern-atlas.pages.dev)의 패턴에서 고릅니다. 이 저장소는 Claude Code 플러그인이면서 새 제품 저장소의 뼈대입니다.

---

## 흐름

```
/plan    시장 조사 → ① 기획 인터뷰(아이디어, 플랫폼, 기획) → 브리프 → 저장소 셋팅
         → 기능(FR)·여정 리허설·기술 검토·스파이크·레퍼런스
         ② 결정 묶음(브리프 요약, ADR, 디자인 방향, 가정) → 목업·클릭 리허설·계획 리뷰·작업 분해
         ③ 빌드 준비(키, 사전 승인 표)          ← 사람에게 묻는 것은 이 세 번뿐
(사람) /build 실행이 곧 계획과 사전 승인
/build   개발 → QA·탐색 QA·관점별 리뷰 → 자동 수정(최대 3회) → PR → CI → dev 자동 머지
(사람) dev를 써 보고 의견 → /revise (몇 번이든, 같은 방식으로 자동 머지)
/release 릴리스 PR → (사람) 최종 확인 → 태그 → 웹·DB·EAS 심사 제출
```

자세한 규칙은 [PROCESS.md](./PROCESS.md), 문서 규격은 [standard/DOC-STANDARD.md](./standard/DOC-STANDARD.md)를 보세요.

## 설치

```bash
claude plugin marketplace add heizence/product-factory
claude plugin install product-factory@heizence
```

디자인 기본값인 unslop도 함께 설치합니다.

```bash
claude plugin marketplace add heydamir/unslop
claude plugin install unslop@heydamir
```

업데이트:

```bash
claude plugin marketplace update heizence && claude plugin update product-factory@heizence
```

`claude plugin update`는 `.claude-plugin/plugin.json`의 `version`을 보고 새 버전인지 판단합니다. 이 저장소를 고칠 때는 버전을 올려야(수정은 patch, 명령·규칙 추가는 minor) 설치한 쪽에서 업데이트를 받습니다. 바뀐 내용은 [CHANGELOG.md](./CHANGELOG.md)에 남깁니다. 업데이트한 플러그인은 Claude Code를 새로 열 때부터 적용됩니다.

## 명령

| 명령 | 하는 일 | 사람이 하는 것 |
|---|---|---|
| `/new-project <이름>` | 플랫폼에 맞는 저장소 셋팅(웹 / 앱 / 웹 + 앱), 문서 v3, Supabase, CI, 브랜치 보호. 보통은 `/plan` 첫 회차가 실행 | 플랫폼, 식별자 확인 |
| `/plan` | 시장 조사, 아이디어 구체화, 플랫폼 결정과 저장소 셋팅(첫 회차), 기능 정의, 기술 결정, 레퍼런스 수집, UI 패턴 고르기(Atlas), 목업, unslop, tasks.md | 아이디어와 플랫폼 답, 기술 결정, 디자인 방향 승인(첫 회차, 다시 할 때), 계획 검토 |
| `/build` | 개발, 로컬 QA(웹·iOS 시뮬레이터), PR | 실행 = 계획 승인 |
| `/revise` | dev를 써 본 의견을 필요한 단계부터 다시 반영하고 자동 머지. 화면이 바뀌면 코드 전에 목업 전/후 비교로 확인받음 | 의견 |
| `/release` | 버전, CHANGELOG, 릴리스 PR, 배포, 심사 제출 | 최종 확인, `.env.prod` 값 |
| `/to-figma` | 목업을 Figma로 옮기고 링크 기록 | Figma 인증(`/mcp`) |
| `/add-stage` | stage 환경 추가 | Supabase 프로젝트, `.env.stage` |
| `/add-desktop` | Tauri 데스크톱 모듈 | 기술 결정, 서명 인증서 |

## 저장소 구성

| 경로 | 내용 |
|---|---|
| `.claude-plugin/` | 플러그인·마켓플레이스 정의 |
| `skills/` | 명령 8개 |
| `PROCESS.md` | 모든 명령이 따르는 공통 규칙의 원본 |
| `standard/DOC-STANDARD.md` | 문서 규격 v3 ([doc-templates v2](https://github.com/heizence/doc-templates) 확장) |
| `scaffold/` | 새 제품 저장소 뼈대의 공통 부분 (문서 00~14, 디자인 폴더, Supabase, CI, 스크립트) |
| `scaffold-web/` | 웹(Vite + React + Tailwind) 부분. 루트에 덧씌움 |
| `scaffold-web-vps/` | 웹만 만드는 제품의 서버, DB, 로그인, 통계, 배포 (PROCESS.md §3-3) |
| `tools/new-web.mjs` | 웹만 만드는 제품의 저장소 파일을 만듦 |
| `scaffold-expo/` | 앱(Expo) 부분. 앱만이면 루트, 웹 + 앱이면 `mobile/` |
| `tools/atlas.mjs` | UI Pattern Atlas 패턴 검색·보기·복사. 고정 커밋은 `tools/atlas.lock` |

## 비용

| 항목 | 무료 한도 | 넘을 때 |
|---|---|---|
| VPS (웹만 만드는 제품) | 월 정액. 여러 제품이 함께 씀 | 사양 올리기 또는 그 제품만 다른 서버로 |
| Supabase | 활성 프로젝트 2개, DB 500MB, MAU 5만 | 명령이 멈추고 알림, 유료 전환은 사람 |
| Cloudflare Pages | 정적 요청 무제한, 월 500회 빌드 | - |
| EAS | 월 30회 빌드(iOS 15회) | 심사 제출 때만 사용 |
| GitHub Actions | 비공개 저장소 월 2,000분 | Linux 러너만 사용 |

## 크레딧

- 디자인 단계는 [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0)을 사용합니다. unslop은 이 저장소에 포함되지 않고 별도로 설치합니다.
- 문서 규격은 [heizence/doc-templates](https://github.com/heizence/doc-templates) v2를 확장했습니다.
- UI 패턴은 [UI Pattern Atlas](https://github.com/ydj515/ui-pattern-atlas) by ydj515 (MIT)를 사전으로 씁니다. 이 저장소에 포함되지 않고 `tools/atlas.mjs`가 고정 커밋으로 받아 읽습니다. 웹에 복사한 코드는 출처 머리말과 `THIRD_PARTY_NOTICES.md`로 표기합니다.

## 라이선스

MIT
