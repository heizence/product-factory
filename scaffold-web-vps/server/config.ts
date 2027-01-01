import type { PublicConfig } from '../shared/config'

function required(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} 이 비어 있습니다 (.env.example 참고)`)
  return value
}
const optional = (name: string) => process.env[name] || null

const googleId = optional('GOOGLE_CLIENT_ID')
const googleSecret = optional('GOOGLE_CLIENT_SECRET')

export const config = {
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 8081),
  databaseUrl: required('DATABASE_URL'),
  baseUrl: required('BASE_URL').replace(/\/$/, ''),
  authSecret: required('BETTER_AUTH_SECRET'),
  adminEmails: new Set(
    (optional('ADMIN_EMAILS') ?? '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean),
  ),
  resendKey: optional('RESEND_API_KEY'),
  emailFrom: optional('EMAIL_FROM'),
  google: googleId && googleSecret ? { clientId: googleId, clientSecret: googleSecret } : null,
  sentryDsn: optional('SENTRY_DSN'),
}

export const publicConfig: PublicConfig = {
  gaId: optional('GA_MEASUREMENT_ID'),
  sentryDsn: config.sentryDsn,
  googleLogin: config.google !== null,
}
