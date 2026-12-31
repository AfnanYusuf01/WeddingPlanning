"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { EDITORIAL_EASE, ScrollProgressRail } from "./motion-primitives";

export interface EditorialNavbarProps {
  basePath?: string;
  activeNav?: "katalog";
}

function buildNavLinks(basePath: string) {
  return [
    { href: `${basePath}#video-preview`, label: "Demo 3D", key: "demo" },
    { href: "/katalog", label: "Katalog", key: "katalog" },
    { href: `${basePath}#fitur`, label: "Fitur", key: "fitur" },
    { href: `${basePath}#cara-kerja`, label: "Cara Kerja", key: "cara-kerja" },
    { href: `${basePath}#harga`, label: "Harga", key: "harga" },
    { href: `${basePath}#faq`, label: "FAQ", key: "faq" },
  ] as const;
}

export function BrandMonogram({ inverted = false }: { inverted?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-8 w-8 shrink-0 place-items-center border font-serif text-[18px] leading-none font-medium italic",
        inverted
          ? "border-[#B69A72]/70 text-[#F6F1E9]"
          : "border-[#292421]/30 text-[#292421]"
      )}
    >
      A
    </span>
  );
}

export function EditorialNavbar({
  basePath = "",
  activeNav,
}: EditorialNavbarProps = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const navLinks = buildNavLinks(basePath);

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.62, delay: 0.06, ease: EDITORIAL_EASE }}
      className="sticky top-0 z-40 border-b border-[#D8B872]/22 bg-[#16110E]/92 text-[#F8F1E6] backdrop-blur-md"
    >
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-[70px] max-w-[1320px] items-center justify-between gap-4 px-5 sm:h-[76px] sm:px-8 lg:px-12"
      >
        <Link
          href={basePath ? "/" : "#top"}
          className="inline-flex min-w-0 items-center gap-3 text-[#F8F1E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E]"
        >
          <BrandMonogram inverted />
          <span className="truncate font-serif text-[22px] font-medium tracking-[-0.01em] text-[#F8F1E6] sm:text-[24px]">
            Adans Organizer
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "font-editorial text-[12.5px] font-medium tracking-[0.04em] transition-colors duration-200 hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E]",
                  isActive ? "text-[#E7C882]" : "text-[#D8CEC0]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-6 sm:flex">
          <Link
            href="/login"
            className="font-editorial text-[12.5px] font-medium tracking-[0.04em] text-[#F8F1E6] transition-colors hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E]"
          >
            Masuk
          </Link>
          <Link
            href="/dashboard"
            className="editorial-burgundy-btn inline-flex items-center gap-2 rounded-full border border-[#E2C17A]/65 bg-[#7A283A] px-5 py-2.5 font-editorial text-[12.5px] font-medium tracking-[0.03em] text-[#FAF3EC] transition-colors duration-200 hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E]"
          >
            <span>Buat Undangan</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2.5 sm:hidden">
          <Link
            href="/dashboard"
            className="editorial-burgundy-btn inline-flex items-center rounded-full border border-[#E2C17A]/60 bg-[#7A283A] px-3.5 py-1.5 font-editorial text-[12px] font-medium text-[#FAF3EC]"
          >
            Mulai
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="grid h-9 w-9 cursor-pointer place-items-center border border-[#E2C17A]/40 text-[#F8F1E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
          >
            {menuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#D8B872]/20 bg-[#1B1511] px-5 py-4 sm:hidden"
        >
          <div className="flex flex-col divide-y divide-[#F6F1E9]/10">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "py-3 font-editorial text-sm font-medium",
                  activeNav === item.key ? "text-[#E7C882]" : "text-[#F8F1E6]"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="py-3 font-editorial text-sm font-medium text-[#E7C882]"
            >
              Masuk ke Akun
            </Link>
          </div>
        </div>
      ) : null}
      <ScrollProgressRail />
    </motion.header>
  );
}
