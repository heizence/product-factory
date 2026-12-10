# {이모지} {제품 이름}

> **상태 :** 초안 · **갱신 :** {YYYY-MM-DD}

> **작성 가이드** 이 파일은 제품의 첫 화면이자 문서 홈입니다. **간략한 설명과 실행법만** 다룹니다. "무엇인지 → 어떻게 실행하는지 → 더 읽을 문서" 순서로 씁니다. 결과 수치, 아키텍처 그림, 설계 이유는 `docs/`의 각 문서에 쓰고 여기에는 옮기지 않습니다.

**{한 줄 소개: 누가, 어떤 문제를, 어떻게 푸는 제품인지}**

**요약** — {3~5줄. 무엇을 하는 제품인지, 어떤 문제를 어떤 방식으로 풀었는지, 주요 기술.}

---

## About this project

{제품을 2~4문장으로 소개합니다.}

- **개발 기간 :** {YYYY.MM ~ YYYY.MM}
- **상태 :** {진행 중 / 운영 중 / 완료}
- **버전 :** {0.1.0} ([CHANGELOG](./CHANGELOG.md))
- **서비스 주소 :** {웹 URL, 스토어 링크. 없으면 행 삭제}

### 주요 기능

> **작성 가이드** 사용자가 할 수 있는 일을 기준으로 3~6개. `01-기획-및-요구사항.md`의 `필수` FR에서 고릅니다.

* **{기능 1}**: {설명}
* **{기능 2}**: {설명}

## Built With

* Vite + React + TypeScript + Tailwind CSS — 웹 (웹이 있을 때)
* Expo (React Native) + Expo Router + TypeScript — iOS · Android (앱이 있을 때. 웹과 함께면 `mobile/`)
* Supabase — Postgres, Auth, Storage
* Cloudflare Pages — 웹 호스팅
* EAS — 스토어 빌드·제출 (앱이 있을 때)
* {추가 기술}

## Getting started

자세한 설정은 [환경설정](./docs/08-환경설정.md)을 참고하세요.

### Prerequisites

* **Node.js:** 22
* **Docker Desktop:** 27.x 이상 (로컬 Supabase)
* **Supabase CLI:** 2.x
* **Xcode / Android Studio:** 시뮬레이터 빌드

### Installation

1. **의존성 설치**

```bash
npm install
```

2. **환경 변수 설정**

```bash
cp .env.example .env.dev
```

로컬 Supabase 값은 다음 단계의 `supabase start` 출력에서 복사합니다.

3. **로컬 DB 실행**

```bash
supabase start && supabase db reset
```

4. **앱 실행**

```bash
npm run web      # 또는 npm run ios / npm run android
```

## 개발 프로세스

이 저장소는 [Product Factory](https://github.com/heizence/product-factory) 프로세스로 만듭니다. Claude Code에서 `/plan` → `/build` → `/revise` → `/release` 순서로 진행합니다.

## 📚 문서

> **작성 가이드** 실제로 만든 문서만 남깁니다.

| 문서 | 내용 |
|---|---|
| [아이디어 브리프](./docs/00-아이디어-브리프.md) | 문제와 대상 사용자, 시장 조사, MVP 범위, 성공 기준 |
| [기획 및 요구사항](./docs/01-기획-및-요구사항.md) | 목표·비목표, 기능 요구사항(FR)과 수용 기준, 비기능 요구사항(NFR), Use Case |
| [아키텍처 설계](./docs/02-아키텍처-설계.md) | 전체 구조, 컴포넌트 역할, 주요 설계 결정(ADR) |
| [데이터베이스 설계](./docs/03-데이터베이스-설계.md) | ERD, 테이블 정의, RLS 정책, 인덱스 |
| [API 명세](./docs/04-API-명세.md) | 공통 규칙, 엔드포인트 요약, 핵심 API |
| [핵심 기능: {이름}](./docs/05-핵심기능-{이름}.md) | {핵심 기능이 어떻게 동작하는지} |
| [성능 테스트](./docs/06-성능-테스트.md) | 측정 환경과 기록 |
| [트러블슈팅](./docs/07-트러블슈팅.md) | 마주친 문제와 원인 분석, 해결 과정 |
| [환경설정](./docs/08-환경설정.md) | 도구, 설치·설정 절차, 환경변수 |
| [운영 가이드](./docs/09-운영-가이드.md) | 배포 후 운영 명령어와 점검 절차 |
| [회고](./docs/10-회고.md) | 목표 대비 결과, 잘된 점, 아쉬운 점, 배운 점 |
| [참고자료](./docs/11-참고자료.md) | 참고한 공식 문서와 자료 |
| [UI 설계](./docs/12-UI-설계.md) | 디자인 방향, 화면 목록, 화면 흐름, Figma 링크 |
| [QA](./docs/13-QA.md) | 테스트 계획, 수용 기준 추적, 실행 기록 |
| [릴리스](./docs/14-릴리스.md) | 버전 규칙, 릴리스 기록, 롤백 절차 |
