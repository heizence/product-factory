import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Field } from '@/components/Field'
import { auth, authMessage } from '@/lib/auth'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState(token ? '' : '주소가 만료되었습니다. 비밀번호 재설정을 다시 요청해 주세요.')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const newPassword = String(new FormData(e.currentTarget).get('password'))
    const { error } = await auth.resetPassword({ newPassword, token: token! })
    if (error) return setMessage(authMessage(error))
    setDone(true)
    setMessage('비밀번호를 바꿨습니다.')
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <h1 className="text-2xl font-bold">새 비밀번호</h1>
      {token && !done && (
        <form className="mt-6 space-y-4" onSubmit={(e) => void submit(e)}>
          <Field label="새 비밀번호 (8자 이상)" name="password" type="password" minLength={8} autoComplete="new-password" />
          <button className="w-full border px-4 py-2 font-bold">바꾸기</button>
        </form>
      )}
      {message && <p role="alert" className="mt-4">{message}</p>}
      <Link className="mt-6 inline-block text-sm underline" to="/login">로그인</Link>
    </main>
  )
}
