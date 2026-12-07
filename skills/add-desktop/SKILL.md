---
name: add-desktop
description: 웹 빌드(Expo 웹 또는 웹 전용 Vite)를 Tauri로 감싸 macOS·Windows 데스크톱 앱을 추가한다. 선택 모듈. 기술 검토(ADR) 후 src-tauri를 만들고 빌드 스크립트와 릴리스 대상을 더한다. "/add-desktop"으로 쓴다.
disable-model-invocation: true
---

# /add-desktop — Tauri 데스크톱 모듈

먼저 이 스킬 폴더 기준 `../../PROCESS.md` §3을 읽는다.

## 기술 검토 (멈추고 확인)

`02-아키텍처-설계.md`에 ADR 초안을 쓰고 사람에게 결정을 받는다. 다룰 것:

- 기본안: Tauri 2로 웹 빌드 결과(`dist/`, Expo는 `expo export -p web`, 웹 전용은 `vite build`)를 감싼다. 설치 파일이 작고 메모리를 적게 쓴다.
- 대안: Electron(Node API가 꼭 필요하거나 Chromium 렌더링이 꼭 같아야 할 때)
- 웹으로 안 되는 요구(파일 시스템, 트레이, 자동 업데이트, 단축키)가 있는지. 있으면 Tauri 플러그인으로 되는지
- 코드서명: macOS는 Apple 개발자 계정(이미 있음)으로 공증, Windows 서명 인증서는 유료 → 사람이 결정. 서명 없이 배포하면 설치 경고가 뜬다
- 배포 경로: GitHub Releases(무료) 또는 Mac App Store

## 절차 (ADR 채택 후)

1. Rust 도구 체인 확인(`rustc --version`). 없으면 설치 명령을 안내하고 멈춘다.
2. `npm i -D @tauri-apps/cli` 후 `npx tauri init`. `frontendDist`는 `../dist`, `devUrl`은 웹 개발 서버 주소(Expo는 8081, 웹 전용 Vite는 5173), `beforeBuildCommand`는 Expo면 `npx expo export -p web`, 웹 전용이면 `npx vite build`.
3. `package.json`에 `desktop:dev`, `desktop:build` 스크립트를 더한다.
4. 웹 전용 코드 경로가 데스크톱에서도 맞는지 확인한다(Expo는 `Platform.OS === 'web'` 분기, 웹 전용은 브라우저 API 가정).
5. QA에 데스크톱 스모크 테스트를 더한다: `desktop:build` 성공, 앱 실행 후 첫 화면 스크린샷.
6. `scripts/release.sh`의 `desktop` 대상을 켠다: 빌드 → GitHub Releases에 업로드(`gh release upload vX.Y.Z`).
7. `08-환경설정.md`에 Rust와 서명 관련 항목을, `12-UI-설계.md`에 데스크톱 창 크기 기준을 더한다.
