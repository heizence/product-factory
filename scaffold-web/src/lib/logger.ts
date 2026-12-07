import { isSupabaseConfigured, supabase } from './supabase'

type Level = 'debug' | 'info' | 'warn' | 'error'

// app_logs 테이블에 기록한다 (30일 뒤 자동 삭제).
// 개인정보(이메일, 전화번호, 토큰)는 message/context 에 넣지 않는다.
// 로깅 실패가 앱을 멈추게 하면 안 되므로 어떤 경우에도 throw 하지 않는다.
export async function log(level: Level, message: string, context?: Record<string, unknown>) {
  if (import.meta.env.DEV) console[level === 'debug' ? 'log' : level](`[${level}] ${message}`, context ?? '')
  if (level === 'debug' || !isSupabaseConfigured) return
  try {
    await supabase.from('app_logs').insert({
      level,
      message: message.slice(0, 1000),
      context: context ?? null,
      platform: 'web',
      app_version: __APP_VERSION__,
      app_env: import.meta.env.VITE_APP_ENV ?? 'dev',
    })
  } catch {
    // 무시
  }
}

export const logger = {
  info: (m: string, c?: Record<string, unknown>) => log('info', m, c),
  warn: (m: string, c?: Record<string, unknown>) => log('warn', m, c),
  error: (m: string, c?: Record<string, unknown>) => log('error', m, c),
}

// 잡히지 않은 오류를 기록한다. src/main.tsx 에서 한 번 호출한다.
export function installGlobalErrorLogging() {
  window.addEventListener('error', (e) => void log('error', e.message, { source: 'window.onerror' }))
  window.addEventListener('unhandledrejection', (e) => void log('error', String(e.reason), { source: 'unhandledrejection' }))
}
