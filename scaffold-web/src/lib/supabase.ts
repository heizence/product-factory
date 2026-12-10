import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 공개값(VITE_*)만 쓴다. 서비스 롤 키는 앱에 절대 넣지 않는다.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const MISSING = 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 가 비어 있습니다. npm run env:check -- dev 로 확인하세요.'

// 값이 없어도 앱은 뜬다(.env.dev 를 만들기 전, 백엔드 없는 화면만 있는 단계).
// 로거는 이 값을 보고 기록을 건너뛰고, 실제로 supabase 를 쓰는 코드는 쓰는 순간 위 메시지로 실패한다.
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured && import.meta.env.DEV) console.warn(MISSING)

export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(url!, anonKey!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : new Proxy({} as SupabaseClient, {
      get() {
        throw new Error(MISSING)
      },
    })
