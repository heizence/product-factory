import { PublicPage } from './Layout'

export function NotFoundPage() {
  return (
    <PublicPage title="페이지를 찾을 수 없습니다" noindex>
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없습니다</h1>
      <a className="mt-4 inline-block underline" href="/">첫 화면으로</a>
    </PublicPage>
  )
}
