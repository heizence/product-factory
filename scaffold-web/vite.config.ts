import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// 공개값은 VITE_ 로 시작하는 변수만 번들에 들어간다. 값은 npm 스크립트가 dotenv 로 .env.dev 에서 넣는다.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // 로컬 개발 주소를 고정한다. Edge Function 의 CORS 허용 주소(로컬)와 docs/04·08 이 이 포트를 쓴다.
  server: { port: 8081, strictPort: true },
  // @shared 는 웹과 앱을 함께 만들 때(앱은 mobile/) 둘이 같이 쓰는 코드. 웹만이면 폴더가 없어도 된다.
  resolve: { alias: { '@': path('./src'), '@shared': path('./shared') } },
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0') },
  test: { include: ['src/**/*.test.{ts,tsx}', 'shared/**/*.test.ts'] },
})
