"use client";

import {
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuthSession } from "@/lib/auth-session";

interface DashboardShellProps {
  session: AuthSession;
  children: ReactNode;
}

export function DashboardShell({ session, children }: DashboardShellProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <div className="min-h-dvh bg-[#FCF9F5] text-[#1C1917]">
      <header className="sticky top-0 z-20 border-b border-[#E7DFD5] bg-[#FCF9F5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg text-sm font-bold tracking-tight text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#BE185D] text-white">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Adans Organizer</span>
            </Link>

            <nav
              aria-label="Navigasi Dashboard"
              className="flex flex-wrap items-center gap-1.5"
            >
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F4EDE4] px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:bg-[#E7DFD5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#BE185D]" aria-hidden="true" />
                <span>Undangan Saya</span>
              </Link>
              <Link
                href="/dashboard/addons"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#D6CBBF] hover:bg-[#F4EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#2D5A47]" aria-hidden="true" />
                <span>Produk &amp; Add-on</span>
              </Link>
              {session.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-[#FDF2F6] px-3.5 py-1.5 text-xs font-semibold text-[#BE185D] transition-colors hover:bg-[#FCE7F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Admin Console</span>
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD5] bg-white px-3 py-1.5 text-xs">
              <User className="h-3.5 w-3.5 text-[#57534E]" aria-hidden="true" />
              <span className="max-w-[160px] truncate font-medium text-[#1C1917]">
                {session.fullName || session.email}
              </span>
              {session.provider === "demo" ? (
                <Badge variant="sage" className="px-2 py-0 text-[10px]">
                  Demo
                </Badge>
              ) : null}
              {session.role === "admin" ? (
                <Badge variant="blush" className="px-2 py-0 text-[10px]">
                  Admin
                </Badge>
              ) : null}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
