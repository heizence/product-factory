import { createBrowserRouter } from 'react-router'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { RequireLogin } from './RequireLogin'

// 로그인 후 화면의 경로. 모두 /app 아래에 둔다(검색에 나오지 않음).
// 검색에 나와야 하는 화면은 server/pages 에 만든다. docs/12-UI-설계.md 화면 목록, e2e/screens.ts 와 맞춘다.
export const router = createBrowserRouter(
  [
    { path: 'login', element: <LoginPage /> },
    { path: 'reset-password', element: <ResetPasswordPage /> },
    { element: <RequireLogin />, children: [{ index: true, element: <HomePage /> }] },
    { path: '*', element: <p className="p-8">페이지를 찾을 수 없습니다.</p> },
  ],
  { basename: '/app' },
)
