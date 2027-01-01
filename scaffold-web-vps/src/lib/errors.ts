import { config } from './config'

// 잡히지 않은 오류를 Sentry 로 보낸다. DSN 이 없으면 내려받지도 않는다.
export function startErrorReporting() {
  if (config.sentryDsn) void import('@sentry/browser').then((Sentry) => Sentry.init({ dsn: config.sentryDsn! }))
}
