import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { Field } from '@/components/Field'
import { track } from '@/lib/analytics'
import { auth, authMessage, safeNext } from '@/lib/auth'
import { config } from '@/lib/config'

type Mode = 'login' | 'signup' | 'forgot'
const TITLE: Record<Mode, string> = { login: '로그인', signup: '가입하기', forgot: '비밀번호 재설정' }

export function LoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))

  const change = (m: Mode) => {
    setMode(m)
    setMessage('')
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const value = (name: string) => String(form.get(name) ?? '')
    const email = value('email')
    setBusy(true)
    setMessage('')
    const { error } =
      mode === 'signup'
        ? await auth.signUp.email({ email, password: value('password'), name: value('name'), callbackURL: next })
        : mode === 'login'
          ? await auth.signIn.email({ email, password: value('password') })
          : await auth.requestPasswordReset({ email, redirectTo: '/app/reset-password' })
    setBusy(false)
    if (error) return setMessage(authMessage(error))
    if (mode === 'forgot') return setMessage('가입한 이메일이면 재설정 주소를 보냈습니다. 메일을 확인해 주세요.')
    if (mode === 'signup') track('sign_up', { method: 'email' })
    location.assign(next)
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-2xl font-bold">{TITLE[mode]}</h1>
      <form className="mt-6 space-y-4" onSubmit={(e) => void submit(e)}>
        {mode === 'signup' && <Field label="이름" name="name" autoComplete="name" maxLength={50} />}
        <Field label="이메일" name="email" type="email" autoComplete="email" />
        {mode !== 'forgot' && (
          <Field
            label="비밀번호"
            name="password"
            type="password"
            minLength={mode === 'signup' ? 8 : undefined}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
        )}
        {message && <p role="alert">{message}</p>}
        <button className="w-full border px-4 py-2 font-bold" disabled={busy}>
          {mode === 'forgot' ? '재설정 메일 받기' : TITLE[mode]}
        </button>
      </form>
      {config.googleLogin && mode !== 'forgot' && (
        <button
          type="button"
          className="mt-3 w-full border px-4 py-2"
          onClick={() =>
            void auth.signIn.social({ provider: 'google', callbackURL: next, newUserCallbackURL: '/app?signup=google' })
          }
        >
          Google로 계속하기
        </button>
      )}
      <div className="mt-6 flex gap-4 text-sm">
        {(['login', 'signup', 'forgot'] as const)
          .filter((m) => m !== mode)
          .map((m) => (
            <button key={m} type="button" className="underline" onClick={() => change(m)}>
              {TITLE[m]}
            </button>
          ))}
      </div>
    </main>
  )
}
