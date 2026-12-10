import { createBrowserRouter } from 'react-router'
import { RootLayout } from './RootLayout'
import { IndexPage } from './pages/IndexPage'

// 화면(SCR)마다 경로를 하나씩 둔다. docs/12-UI-설계.md 화면 목록, e2e/screens.ts 와 맞춘다.
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [{ index: true, element: <IndexPage /> }],
  },
])
