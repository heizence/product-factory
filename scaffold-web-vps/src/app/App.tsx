import { StrictMode } from 'react'
import { RouterProvider } from 'react-router'
import { router } from './router'

export const App = () => (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
