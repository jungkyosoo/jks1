import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

function lazyClient(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return _client;
}

// Proxy를 사용해 기존 `supabase.from()` 등의 호출을 그대로 유지하면서
// 빌드(prerender) 시점이 아닌 실제 호출 시점에 클라이언트를 초기화합니다.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop: string | symbol) {
    return Reflect.get(lazyClient(), prop);
  },
});
