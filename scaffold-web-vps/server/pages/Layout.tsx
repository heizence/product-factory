import type { ReactNode } from 'react'
import { site } from '../../shared/site'
import { getAssets } from '../assets'
import { config, publicConfig } from '../config'

// <script> 안에 넣는 JSON. '<' 를 바꿔 태그가 닫히지 않게 한다.
const json = (value: unknown) => ({ __html: JSON.stringify(value).replace(/</g, '\\u003c') })

type DocumentProps = {
  title: string
  description?: string
  /** 대표 주소. 같은 내용이 여러 주소에 있으면 하나로 통일한다 */
  path?: string
  noindex?: boolean
  jsonLd?: object
  children: ReactNode
}

// 모든 HTML 의 뼈대. 제목, 설명, canonical 같은 SEO 태그를 여기서 처리한다.
export function Document({ title, description, path, noindex, jsonLd, children }: DocumentProps) {
  const { js, css } = getAssets()
  const url = path && config.baseUrl + path
  return (
    <html lang={site.lang}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        {description && <meta name="description" content={description} />}
        {noindex && <meta name="robots" content="noindex" />}
        {url && <link rel="canonical" href={url} />}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={site.name} />
        <meta property="og:title" content={title} />
        {description && <meta property="og:description" content={description} />}
        {url && <meta property="og:url" content={url} />}
        {css.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
        {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={json(jsonLd)} />}
        <script id="public-config" type="application/json" dangerouslySetInnerHTML={json(publicConfig)} />
        <script type="module" src={js} />
      </head>
      <body>{children}</body>
    </html>
  )
}

// 공개 페이지의 머리말과 꼬리말
export function PublicPage(props: DocumentProps) {
  return (
    <Document {...props}>
      <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4">
        <header className="flex items-center justify-between py-4">
          <a href="/">{site.name}</a>
          <a href="/app">로그인</a>
        </header>
        <main className="flex-1 py-8">{props.children}</main>
        <footer className="py-6 text-sm">
          <a className="underline" href="/privacy">개인정보처리방침</a>
        </footer>
      </div>
    </Document>
  )
}
