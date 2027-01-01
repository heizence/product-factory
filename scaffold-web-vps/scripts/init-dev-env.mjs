#!/usr/bin/env node
// 로컬 개발용 .env.dev 를 만든다. 값은 이 Mac 의 개발 DB 에만 쓰인다. 이미 있으면 건드리지 않는다.
// 사용: npm run env:init
import { randomBytes } from 'node:crypto'
import { existsSync, writeFileSync } from 'node:fs'

if (existsSync('.env.dev')) {
  console.log('.env.dev 가 이미 있습니다. 그대로 둡니다.')
  process.exit(0)
}
writeFileSync(
  '.env.dev',
  `DATABASE_URL=postgres://postgres:dev@127.0.0.1:5433/app_dev?sslmode=disable
BASE_URL=http://localhost:8081
BETTER_AUTH_SECRET=${randomBytes(32).toString('hex')}
ADMIN_EMAILS=
RESEND_API_KEY=
EMAIL_FROM=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GA_MEASUREMENT_ID=
SENTRY_DSN=
`,
  { mode: 0o600 },
)
console.log('✓ .env.dev 를 만들었습니다.')
