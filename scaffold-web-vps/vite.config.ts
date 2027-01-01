import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// 브라우저 코드만 빌드한다. HTML은 Fastify(server/)가 만들고, manifest 로 빌드된 파일 이름을 찾는다.
// 공개값은 번들에 넣지 않고 서버가 페이지에 실어 보낸다(server/pages/Layout.tsx). 그래서 빌드 하나를 모든 환경에서 쓴다.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  publicDir: false,
  resolve: { alias: { '@': path('./src'), '@shared': path('./shared') } },
  build: { outDir: 'dist/web', manifest: true, rollupOptions: { input: 'src/main.tsx' } },
  test: { include: ['{src,server,shared}/**/*.test.{ts,tsx}'] },
})
