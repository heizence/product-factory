# /revise 디자인 미리보기 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 화면이 바뀌는 `/revise`는 코드 전에 바뀔 내용과 화면별 전/후 비교를 보여 주고, 확인받은 뒤 같은 실행에서 끝까지 간다.

**Architecture:** 플러그인 `tools/design-review.mjs`가 git의 기준 커밋과 작업 폴더의 `design/screens/*.png`를 비교해 정적 HTML 한 장을 만든다. `/revise` 스킬이 목업 수정 뒤 이 도구를 실행하고 사람에게 확인을 받는다. 문서(PROCESS.md, CHANGELOG)를 맞춘다.

**Tech Stack:** Node 20+ 표준 라이브러리만(의존성 없음), git, `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-12-revise-design-review-design.md`

## Global Constraints

- 도구는 의존성 없이 플러그인 폴더에서 실행된다(`node <플러그인>/tools/design-review.mjs`, 제품 저장소 루트가 현재 폴더).
- 출력은 `test-results/design-review/`(뼈대 `.gitignore`에 이미 있음). 커밋하지 않는다.
- 기준 스크린샷 파일 이름: `design/screens/SCR-NNN.web.png`(1440), `.mobile.png`(390), `.ios.png`.
- `/plan`은 바꾸지 않는다. 확인 뒤 `/revise`가 이어서 빌드한다.
- 버전 0.5.0.

## Review Focus

- 기준 브랜치 `dev`가 없거나 merge-base를 못 찾음 → HEAD를 기준으로 쓰고 그렇다고 출력.
- `design/screens/`가 없거나 바뀐 화면이 0개 → 페이지는 만들되 "바뀐 화면 없음", 종료 코드 0.
- 새 화면(전 없음)과 지운 화면(후 없음) → 빈 칸 대신 "새 화면", "지운 화면" 표시.
- 파일 이름에 SCR 규칙이 아닌 PNG → 무시하지 않고 "기타"로 묶음.
- 커밋되지 않은 새 PNG(untracked) → 후로 잡힘.

---

### Task 1: 비교 도구

**Files:**
- Create: `tools/design-review.mjs`
- Test: `tools/design-review.test.mjs`

**Interfaces:**
- Produces: CLI `node tools/design-review.mjs [--base <ref>] [--out <dir>]`. 표준 출력 마지막 줄: `design-review: <바뀐 수> changed, <새 수> new, <지운 수> removed, <같음 수> unchanged → <out>/index.html`. 기준 결정 줄: `base: <ref> (<short sha>)`.

- [ ] **Step 1: 실패하는 테스트.** 임시 git 저장소(`main`, `dev` 브랜치)에 `design/screens/SCR-001.web.png`, `SCR-002.web.png`, `SCR-003.mobile.png`, `logo.png`를 dev에 커밋하고, 작업 폴더에서 SCR-001 내용 변경, SCR-002 삭제, `SCR-004.ios.png` 새로 추가(untracked). 도구 실행 후:
  - 마지막 줄이 `1 changed, 1 new, 1 removed, 2 unchanged`
  - `index.html`에 `SCR-001`, `새 화면`, `지운 화면`이 있고 `SCR-003`은 바뀐 목록에 없음
  - `before/SCR-001.web.png`, `after/SCR-001.web.png`, `after/SCR-004.ios.png` 존재
  - 두 번째 테스트: `dev` 브랜치가 없는 저장소 → `base: HEAD` 줄, 정상 종료
  - 세 번째 테스트: `design/screens/` 없음 → `0 changed`와 `바뀐 화면이 없습니다`가 든 페이지
- [ ] **Step 2:** `node --test tools/design-review.test.mjs` → FAIL(파일 없음)
- [ ] **Step 3: 구현.** 기준: `--base` 없으면 `git merge-base HEAD dev`, 실패하면 `origin/dev`, 그것도 없으면 `HEAD`. 전 목록은 `git ls-tree --name-only <base> design/screens/`, 내용은 `git show <base>:<path>`(Buffer). 후 목록은 작업 폴더 `readdirSync`. 바이트 비교. 이미지는 `before/`, `after/`에 복사. HTML은 화면(SCR ID)별 묶음, 행마다 형태(web 1440 / mobile 390 / ios)와 전·후 `<img>`, 바뀐 것 → 새 → 지운 순, 같은 것은 개수만. 외부 리소스 없음.
- [ ] **Step 4:** `node --test tools/design-review.test.mjs` → PASS
- [ ] **Step 5:** 커밋 `tools: design-review — 목업 전/후 비교 페이지`

### Task 2: `/revise`와 문서

**Files:**
- Modify: `skills/revise/SKILL.md` (표의 "화면 모양만 수정" 줄, `## 진행`에 "디자인 확인" 단계)
- Modify: `PROCESS.md` §2 흐름 블록의 `/revise` 줄, §2-2 첫 문장과 표의 `/revise` 줄
- Modify: `CHANGELOG.md` (0.5.0), `.claude-plugin/plugin.json` (0.5.0), `README.md`(`/revise` 설명이 있으면)

- [ ] **Step 1:** `/revise` 디자인 확인 단계: 대상(화면 모양, 화면 추가·삭제, 디자인 방향) → 목업 수정과 클릭 리허설(`/plan` 14·15단계 방식) → `npm run mockup:screens`(앱 화면은 iOS 스크린샷) → `node <도구> ` → 보여 줄 것(바뀔 내용 요약, 비교 페이지, `npm run web` 주소) → 확인이면 `plan: 목업 — <요약>` 커밋 후 끝까지, 의견이면 고쳐 다시 보여 줌. 계획 변경과 겹치면 같은 한 번에 합침. 페이지 열기: 브라우저 도구가 있으면 `npx serve test-results/design-review -l 8090`으로 띄워 연다.
- [ ] **Step 2:** PROCESS.md, CHANGELOG, plugin.json, README 맞춤
- [ ] **Step 3:** `claude plugin validate .` → `✔ Validation passed`; `grep -n "화면 모양만 수정" skills/revise/SKILL.md`가 새 문구
- [ ] **Step 4:** 커밋 `revise: 코드 전에 디자인 전/후 비교로 확인`, 푸시, PR(base main)
