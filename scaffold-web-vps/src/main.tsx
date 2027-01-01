import { createRoot } from 'react-dom/client'
import { ConsentBanner, ConsentSettings } from './components/Consent'
import { startAnalytics } from './lib/analytics'
import { startErrorReporting } from './lib/errors'
import './index.css'

startErrorReporting()
startAnalytics()

// 로그인 후 화면(/app/*)은 필요할 때만 내려받는다
const root = document.getElementById('root')
if (root) void import('./app/App').then(({ App }) => createRoot(root).render(<App />))

// 공개 페이지에서 눌러 쓰는 기능은 server/pages 에 빈 요소를 두고 여기서 React 를 넣는다
const consentSettings = document.getElementById('consent-settings')
if (consentSettings) createRoot(consentSettings).render(<ConsentSettings />)

const banner = document.body.appendChild(document.createElement('div'))
createRoot(banner).render(<ConsentBanner />)
