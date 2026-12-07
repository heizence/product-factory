import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// 공개값은 VITE_ 로 시작하는 변수만 번들에 들어간다. 값은 npm 스크립트가 dotenv 로 .env.dev 에서 넣는다.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0') },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
