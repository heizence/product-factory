import { Navigate, Outlet, useLocation } from 'react-router'
import { auth } from '@/lib/auth'

export function RequireLogin() {
  const { data, isPending, error } = auth.useSession()
  const { pathname, search } = useLocation()
  if (isPending) return null
  if (error) return <p role="alert" className="p-8">연결하지 못했습니다. 새로고침해 주세요.</p>
  if (!data) return <Navigate to={`/login?next=${encodeURIComponent(`/app${pathname}${search}`)}`} replace />
  return <Outlet />
}
