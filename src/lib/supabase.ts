import { createClient } from '@supabase/supabase-js';

// Next.js 환경 변수 (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)를 읽어옵니다.
// 브라우저 및 서버 사이드 환경 모두에서 안전하게 참조할 수 있도록 설계되었습니다.
const supabaseUrl = 
  (typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_URL : undefined) || 
  (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_SUPABASE_URL : undefined) || 
  '';

const supabaseAnonKey = 
  (typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY : undefined) || 
  (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_SUPABASE_ANON_KEY : undefined) || 
  '';

// 환경 변수 유효성 검사 및 안전 경고 장치
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '⚠️ Supabase URL 또는 Anon Key가 제공되지 않았습니다. .env.local 설정을 다시 한번 확인해 주세요.\n' +
    '- 요구 사양: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY\n' +
    '- (만약 Vite를 병행 사용하시는 경우 VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY 도 자동 연동됩니다.)'
  );
}

/**
 * Supabase 클라이언트 단일 인스턴스 (Singleton Instance)
 * 애플리케이션 전역에서 이 객체를 가져와 실시간 예약 저장, 블로그 CRUD, 로그인 세션 처리 등을 연동할 수 있습니다.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

