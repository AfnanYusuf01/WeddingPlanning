import { DEMO_SESSION_COOKIE_NAME } from "@adans/core";
import { hasSupabaseEnv } from "@adans/database";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildLoginSuccessTarget,
  createDemoSessionCookiePayload,
} from "@/lib/auth-session";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (hasSupabaseEnv()) {
    return NextResponse.json(
      { error: "Demo Auth dinonaktifkan saat Supabase Auth terkonfigurasi." },
      { status: 403 }
    );
  }

  let body: {
    email?: unknown;
    fullName?: unknown;
    role?: unknown;
    next?: unknown;
    template?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!EMAIL_PATTERN.test(email)) {
    return NextResponse.json(
      { error: "Alamat email tidak valid." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim().slice(0, 120) : null;
  const role = body.role === "admin" ? "admin" : "user";

  const { session, cookieValue } = await createDemoSessionCookiePayload({
    email,
    fullName,
    role,
  });

  const cookieStore = await cookies();
  cookieStore.set(DEMO_SESSION_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });

  const redirectTo = buildLoginSuccessTarget({
    next: typeof body.next === "string" ? body.next : undefined,
    template: typeof body.template === "string" ? body.template : undefined,
  });

  return NextResponse.json({ session, redirectTo });
}
