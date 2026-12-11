---
name: to-figma
description: 저장소의 목업(웹 React 화면, 앱 Expo 화면)을 Figma로 옮기고 링크를 design/figma/links.md와 docs/12-UI-설계.md에 기록한다. 코드가 원본이고 Figma는 참고용이다. "/to-figma", "/to-figma SCR-001 SCR-003"으로 쓴다.
disable-model-invocation: true
---

# /to-figma — 목업을 Figma로

먼저 이 스킬 폴더 기준 `../../PROCESS.md` §10을 읽는다.

## 사전 조건

- Figma MCP가 인증돼 있어야 한다. Figma 도구 호출이 인증 오류를 내면 멈추고 "`/mcp`에서 figma를 인증해 주세요"라고 안내한다. 인증은 사람이 한다.

## 절차

1. 대상 화면을 정한다. 인자로 받은 SCR ID, 없으면 `12-UI-설계.md`의 모든 화면.
2. 옮길 Figma 파일을 정한다. `design/figma/links.md`에 파일 링크가 있으면 그 파일에 이어서 그린다. 없으면 `figma:figma-create-new-file` 스킬로 `<제품 이름> — Mockups` 파일을 새로 만든다.
3. 화면마다 `figma:figma-generate-design` 스킬을 따라 옮긴다. 입력은 화면 컴포넌트 코드, 토큰(웹 `src/styles/theme.css`, 앱 `src/constants/theme.ts`, 웹 + 앱이면 웹 쪽), `design/screens/`의 스크린샷이다.
   - 토큰(색, 글꼴, 간격)은 Figma 변수로 먼저 만들고 화면에서 참조한다.
   - 프레임 이름은 `SCR-NNN 화면이름`, 크기는 `12` 화면 목록의 플랫폼에 맞춰 웹(1440 폭)과 iPhone 기준(393×852) 중 해당하는 것.
4. 옮긴 결과를 스크린샷으로 확인해 저장소 스크린샷과 크게 다르면 고친다.
5. `design/figma/links.md`와 `12-UI-설계.md` §5에 화면별 링크와 날짜를 쓰고 커밋한다.

## 주의

- Figma에서 고친 디자인은 저장소에 자동으로 돌아오지 않는다. Figma에서 바꾼 것을 반영하려면 그 내용을 `/revise`에 의견으로 준다.
