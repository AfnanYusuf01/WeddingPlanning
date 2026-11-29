"use client";

import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export function PillNavbar() {
  return (
    <header className="sticky top-0 z-30 bg-gradient-to-b from-[#FCF9F5]/95 via-[#FCF9F5]/85 to-transparent px-3 pt-3 pb-2 backdrop-blur-sm sm:px-6 sm:pt-4">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border border-[#E7DFD5] bg-white/95 px-3 py-2 shadow-[0_2px_8px_rgba(28,25,23,0.05)] sm:gap-4 sm:px-4"
      >
        <a
          href="#top"
          className="inline-flex min-w-0 items-center gap-2 rounded-full text-sm font-bold tracking-tight text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2 sm:gap-2.5 sm:text-[15px]"
        >
          <span
            aria-hidden="true"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-[#BE185D] to-[#E11D48] text-white sm:h-8 sm:w-8"
          >
            <HeartHandshake className="h-4 w-4" strokeWidth={2} />
          </span>
          <span className="truncate">Adans Organizer</span>
        </a>

        <div className="hidden items-center gap-1 md:inline-flex">
          <a
            href="#katalog"
            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition-colors hover:bg-[#F4EDE4] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Katalog
          </a>
          <a
            href="#dasbor"
            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition-colors hover:bg-[#F4EDE4] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Dasbor
          </a>
          <a
            href="#harga"
            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition-colors hover:bg-[#F4EDE4] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Harga &amp; Add-on
          </a>
          <a
            href="#faq"
            className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#57534E] transition-colors hover:bg-[#F4EDE4] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            FAQ
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/login"
            className={buttonClasses(
              "ghost",
              "sm",
              "px-2.5 py-1.5 text-xs sm:px-3.5 sm:py-2 sm:text-[13px]"
            )}
          >
            Masuk
          </Link>
          <Link
            href="/dashboard"
            className={buttonClasses(
              "primary",
              "sm",
              "px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-[13px]"
            )}
          >
            Buat Undangan
          </Link>
        </div>
      </nav>
    </header>
  );
}
