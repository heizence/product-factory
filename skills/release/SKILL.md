---
name: release
description: dev를 main으로 릴리스한다. 버전 결정, CHANGELOG 작성, 릴리스 PR, 사람의 최종 확인, 태그, 웹 배포(웹만이면 main 머지로 VPS 자동 배포, 그 밖은 Cloudflare Pages), 운영 DB migration, EAS 빌드와 스토어 심사 제출까지. 이 Mac에서만 실행한다. "/release", "/release web", "/release ios android"로 쓴다.
disable-model-invocation: true
---

# /release — 릴리스

먼저 이 스킬 폴더 기준 `../../PROCESS.md` §8, §9를 읽는다. 되돌리기 어렵고 외부에 공개되는 작업이므로 **사람의 최종 확인 없이 배포를 시작하지 않는다.**

## 웹 서버 구성이면 (`server/`와 `compose.yaml`이 있음)

절차는 아래와 같고 다음만 다르다. **main에 합치는 순간 운영에 배포된다.**

- 사전 확인 2번 대신 `scripts/release.sh check`. 처음이면 `npm run deploy:setup`이 먼저다. 이 명령은 서버에 DB와 주소를 만들고 GitHub에 배포 키를 넣으므로 무엇을 하는지 보여 주고 확인받는다. DNS 레코드와 키 값은 사람이 넣는다(`docs/08-환경설정.md` §4). 5번은 해당 없음.
- 최종 확인(4단계)에서 migration마다 **이전 코드도 그대로 돌아가는지** 적는다. 배포가 실패하면 코드만 되돌아가고 DB는 그대로 남는다. 열이나 표를 지우거나 이름을 바꾸는 migration이 그 열을 쓰는 코드와 같은 릴리스에 있으면 나누자고 알린다.
- 5단계는 합치기와 main pull까지만 하고, 6단계 대신 `scripts/release.sh wait`. 성공하면 태그를 붙인다. 실패하면 사이트는 이전 버전으로 돌아가 있으므로 그 상태와 원인을 알리고 태그를 붙이지 않는다.
- 배포 뒤 브라우저로 첫 화면과 핵심 Use Case 하나를 확인한다.

## 인자

대상 플랫폼: `web`, `ios`, `android`, `desktop` 중 여럿. 없으면 `web ios android`. EAS 무료 한도(월 30회, iOS 15회)를 쓰므로 앱은 심사 제출할 때만 포함한다.

## 사전 확인 (하나라도 실패하면 멈춤)

1. 작업 트리가 깨끗하고, dev가 원격과 같다.
2. `npm run env:check -- prod` 통과. 빠진 변수 **이름만** 알린다.
3. dev의 최신 CI가 통과했다(`gh run list --branch dev -L 1`).
4. dev와 main의 차이가 있다. 없으면 릴리스할 것이 없다고 알린다.
5. `eas whoami`가 로그인 상태다(앱 대상일 때).

## 절차

1. **버전 결정.** main 이후 dev에 합쳐진 PR 목록(`gh pr list --base dev --state merged`)과 FR ID를 모은다. 새 FR이 있으면 minor, 수정만 있으면 patch. 1.0.0 전에는 `0.y.z`.
2. **문서.** dev에서 `CHANGELOG.md`에 새 버전 블록(추가 / 수정, FR ID별), `docs/14-릴리스.md`에 릴리스 기록 초안을 쓴다. `package.json`의 version을 올린다(앱의 `app.config.ts`는 이 값을 읽는다). `release: vX.Y.Z` 커밋 후 푸시.
3. **릴리스 PR.** `gh pr create --base main --head dev --title "release: vX.Y.Z"`.
4. **최종 확인 — 멈춤.** 사람에게 보여준다.
   - 버전, 포함 FR, 새 DB migration 목록(파일 이름과 무엇을 바꾸는지)
   - 배포 대상과 쓰게 될 EAS 빌드 횟수. 대상을 주지 않으면 `scripts/release.sh`가 저장소 구성으로 정한다: 웹 `db web`, 앱 `db ios android`, 웹 + 앱 `db web ios android`(데스크톱은 직접 넣음)
   - 되돌릴 수 없는 것: 스토어 제출, 운영 DB 변경
   명시적인 "예"를 받기 전에는 아무것도 합치거나 배포하지 않는다.
5. **합치기와 태그.** `gh pr merge --merge`, main으로 체크아웃해 pull, `git tag vX.Y.Z && git push origin vX.Y.Z`.
6. **배포.** main에서 `scripts/release.sh <대상들>`을 실행한다. 스크립트가 `.env.prod`를 직접 읽는다. Claude는 파일을 열지 않는다. 순서:
   1. 운영 DB migration (`supabase db push`)
   2. 웹 (`vite build` → `wrangler pages deploy`)
   3. 앱: `EXPO_PUBLIC_*` 공개값을 EAS 환경변수로 올린 뒤(클라우드 빌드는 `.env.prod`를 받지 않음) `eas build --profile production --auto-submit`. 웹 + 앱이면 `mobile/`에서
   4. 데스크톱 (`/add-desktop`을 했을 때만)
   한 단계가 실패하면 다음 단계로 가지 않고 멈춘다. DB migration이 성공한 뒤 웹 배포가 실패했으면 그 상태를 정확히 알린다.
7. **기록.** `docs/14-릴리스.md`의 결과 표(웹 URL, EAS 빌드 링크, 심사 상태)를 채우고 README의 버전을 고친다. main에 `docs: vX.Y.Z 릴리스 기록` 커밋, 그리고 dev에도 반영(`git checkout dev && git merge main`).

## 하지 않는 것

- `.env.*` 파일을 열거나 값을 출력하지 않는다.
- 운영 DB에 직접 SQL을 실행하지 않는다. migration 파일로만.
- 스토어의 결제·계약·개인정보 항목을 대신 입력하거나 동의하지 않는다. 필요하면 사람에게 넘긴다.
- 심사 반려를 자동으로 재제출하지 않는다. 반려 사유를 정리해 `/revise` 입력으로 넘긴다.
