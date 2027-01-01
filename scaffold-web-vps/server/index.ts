import path from 'node:path'
import fastifyStatic from '@fastify/static'
import * as Sentry from '@sentry/node'
import Fastify, { type FastifyError } from 'fastify'
import { config } from './config'
import { sql } from './db'
import { apiRoutes, authRoutes } from './routes/api'
import { pageRoutes, sendNotFound } from './routes/pages'

if (config.sentryDsn) Sentry.init({ dsn: config.sentryDsn })

const app = Fastify({
  trustProxy: config.isProd,
  logger: {
    serializers: {
      // 메일 인증과 비밀번호 재설정 주소의 토큰이 로그에 남지 않게 뺀다
      req: (req) => ({
        method: req.method,
        url: req.url.split('?')[0].replace(/(\/reset-password\/).+/, '$1…'),
      }),
    },
  },
})

app.addHook('onRequest', async (_req, reply) => {
  reply.headers({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  })
})

app.register(fastifyStatic, {
  root: path.resolve('dist/web/assets'),
  prefix: '/assets/',
  immutable: true,
  maxAge: '1y',
})
app.register(pageRoutes) // HTML
app.register(authRoutes) // 로그인
app.register(apiRoutes, { prefix: '/api/v1' }) // JSON

app.setNotFoundHandler((req, reply) =>
  req.url.startsWith('/api/') ? reply.code(404).send({ message: '없는 주소입니다.' }) : sendNotFound(reply),
)

app.setErrorHandler((error: FastifyError, req, reply) => {
  const status = error.statusCode ?? 500
  if (status < 500) return reply.code(status).send({ message: '입력한 내용을 확인해 주세요.' })
  req.log.error(error)
  Sentry.captureException(error)
  return reply.code(500).send({ message: '문제가 생겼습니다. 잠시 뒤 다시 시도해 주세요.' })
})

// 배포로 재시작될 때 처리 중인 요청을 마치고 끝낸다
app.addHook('onClose', () => sql.end({ timeout: 5 }))
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close().then(() => process.exit(0)))
}

await app.listen({ port: config.port, host: '0.0.0.0' })
