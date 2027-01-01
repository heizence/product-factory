import type { FastifyInstance } from 'fastify'
import { auth, getUser, requestHeaders } from '../auth'
import { config } from '../config'

// 로그인 관련 요청은 모두 Better Auth 가 처리한다
export async function authRoutes(app: FastifyInstance) {
  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    handler: async (req, reply) => {
      const res = await auth.handler(
        new Request(new URL(req.url, config.baseUrl), {
          method: req.method,
          headers: requestHeaders(req),
          body: req.body ? JSON.stringify(req.body) : undefined,
        }),
      )
      reply.code(res.status)
      res.headers.forEach((value, key) => reply.header(key, value))
      return reply.send(await res.text())
    },
  })
}

// 웹과 앱이 함께 쓰는 JSON API. 이미 설치된 앱이 쓰므로 응답 형식을 깨지 않는다.
// 입력값은 Fastify JSON 스키마(schema)로 검증하고, 로그인이 필요하면 getUser 로 확인한다.
export async function apiRoutes(app: FastifyInstance) {
  app.get('/me', async (req, reply) => {
    const user = await getUser(req)
    if (!user) return reply.code(401).send({ message: '로그인이 필요합니다.' })
    return { id: user.id, email: user.email, name: user.name, emailVerified: user.emailVerified }
  })
}
