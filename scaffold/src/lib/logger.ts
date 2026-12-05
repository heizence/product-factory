import { Platform } from 'react-native';
import { isSupabaseConfigured, supabase } from './supabase';
import { version } from '../../package.json';

type Level = 'debug' | 'info' | 'warn' | 'error';

// app_logs 테이블에 기록한다 (30일 뒤 자동 삭제).
// 개인정보(이메일, 전화번호, 토큰)는 message/context 에 넣지 않는다.
// 로깅 실패가 앱을 멈추게 하면 안 되므로 어떤 경우에도 throw 하지 않는다.
export async function log(level: Level, message: string, context?: Record<string, unknown>) {
  if (__DEV__) console[level === 'debug' ? 'log' : level](`[${level}] ${message}`, context ?? '');
  if (level === 'debug' || !isSupabaseConfigured) return;
  try {
    await supabase.from('app_logs').insert({
      level,
      message: message.slice(0, 1000),
      context: context ?? null,
      platform: Platform.OS,
      app_version: version,
      app_env: process.env.EXPO_PUBLIC_APP_ENV ?? 'dev',
    });
  } catch {
    // 무시
  }
}

export const logger = {
  info: (m: string, c?: Record<string, unknown>) => log('info', m, c),
  warn: (m: string, c?: Record<string, unknown>) => log('warn', m, c),
  error: (m: string, c?: Record<string, unknown>) => log('error', m, c),
};

// 잡히지 않은 오류를 기록한다. app/_layout.tsx 에서 한 번 호출한다.
export function installGlobalErrorLogging() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    window.addEventListener('error', (e) => log('error', e.message, { source: 'window.onerror' }));
    window.addEventListener('unhandledrejection', (e) => log('error', String(e.reason), { source: 'unhandledrejection' }));
    return;
  }
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler(): (e: Error, f?: boolean) => void; setGlobalHandler(h: (e: Error, f?: boolean) => void): void } };
  const prev = g.ErrorUtils?.getGlobalHandler();
  g.ErrorUtils?.setGlobalHandler((error, isFatal) => {
    void log('error', error.message, { stack: error.stack?.slice(0, 2000), fatal: !!isFatal });
    prev?.(error, isFatal);
  });
}
