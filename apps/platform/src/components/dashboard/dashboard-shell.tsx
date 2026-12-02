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
    <div className="min-h-dvh bg-[#F2F5F0] text-[#0E0F0C]">
      <header className="sticky top-0 z-20 border-b border-[rgba(14,15,12,0.1)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-4">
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

            <nav
              aria-label="Navigasi Dashboard"
              className="flex flex-wrap items-center gap-1.5"
            >
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-3.5 py-1.5 text-xs font-bold text-[#163300] transition-colors hover:bg-[#8ADD5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[#163300]" aria-hidden="true" />
                <span>Undangan Saya</span>
              </Link>
              <Link
                href="/dashboard/addons"
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(14,15,12,0.14)] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0E0F0C] transition-colors hover:border-[#163300] hover:bg-[#E8EBE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#163300]" aria-hidden="true" />
                <span>Produk &amp; Add-on</span>
              </Link>
              {session.role === "admin" ? (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#163300] bg-[#163300] px-3.5 py-1.5 text-xs font-bold text-[#9FE870] transition-colors hover:bg-[#1F4700] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Admin Console</span>
                </Link>
              ) : null}
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0] px-3 py-1.5 text-xs">
              <User className="h-3.5 w-3.5 text-[#3B4238]" aria-hidden="true" />
              <span className="max-w-[160px] truncate font-semibold text-[#0E0F0C]">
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
