import { betterAuth } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import type { FastifyRequest } from 'fastify'
import { PostgresJSDialect } from 'kysely-postgres-js'
import { site } from '../shared/site'
import { config } from './config'
import { sql } from './db'
import { sendEmail } from './email'
import { recordActivity } from './services/activity'

// 표는 db/migrations 의 첫 파일이 만든다. 플러그인을 더하면 `npx auth generate` 로 바뀐 SQL을 확인해 새 migration 으로 넣는다.
export const auth = betterAuth({
  baseURL: config.baseUrl,
  secret: config.authSecret,
  database: { dialect: new PostgresJSDialect({ postgres: sql }), type: 'postgres' },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) =>
      sendEmail(user.email, `${site.name} 비밀번호 재설정`, `아래 주소에서 새 비밀번호를 정해 주세요.\n\n${url}`),
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) =>
      sendEmail(user.email, `${site.name} 이메일 인증`, `아래 주소를 눌러 이메일을 인증해 주세요.\n\n${url}`),
  },
  socialProviders: config.google ? { google: config.google } : {},
  // Caddy 가 실제 접속 IP를 이 헤더에 넣는다. 로그인 시도 횟수 제한이 쓴다.
  advanced: { ipAddress: { ipAddressHeaders: ['x-forwarded-for'] } },
  telemetry: { enabled: false },
})

export const requestHeaders = (req: FastifyRequest) => fromNodeHeaders(req.headers)

// 로그인한 사용자. 없으면 null. 부를 때마다 오늘 활동으로 기록한다(/admin 통계).
export async function getUser(req: FastifyRequest) {
  const session = await auth.api.getSession({ headers: requestHeaders(req) })
  if (!session) return null
  await recordActivity(session.user.id)
  return session.user
}

export const isAdmin = (user: { email: string; emailVerified: boolean }) =>
  user.emailVerified && config.adminEmails.has(user.email.toLowerCase())
