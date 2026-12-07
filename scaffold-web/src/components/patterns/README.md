# patterns/

UI Pattern Atlas(MIT)에서 가져온 컴포넌트를 둡니다. `/plan`·`/build`가 `node <플러그인>/tools/atlas.mjs copy <slug> src/components/patterns`로 복사합니다. 파일 머리말에 출처가 있고, 저장소 루트 `THIRD_PARTY_NOTICES.md`에 MIT 고지가 남습니다.

가져온 뒤 그대로 쓰지 않습니다. Tailwind 기본 팔레트(`bg-gray-*`, `text-blue-*` 등)를 `src/styles/theme.css` 토큰으로 바꾸고, `design/direction.md` 방향으로 unslop을 적용합니다. 동작과 접근성(포커스, 키보드, aria)은 바꾸지 않습니다.
