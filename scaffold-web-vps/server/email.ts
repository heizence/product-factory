import { config } from './config'

export async function sendEmail(to: string, subject: string, text: string) {
  if (!config.resendKey || !config.emailFrom) {
    // 운영 로그에 인증 링크가 남지 않게 내용은 개발에서만 보여 준다
    console.warn(config.isProd ? `[메일 꺼짐] ${subject}` : `[메일 꺼짐] ${to} · ${subject}\n${text}`)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: config.emailFrom, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`메일 전송 실패: ${res.status}`)
}
