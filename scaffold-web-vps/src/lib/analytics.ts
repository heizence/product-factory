import { config } from './config'
import { canCollect, needsConsent, type Consent } from './consent'

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

const KEY = 'analytics-consent'
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export function getConsent(): Consent | null {
  try {
    return localStorage.getItem(KEY) as Consent | null
  } catch {
    return null // 저장소를 막은 브라우저
  }
}

export const shouldAskConsent = () => Boolean(config.gaId) && needsConsent(timeZone) && getConsent() === null

let started = false
function gtag(..._args: unknown[]) {
  // GA4 는 배열이 아니라 arguments 객체를 받아야 한다
  // oxlint-disable-next-line prefer-rest-params
  window.dataLayer!.push(arguments)
}

// 모아도 되는 방문자일 때만 GA4 를 내려받는다. 그 전에는 Google 로 아무것도 보내지 않는다.
export function startAnalytics() {
  if (started || !config.gaId || !canCollect(timeZone, getConsent())) return
  started = true
  window.dataLayer = []
  gtag('js', new Date())
  gtag('config', config.gaId)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${config.gaId}`
  document.head.append(script)
}

export function setConsent(choice: Consent) {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    // 저장하지 못하면 다음 방문 때 다시 묻는다
  }
  if (choice === 'granted') return startAnalytics()
  // 이미 모으고 있었다면 쿠키를 지우고 다시 불러와 멈춘다
  for (const name of document.cookie.split('; ').map((c) => c.split('=')[0])) {
    if (!/^_ga(_|$)/.test(name)) continue
    const parts = location.hostname.split('.')
    for (let i = 0; i < parts.length; i++)
      document.cookie = `${name}=; path=/; max-age=0; domain=${parts.slice(i).join('.')}`
    document.cookie = `${name}=; path=/; max-age=0`
  }
  if (started) location.reload()
}

// 가입, 핵심 기능 사용처럼 알고 싶은 행동을 남긴다. 개인정보(이메일, 이름)는 넣지 않는다.
export function track(event: string, params: Record<string, string | number> = {}) {
  if (started) gtag('event', event, params)
}
