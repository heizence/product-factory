import { createAuthClient } from 'better-auth/react'

export const auth = createAuthClient()

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: '이메일이나 비밀번호가 맞지 않습니다.',
  USER_ALREADY_EXISTS: '이미 가입한 이메일입니다.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: '이미 가입한 이메일입니다.',
  PASSWORD_TOO_SHORT: '비밀번호는 8자 이상이어야 합니다.',
  INVALID_EMAIL: '이메일 주소를 확인해 주세요.',
  INVALID_TOKEN: '주소가 만료되었습니다. 비밀번호 재설정을 다시 요청해 주세요.',
}
export const authMessage = (error: { code?: string; status: number }) =>
  error.status === 429
    ? '시도가 너무 많습니다. 잠시 뒤 다시 해 주세요.'
    : (MESSAGES[error.code ?? ''] ?? '문제가 생겼습니다. 다시 시도해 주세요.')

// 로그인 뒤 돌아갈 주소. 다른 사이트로 보내지 못하게 같은 사이트의 경로만 받는다.
export function safeNext(next: string | null) {
  if (!next) return '/app'
  const url = new URL(next, location.origin)
  return url.origin === location.origin ? url.pathname + url.search : '/app'
}
