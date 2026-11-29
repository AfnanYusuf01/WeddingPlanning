import { getAdansApp } from "@adans/core";
import { createServerSupabaseClient, hasSupabaseEnv } from "@adans/database";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildLoginSuccessTarget,
} from "@/lib/auth-session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const template = url.searchParams.get("template");
  const target = buildLoginSuccessTarget({ next, template });

  if (!hasSupabaseEnv()) {
    return NextResponse.redirect(new URL("/login", url.origin));
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=auth_callback_missing_code", url.origin)
    );
  }

  const cookieStore = await cookies();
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

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(
    code
  );
  if (exchangeError) {
    return NextResponse.redirect(
      new URL("/login?error=auth_callback_failed", url.origin)
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const metadataName =
      (typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : null) ?? null;

    await getAdansApp().persistence.upsertProfile({
      id: user.id,
      email: user.email ?? "",
      fullName: metadataName,
    });
  }

  return NextResponse.redirect(new URL(target, url.origin));
}
