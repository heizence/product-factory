import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { track } from '@/lib/analytics'
import { auth } from '@/lib/auth'

// 자리표시 화면. /plan 이 로그인 후 첫 화면 목업으로 바꾼다.
// 데이터는 /api/v1 로 받는다. getUser 를 거치는 요청이 있어야 /admin 의 활동 통계에 잡힌다.
export function HomePage() {
  const { data } = auth.useSession()
  const [params, setParams] = useSearchParams()

  useEffect(() => {
    void fetch('/api/v1/me')
  }, [])

  // Google 로 처음 가입하면 이 표시를 달고 돌아온다
  const signup = params.get('signup')
  useEffect(() => {
    if (!signup) return
    track('sign_up', { method: signup })
    setParams({}, { replace: true })
  }, [signup, setParams])

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">안녕하세요, {data?.user.name}님</h1>
      <button type="button" className="mt-6 border px-4 py-2" onClick={() => void auth.signOut().then(() => location.assign('/'))}>
        로그아웃
      </button>
    </main>
  )
}
