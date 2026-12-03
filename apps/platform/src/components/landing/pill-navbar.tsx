"use client";

import { ArrowUpRight, HeartHandshake } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export function PillNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(14,15,12,0.08)] bg-white/92 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 sm:gap-4"
      >
        <a
          href="#top"
          className="inline-flex min-w-0 items-center gap-2 rounded-full py-1 pr-2 text-sm font-extrabold tracking-tight text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2 sm:gap-2.5 sm:text-base"
        >
          <span
            aria-hidden="true"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#9FE870] text-[#163300] shadow-sm transition-transform duration-200 hover:scale-105"
          >
            <HeartHandshake className="h-4 w-4" strokeWidth={2.3} />
          </span>
          <span className="truncate font-display text-[14.5px] font-extrabold tracking-[-0.03em] text-[#163300] sm:text-[17px]">
            Adans Organizer
          </span>
        </a>

        <div className="hidden items-center gap-1 rounded-full bg-[#F2F5F0] p-1 md:inline-flex">
          <a
            href="#top"
            className="rounded-full bg-[#163300] px-3.5 py-1.5 text-[13px] font-bold text-[#9FE870] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            Beranda
          </a>
          <a
            href="#katalog"
            className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[#3B4238] transition-colors hover:bg-white hover:text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            Katalog
          </a>
          <a
            href="#dasbor"
            className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[#3B4238] transition-colors hover:bg-white hover:text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            Dasbor
          </a>
          <a
            href="#harga"
            className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[#3B4238] transition-colors hover:bg-white hover:text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            Harga &amp; Add-on
          </a>
          <a
            href="#faq"
            className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[#3B4238] transition-colors hover:bg-white hover:text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            FAQ
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href="/login"
            className={buttonClasses(
              "ghost",
              "sm",
              "px-2 py-1.5 text-xs font-bold text-[#0E0F0C] sm:px-4 sm:py-2 sm:text-[13px]"
            )}
          >
            Masuk
          </Link>
          <Link
            href="/dashboard"
            className={buttonClasses(
              "primary",
              "sm",
              "gap-1.5 py-1 pr-1 pl-3 text-xs sm:gap-2.5 sm:py-1 sm:pr-1 sm:pl-4 sm:text-[13px]"
            )}
          >
            <span>Buat Undangan</span>
            <span
              aria-hidden="true"
              className="grid h-6 w-6 place-items-center rounded-full bg-[#163300] text-[#9FE870] sm:h-7 sm:w-7"
            >
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.3} />
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
