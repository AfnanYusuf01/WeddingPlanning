import crypto from "node:crypto";
import {
  DEMO_SESSION_COOKIE_NAME,
  createSignedDemoSessionToken,
  getAdansApp,
  verifySignedDemoSessionToken,
  type AdansApp,
} from "@adans/core";
import { createServerSupabaseClient, hasSupabaseEnv } from "@adans/database";
import type { UserRole } from "@adans/shared";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface AuthSession {
  userId: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  provider: "supabase" | "demo";
}

export function deriveDemoUserId(email: string): string {
  const hex = crypto
    .createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export function sanitizeRedirectPath(
  rawPath?: string | null,
  fallback = "/dashboard"
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}

export function buildLoginSuccessTarget(options: {
  next?: string | null;
  template?: string | null;
}): string {
  if (options.next) {
    return sanitizeRedirectPath(options.next);
  }
  const templateSlug = options.template?.trim();
  if (templateSlug) {
    return `/dashboard?template=${encodeURIComponent(templateSlug)}`;
  }
  return "/dashboard";
}

export async function createDemoSessionCookiePayload(
  input: {
    email: string;
    fullName?: string | null;
    role?: UserRole;
  },
  app: AdansApp = getAdansApp()
): Promise<{ session: AuthSession; cookieValue: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const fullName = input.fullName?.trim() || null;
  const role: UserRole = input.role === "admin" ? "admin" : "user";
  const userId = deriveDemoUserId(normalizedEmail);

  const profile = await app.persistence.upsertProfile({
    id: userId,
    email: normalizedEmail,
    fullName,
    role,
  });

  const cookieValue = createSignedDemoSessionToken({
    userId: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    role: profile.role,
  });

  return {
    session: {
      userId: profile.id,
      email: profile.email,
      fullName: profile.fullName,
      role: profile.role,
      provider: "demo",
    },
    cookieValue,
  };
}

export async function getServerAuthSession(
  app: AdansApp = getAdansApp()
): Promise<AuthSession | null> {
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
      const user = data.user;
      if (!user) {
        return null;
      }

      const existing = await app.persistence.getProfileById(user.id);
      const metadataName =
        (typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : typeof user.user_metadata?.name === "string"
            ? user.user_metadata.name
            : null) ?? null;

      const profile =
        existing ??
        (await app.persistence.upsertProfile({
          id: user.id,
          email: user.email ?? "",
          fullName: metadataName,
        }));

      return {
        userId: profile.id,
        email: profile.email,
        fullName: profile.fullName,
        role: profile.role,
        provider: "supabase",
      };
    } catch {
      return null;
    }
  }

  const rawToken = cookieStore.get(DEMO_SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const payload = verifySignedDemoSessionToken(rawToken);
  if (!payload) {
    return null;
  }

  const existing = await app.persistence.getProfileById(payload.userId);
  const profile =
    existing ??
    (await app.persistence.upsertProfile({
      id: payload.userId,
      email: payload.email,
      fullName: payload.fullName,
      role: payload.role,
    }));

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.fullName,
    role: profile.role,
    provider: "demo",
  };
}

export async function requireServerAuthSession(
  nextPath = "/dashboard"
): Promise<AuthSession> {
  const session = await getServerAuthSession();
  if (!session) {
    const safeNext = sanitizeRedirectPath(nextPath);
    redirect(`/login?next=${encodeURIComponent(safeNext)}`);
  }
  return session;
}

export type AdminPageSessionResult =
  | { authorized: true; session: AuthSession }
  | { authorized: false; session: AuthSession };

export async function requireAdminPageSession(
  nextPath = "/admin"
): Promise<AdminPageSessionResult> {
  const session = await requireServerAuthSession(nextPath);
  if (session.role !== "admin") {
    return { authorized: false, session };
  }
  return { authorized: true, session };
}
