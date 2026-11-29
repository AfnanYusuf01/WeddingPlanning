import {
  DEMO_SESSION_COOKIE_NAME,
  verifySignedDemoSessionToken,
} from "@adans/core";
import { createServerSupabaseClient, hasSupabaseEnv } from "@adans/database";
import { cookies } from "next/headers";

export async function resolveDraftSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();

  if (hasSupabaseEnv()) {
    try {
      const supabase = createServerSupabaseClient({
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const item of cookiesToSet) {
              cookieStore.set(item.name, item.value, item.options);
            }
          } catch {
            // Read-only in Server Components
          }
        },
      });
      const { data } = await supabase.auth.getUser();
      return data.user?.id ?? null;
    } catch {
      return null;
    }
  }

  const rawCookie = cookieStore.get(DEMO_SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) {
    return null;
  }

  const verified = verifySignedDemoSessionToken(rawCookie);
  return verified?.userId ?? null;
}
