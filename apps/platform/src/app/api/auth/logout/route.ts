import { DEMO_SESSION_COOKIE_NAME } from "@adans/core";
import { createServerSupabaseClient, hasSupabaseEnv } from "@adans/database";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();

  if (hasSupabaseEnv()) {
    try {
      const supabase = createServerSupabaseClient({
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          for (const item of cookiesToSet) {
            cookieStore.set(item.name, item.value, item.options);
          }
        },
      });
      await supabase.auth.signOut();
    } catch {
      // Ignore upstream signout failures when clearing local cookies
    }
  }

  cookieStore.delete(DEMO_SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
