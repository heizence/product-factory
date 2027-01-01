import { readFileSync } from 'node:fs'
import { config } from './config'

type Manifest = Record<string, { file: string; css?: string[] }>
let cached: { js: string; css: string[] } | undefined

// Vite 가 만든 목록에서 실제 파일 이름(main-해시.js)을 찾는다. 개발 중에는 다시 빌드되므로 매번 읽는다.
export function getAssets() {
  if (cached) return cached
  const manifest: Manifest = JSON.parse(readFileSync('dist/web/.vite/manifest.json', 'utf8'))
  const entry = manifest['src/main.tsx']
  const assets = { js: `/${entry.file}`, css: (entry.css ?? []).map((f) => `/${f}`) }
  if (config.isProd) cached = assets
  return assets
}
