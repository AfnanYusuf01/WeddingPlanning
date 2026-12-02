"use client";

import { createBrowserSupabaseClient } from "@adans/database";
import {
  ArrowRight,
  HeartHandshake,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface LoginFormProps {
  isSupabaseConfigured: boolean;
  nextPath?: string;
  templateSlug?: string;
  initialError?: string;
}

export function LoginForm({
  isSupabaseConfigured,
  nextPath,
  templateSlug,
  initialError,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("raka.nadia@example.com");
  const [fullName, setFullName] = useState("Raka & Nadia");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"password" | "magic">("magic");
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ?? null
  );
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  function buildCallbackUrl(): string {
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    if (nextPath) {
      callbackUrl.searchParams.set("next", nextPath);
    } else if (templateSlug) {
      callbackUrl.searchParams.set("template", templateSlug);
    }
    return callbackUrl.toString();
  }

  async function submitDemoAuth(payload: {
    email: string;
    fullName: string;
    role: "user" | "admin";
  }) {
    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      const response = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          next: nextPath,
          template: templateSlug,
        }),
      });
      const json = (await response.json()) as {
        error?: string;
        redirectTo?: string;
      };
      if (!response.ok) {
        setErrorMessage(json.error ?? "Gagal masuk ke akun demo.");
        return;
      }
      router.push(json.redirectTo ?? "/dashboard");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mencoba masuk.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoFormSubmit(event: FormEvent) {
    event.preventDefault();
    await submitDemoAuth({ email, fullName, role });
  }

  async function handleGoogleSignIn() {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: buildCallbackUrl(),
        },
      });
      if (error) {
        setErrorMessage(error.message);
        setSubmitting(false);
      }
    } catch {
      setErrorMessage("Gagal memulai login Google OAuth.");
      setSubmitting(false);
    }
  }

  async function handleSupabaseEmailSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    try {
      const supabase = createBrowserSupabaseClient();
      if (authMode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: buildCallbackUrl(),
            data: { full_name: fullName },
          },
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        setNoticeMessage(
          `Tautan masuk telah dikirim ke ${email}. Periksa kotak masuk Anda.`
        );
        return;
      }

      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: buildCallbackUrl(),
            data: { full_name: fullName },
          },
        });
        if (error) {
          setErrorMessage(error.message);
          return;
        }
        if (data.session) {
          const target = nextPath
            ? nextPath
            : templateSlug
              ? `/dashboard?template=${encodeURIComponent(templateSlug)}`
              : "/dashboard";
          router.push(target);
          router.refresh();
        } else {
          setNoticeMessage(
            "Akun berhasil dibuat. Silakan konfirmasi email Anda untuk melanjutkan."
          );
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const target = nextPath
        ? nextPath
        : templateSlug
          ? `/dashboard?template=${encodeURIComponent(templateSlug)}`
          : "/dashboard";
      router.push(target);
      router.refresh();
    } catch {
      setErrorMessage("Gagal melakukan autentikasi email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-wise-tapestry min-h-dvh bg-[#F2F5F0] px-4 py-10 text-[#0E0F0C] sm:px-6">
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full text-sm font-extrabold tracking-tight text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-extrabold">
              Adans Organizer
            </span>
          </Link>
          <Badge variant={isSupabaseConfigured ? "blush" : "sage"}>
            {isSupabaseConfigured ? "Supabase Auth" : "Mode Demo Lokal Aktif"}
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#9FE870] px-3 py-1 text-xs font-extrabold text-[#163300]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mulai Draft Undangan Gratis</span>
            </div>
            <CardTitle className="mt-3 text-3xl">
              Masuk ke Workspace Anda
            </CardTitle>
            <CardDescription>
              Buat banyak draft Invitation gratis, pilih Template favorit, dan
              preview hasilnya secara privat sebelum checkout.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {templateSlug ? (
              <div className="rounded-xl border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0] px-4 py-3 text-xs text-[#3B4238]">
                Setelah masuk, draft baru akan langsung dibuat menggunakan
                Template{" "}
                <span className="font-bold text-[#163300]">
                  {templateSlug}
                </span>
                .
              </div>
            ) : null}

            {errorMessage ? (
              <div
                role="alert"
                className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
              >
                {errorMessage}
              </div>
            ) : null}

            {noticeMessage ? (
              <div
                role="status"
                className="rounded-xl border border-[#C3DDD0] bg-[#ECF4F0] px-4 py-3 text-xs font-medium text-[#2D5A47]"
              >
                {noticeMessage}
              </div>
            ) : null}

            {isSupabaseConfigured ? (
              <div className="space-y-5">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                >
                  <ShieldCheck className="h-4 w-4 text-[#BE185D]" aria-hidden="true" />
                  <span>Masuk dengan Google</span>
                </Button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E7DFD5]" aria-hidden="true" />
                  <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                    Atau Email
                  </span>
                  <div className="h-px flex-1 bg-[#E7DFD5]" aria-hidden="true" />
                </div>

                <div className="flex rounded-full border border-[#E7DFD5] bg-[#F4EDE4] p-1">
                  <button
                    type="button"
                    aria-pressed={authMode === "magic"}
                    onClick={() => setAuthMode("magic")}
                    className={`flex-1 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-1 ${
                      authMode === "magic"
                        ? "bg-white text-[#1C1917] shadow-sm"
                        : "text-[#57534E]"
                    }`}
                  >
                    Magic Link
                  </button>
                  <button
                    type="button"
                    aria-pressed={authMode === "password"}
                    onClick={() => setAuthMode("password")}
                    className={`flex-1 cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-1 ${
                      authMode === "password"
                        ? "bg-white text-[#1C1917] shadow-sm"
                        : "text-[#57534E]"
                    }`}
                  >
                    Email &amp; Sandi
                  </button>
                </div>

                <form onSubmit={handleSupabaseEmailSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="supabase-email"
                      className="block text-xs font-semibold text-[#1C1917]"
                    >
                      Alamat Email
                    </label>
                    <Input
                      id="supabase-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="pasangan@email.com"
                    />
                  </div>

                  {authMode === "password" ? (
                    <>
                      {isSignUp ? (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="supabase-name"
                            className="block text-xs font-semibold text-[#1C1917]"
                          >
                            Nama Lengkap
                          </label>
                          <Input
                            id="supabase-name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Nama pasangan"
                          />
                        </div>
                      ) : null}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="supabase-password"
                          className="block text-xs font-semibold text-[#1C1917]"
                        >
                          Kata Sandi
                        </label>
                        <Input
                          id="supabase-password"
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Minimal 6 karakter"
                        />
                      </div>
                    </>
                  ) : null}

                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {authMode === "magic"
                        ? "Kirim Magic Link"
                        : isSignUp
                          ? "Buat Akun & Masuk"
                          : "Masuk dengan Email"}
                    </span>
                  </Button>

                  {authMode === "password" ? (
                    <button
                      type="button"
                      onClick={() => setIsSignUp((prev) => !prev)}
                      className="w-full cursor-pointer text-center text-xs font-medium text-[#57534E] hover:text-[#1C1917]"
                    >
                      {isSignUp
                        ? "Sudah punya akun? Masuk di sini"
                        : "Belum punya akun? Daftar gratis"}
                    </button>
                  ) : null}
                </form>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-xl border border-[#C3DDD0] bg-[#ECF4F0]/75 p-4 text-xs leading-relaxed text-[#2D5A47]">
                  Variabel lingkungan Supabase belum dikonfigurasi. Gunakan sesi
                  Demo Auth lokal untuk mencoba seluruh alur dashboard, editor,
                  dan preview privat tanpa konfigurasi eksternal.
                </div>

                <Button
                  type="button"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                  onClick={() =>
                    submitDemoAuth({
                      email: "raka.nadia@example.com",
                      fullName: "Raka & Nadia",
                      role: "user",
                    })
                  }
                >
                  <UserCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Masuk Demo sebagai Raka &amp; Nadia</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E7DFD5]" aria-hidden="true" />
                  <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                    Atau Kustom Akun Demo
                  </span>
                  <div className="h-px flex-1 bg-[#E7DFD5]" aria-hidden="true" />
                </div>

                <form onSubmit={handleDemoFormSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="demo-email"
                      className="block text-xs font-semibold text-[#1C1917]"
                    >
                      Alamat Email
                    </label>
                    <Input
                      id="demo-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="pasangan@example.com"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="demo-fullname"
                      className="block text-xs font-semibold text-[#1C1917]"
                    >
                      Nama Lengkap
                    </label>
                    <Input
                      id="demo-fullname"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama pasangan atau admin"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="demo-role"
                      className="block text-xs font-semibold text-[#1C1917]"
                    >
                      Peran Sesi Demo
                    </label>
                    <select
                      id="demo-role"
                      value={role}
                      onChange={(e) =>
                        setRole(e.target.value === "admin" ? "admin" : "user")
                      }
                      className="flex h-10 w-full rounded-xl border border-[#D6CBBF] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
                    >
                      <option value="user">Pasangan (User)</option>
                      <option value="admin">Administrator (Admin)</option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    variant="outline"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    <span>Masuk dengan Akun Demo</span>
                  </Button>
                </form>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
