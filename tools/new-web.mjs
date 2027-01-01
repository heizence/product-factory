#!/usr/bin/env node
// 웹 전용 제품의 저장소 파일을 만든다: scaffold(공통) + scaffold-web(화면 일부) + scaffold-web-vps(서버, DB, 로그인, 배포)
// 사용: node tools/new-web.mjs <만들 폴더> [--name 표시 이름]
// 폴더 이름이 패키지 이름이자 서비스 주소(<이름>.도메인)가 된다.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const [target, flag, title] = process.argv.slice(2)
if (!target || (flag && (flag !== '--name' || !title))) {
  console.error('사용법: node tools/new-web.mjs <만들 폴더> [--name 표시 이름]')
  process.exit(2)
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(target)
const name = basename(out)
if (!/^[a-z][a-z0-9-]{1,29}$/.test(name)) throw new Error(`이름은 영문 소문자, 숫자, - 로 2~30자여야 합니다: ${name}`)
if (existsSync(out) && readdirSync(out).some((f) => f !== '.git')) throw new Error(`빈 폴더가 아닙니다: ${out}`)

cpSync(join(root, 'scaffold'), out, { recursive: true })
for (const p of ['src/index.css', 'src/styles', 'src/components/patterns']) cpSync(join(root, 'scaffold-web', p), join(out, p), { recursive: true })
cpSync(join(root, 'scaffold-web-vps'), out, { recursive: true })
for (const p of ['supabase', '.github/workflows/keepalive.yml']) rmSync(join(out, p), { recursive: true, force: true })

const edit = (file, fn) => writeFileSync(join(out, file), fn(readFileSync(join(out, file), 'utf8')))
edit('package.json', (s) => s.replace('{제품 이름}', name))
edit('shared/site.ts', (s) => s.replace('{제품 이름}', (title ?? name).replace(/['\\]/g, '\\$&')))
edit('.claude/settings.json', (s) => {
  const settings = JSON.parse(s)
  const p = settings.permissions
  p.allow = p.allow.filter((r) => !/supabase|expo|simctl/.test(r)).concat('Bash(docker compose *)', 'Bash(scripts/release.sh *)')
  p.deny = p.deny.filter((r) => !/supabase/.test(r))
  // 서버와 GitHub 설정을 바꾸므로 자동으로 허용하지 않는다
  p.ask = ['Bash(npm run deploy:setup*)', 'Bash(scripts/deploy-setup.sh*)']
  return `${JSON.stringify(settings, null, 2)}\n`
})
edit('tasks.md', (s) => s.replace('`supabase/functions/.env`에', '`.env.dev`에').replace('`supabase/migrations/…`', '`db/migrations/…`').replace('{pgTAP: …}', '{e2e: …}'))
console.log(`✓ ${out}`)
