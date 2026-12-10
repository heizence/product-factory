# shared

웹(루트 `src/`)과 앱(`mobile/src/`)이 함께 쓰는 코드입니다. 두 쪽 모두 `@shared/*`로 불러옵니다.

- 둘 다에서 도는 TypeScript만 둡니다: 타입, 도메인 로직, 검증, 날짜 계산, Supabase 조회 함수(클라이언트를 인자로 받음).
- React DOM(`div`, `window`, `localStorage`)이나 React Native(`View`, `AsyncStorage`)를 쓰는 코드는 두지 않습니다. 그런 코드는 각자의 `src/lib/`에 둡니다.
- 테스트는 웹 쪽 Vitest가 돌립니다(`shared/**/*.test.ts`).
