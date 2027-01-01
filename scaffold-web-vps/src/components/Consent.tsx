import { useState } from 'react'
import { getConsent, setConsent, shouldAskConsent } from '@/lib/analytics'

export function ConsentBanner() {
  const [open, setOpen] = useState(shouldAskConsent)
  if (!open) return null
  const choose = (choice: 'granted' | 'denied') => {
    setConsent(choice)
    setOpen(false)
  }
  return (
    <section aria-label="쿠키 동의" className="fixed inset-x-0 bottom-0 border-t border-rule bg-paper p-4 text-ink">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3">
        <p className="flex-1 basis-64 text-sm">
          방문 통계를 위해 쿠키를 써도 될까요? 거부해도 모든 기능을 쓸 수 있습니다.{' '}
          <a className="underline" href="/privacy">자세히</a>
        </p>
        <button type="button" className="border px-4 py-2" onClick={() => choose('denied')}>거부</button>
        <button type="button" className="border px-4 py-2" onClick={() => choose('granted')}>동의</button>
      </div>
    </section>
  )
}

// 개인정보처리방침에서 언제든 바꿀 수 있게 한다
export function ConsentSettings() {
  const [denied, setDenied] = useState(getConsent() === 'denied' || shouldAskConsent())
  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={!denied}
        onChange={(e) => {
          setDenied(!e.target.checked)
          setConsent(e.target.checked ? 'granted' : 'denied')
        }}
      />
      방문 통계 수집에 동의
    </label>
  )
}
