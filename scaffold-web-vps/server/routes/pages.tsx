import type { FastifyInstance, FastifyReply } from 'fastify'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { site } from '../../shared/site'
import { getUser, isAdmin } from '../auth'
import { config } from '../config'
import { AdminPage } from '../pages/AdminPage'
import { HomePage } from '../pages/HomePage'
import { Document } from '../pages/Layout'
import { NotFoundPage } from '../pages/NotFoundPage'
import { PrivacyPage } from '../pages/PrivacyPage'
import { getStats } from '../services/stats'

const sendPage = (reply: FastifyReply, page: ReactElement) =>
  reply.type('text/html; charset=utf-8').send(`<!doctype html>${renderToStaticMarkup(page)}`)

export const sendNotFound = (reply: FastifyReply) => sendPage(reply.code(404), <NotFoundPage />)

// 검색에 나와야 하는 주소. 공개 페이지를 더하면 여기에도 넣는다.
const PUBLIC_PATHS = ['/', '/privacy']

export async function pageRoutes(app: FastifyInstance) {
  app.get('/', (_req, reply) => sendPage(reply, <HomePage />))
  app.get('/privacy', (_req, reply) => sendPage(reply, <PrivacyPage />))

  // 로그인 후 화면. 브라우저의 React Router(src/app/router.tsx)가 그린다.
  for (const url of ['/app', '/app/*']) {
    app.get(url, (_req, reply) =>
      sendPage(
        reply,
        <Document title={site.name} noindex>
          <div id="root" />
        </Document>,
      ),
    )
  }

  app.get('/admin', async (req, reply) => {
    reply.header('Cache-Control', 'no-store')
    const user = await getUser(req)
    if (!user) return reply.redirect('/app/login?next=/admin')
    if (!isAdmin(user)) return sendNotFound(reply)
    return sendPage(reply, <AdminPage stats={await getStats()} />)
  })

  app.get('/sitemap.xml', (_req, reply) =>
    reply
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PUBLIC_PATHS.map(
          (p) => `<url><loc>${config.baseUrl}${p}</loc></url>`,
        ).join('')}</urlset>`,
      ),
  )
  app.get('/robots.txt', (_req, reply) =>
    reply.type('text/plain').send(`User-agent: *\nDisallow: /api/\nSitemap: ${config.baseUrl}/sitemap.xml\n`),
  )
}
