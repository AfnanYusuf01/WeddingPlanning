import { hasSupabaseEnv } from "@adans/database";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import {
  buildLoginSuccessTarget,
  getServerAuthSession,
  sanitizeRedirectPath,
} from "@/lib/auth-session";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{
    next?: string | string[];
    template?: string | string[];
    error?: string | string[];
  }>;
}

function firstParam(raw?: string | string[]): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = firstParam(params.next);
  const templateSlug = firstParam(params.template);
  const errorCode = firstParam(params.error);

  const nextPath = rawNext ? sanitizeRedirectPath(rawNext) : undefined;
  const session = await getServerAuthSession();

  if (session) {
    redirect(buildLoginSuccessTarget({ next: nextPath, template: templateSlug }));
  }

  const initialError = errorCode
    ? "Autentikasi belum berhasil diselesaikan. Silakan coba masuk kembali."
    : undefined;

  return (
    <LoginForm
      isSupabaseConfigured={hasSupabaseEnv()}
      nextPath={nextPath}
      templateSlug={templateSlug}
      initialError={initialError}
    />
  );
}
