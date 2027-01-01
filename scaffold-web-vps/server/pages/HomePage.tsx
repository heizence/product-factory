import { site } from '../../shared/site'
import { config } from '../config'
import { PublicPage } from './Layout'

// 자리표시 화면. /plan 이 첫 화면 목업으로 바꾼다.
export function HomePage() {
  return (
    <PublicPage
      title={site.name}
      description={site.description}
      path="/"
      jsonLd={{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: config.baseUrl }}
    >
      <h1 className="text-2xl font-bold">{site.name}</h1>
      <p className="mt-2">{site.description}</p>
    </PublicPage>
  )
}
