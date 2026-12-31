"use client";

import type { Product } from "@adans/shared";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageCircle,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import {
  DEFAULT_WHATSAPP_NUMBER,
  TEMPLATE_FILTER_CHIPS,
  buildWhatsAppConsultUrl,
  resolveTemplateCategory,
  resolveTemplateVisual,
  type TemplateCategoryKey,
} from "@/components/landing/landing-data";
import { cn, formatIdr } from "@/lib/utils";
import {
  DeviceViewportControls,
  ResizableIframeCanvas,
  useResponsiveViewport,
} from "./responsive-preview-stage";

export interface TemplatePreviewStudioProps {
  template: Product;
  allTemplates: Product[];
  invitationsOrigin: string;
  initialGuestName?: string;
}

const TEMPLATE_AMBIENCE: Record<
  string,
  { image: string; glow: string; bgTint: string; vibe: string }
> = {
  "modern-minimal": {
    image: "/images/invitations-3d/modern-minimal.jpg",
    glow: "rgba(232,216,184,0.28)",
    bgTint: "#171411",
    vibe: "Lengkung Gading & Anggrek Bulan",
  },
  "classic-paper": {
    image: "/images/invitations-3d/classic-paper.jpg",
    glow: "rgba(222,193,132,0.3)",
    bgTint: "#1D1610",
    vibe: "Gebyok Putih & Roncean Melati",
  },
  "floral-garden": {
    image: "/images/invitations-3d/tropical-garden.jpg",
    glow: "rgba(182,198,136,0.28)",
    bgTint: "#101E17",
    vibe: "Lorong Altar Taman Tropis Ubud",
  },
  "traditional-java": {
    image: "/images/invitations-3d/javanese-royal.jpg",
    glow: "rgba(217,178,104,0.32)",
    bgTint: "#1B110A",
    vibe: "Pendopo Joglo & Lentera Kuningan",
  },
  "luxurious-javanese": {
    image: "/images/invitations-3d/luxurious-javanese.jpg",
    glow: "rgba(222,192,125,0.3)",
    bgTint: "#131C20",
    vibe: "Porselen Putih & Emas Surakarta",
  },
  "seri-kesuma": {
    image: "/images/invitations-3d/nusantara-heritage.jpg",
    glow: "rgba(224,184,112,0.3)",
    bgTint: "#23120F",
    vibe: "Gerbang Songket & Rumah Gadang",
  },
  "romantic-gothic": {
    image: "/images/invitations-3d/romantic-gothic.jpg",
    glow: "rgba(164,54,76,0.34)",
    bgTint: "#120B0E",
    vibe: "Joglo–Bali Malam & Cahaya Lilin",
  },
  lovelisse: {
    image: "/images/invitations-3d/lovelisse.jpg",
    glow: "rgba(231,203,181,0.3)",
    bgTint: "#211418",
    vibe: "Pelaminan Blush Pearl & Kristal",
  },
};

const INCLUDED_HIGHLIGHTS = [
  "Pintu pembuka 3D interaktif",
  "Nama tamu personal via ?to=",
  "RSVP, doa restu & amplop digital",
  "Peta lokasi Google Maps & galeri",
  "Aktif 1 tahun penuh tanpa batas tamu",
] as const;

const THEMES_PER_PAGE = 4;

export function TemplatePreviewStudio({
  template,
  allTemplates,
  invitationsOrigin,
  initialGuestName = "",
}: TemplatePreviewStudioProps) {
  const router = useRouter();
  const templateSelectId = useId();
  const guestInputId = useId();
  const pillStripRef = useRef<HTMLDivElement | null>(null);
  const viewportController = useResponsiveViewport();

  const [guestName, setGuestName] = useState(initialGuestName);
  const [copied, setCopied] = useState(false);
  const [quickCategory, setQuickCategory] =
    useState<TemplateCategoryKey>("all");

  const filteredQuickTemplates = useMemo(() => {
    if (quickCategory === "all") return allTemplates;
    return allTemplates.filter(
      (item) => resolveTemplateCategory(item) === quickCategory
    );
  }, [allTemplates, quickCategory]);

  const activeTemplateIndex = Math.max(
    0,
    allTemplates.findIndex((item) => item.slug === template.slug)
  );
  const totalQuickPages = Math.max(
    1,
    Math.ceil(filteredQuickTemplates.length / THEMES_PER_PAGE)
  );
  const [quickPage, setQuickPage] = useState(() =>
    Math.floor(activeTemplateIndex / THEMES_PER_PAGE)
  );
  const clampedQuickPage = Math.min(quickPage, totalQuickPages - 1);
  const visibleThemes = filteredQuickTemplates.slice(
    clampedQuickPage * THEMES_PER_PAGE,
    (clampedQuickPage + 1) * THEMES_PER_PAGE
  );

  function handleSelectCategory(key: TemplateCategoryKey) {
    setQuickCategory(key);
    setQuickPage(0);
  }

  function scrollCategoryPills(delta: number) {
    pillStripRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  const catalogQuickHref =
    quickCategory === "all"
      ? "/katalog"
      : `/katalog?kategori=${encodeURIComponent(quickCategory)}`;

  const normalizedOrigin = invitationsOrigin.replace(/\/$/, "");
  const trimmedGuest = guestName.trim();
  const queryString = trimmedGuest
    ? `?to=${encodeURIComponent(trimmedGuest)}`
    : "";
  const rawPreviewUrl = `${normalizedOrigin}/preview/${encodeURIComponent(template.slug)}${queryString}`;
  const dashboardHref = `/dashboard?template=${encodeURIComponent(template.slug)}`;

  const ambience = TEMPLATE_AMBIENCE[template.slug] ?? {
    image: "/images/invitations-3d/modern-minimal.jpg",
    glow: "rgba(226,193,122,0.28)",
    bgTint: "#16110E",
    vibe: "Undangan Pernikahan Digital 3D",
  };
  const visual = resolveTemplateVisual(template);
  const consultUrl = buildWhatsAppConsultUrl(
    DEFAULT_WHATSAPP_NUMBER,
    `Halo Adans Organizer, saya sedang mencoba preview tema ${template.name} dan ingin berkonsultasi.`
  );

  // Show editorial side showcase strictly on wide desktop while in phone preview mode
  const showSideRail =
    !viewportController.isFullDesktop &&
    viewportController.numericDisplayWidth <= 480;

  async function handleCopyShareLink() {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/preview/${encodeURIComponent(template.slug)}${queryString}`
        : `/preview/${encodeURIComponent(template.slug)}${queryString}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <div
      className="relative flex min-h-dvh flex-col overflow-x-clip text-[#FAF3EA] lg:h-dvh lg:overflow-hidden"
      style={{ backgroundColor: ambience.bgTint }}
    >
      {/* Rich full-bleed atmospheric showroom backdrop matching active template */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={ambience.image}
          alt=""
          className="h-full w-full scale-105 object-cover opacity-26 blur-md"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(56% 58% at 54% 48%, ${ambience.glow}, transparent 74%), linear-gradient(180deg, rgba(16,12,10,0.72) 0%, rgba(12,9,8,0.88) 100%)`,
          }}
        />
        {/* Delicate architectural hairline drafting grid */}
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #E2C17A 1px, transparent 1px), linear-gradient(to bottom, #E2C17A 1px, transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
      </div>

      {/* Compact Editorial Top Toolbar — Guaranteed Single Line on Desktop 1440px */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-[#E2C17A]/20 bg-[#140F0D]/88 px-3 py-2 backdrop-blur-md sm:px-4">
        <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-1.5 xl:flex-nowrap xl:gap-2">
          {/* Group 1: Back + Template Switcher */}
          <div className="flex min-w-0 shrink-0 items-center gap-2">
            <Link
              href="/katalog"
              aria-label="Kembali ke Katalog"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[#FAF3EA]/18 bg-[#221A15] px-2.5 font-editorial text-[11.5px] font-medium text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Koleksi</span>
            </Link>

            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-[#E2C17A]/22 sm:inline-block"
            />

            {allTemplates.length > 0 ? (
              <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-[#E2C17A]/26 bg-[#1F1713] px-2.5 py-1">
                <img
                  src={ambience.image}
                  alt=""
                  width={20}
                  height={20}
                  className="hidden h-5 w-5 shrink-0 rounded-full border border-[#E2C17A]/40 object-cover sm:block"
                />
                <label htmlFor={templateSelectId} className="sr-only">
                  Pilih Template preview
                </label>
                <select
                  id={templateSelectId}
                  aria-label="Pilih Template preview"
                  value={template.slug}
                  onChange={(event) => {
                    router.push(
                      `/preview/${encodeURIComponent(event.target.value)}${queryString}`
                    );
                  }}
                  className="max-w-[235px] cursor-pointer truncate bg-transparent font-editorial text-[12px] font-semibold text-[#FAF3EA] focus-visible:outline-none sm:max-w-[175px] 2xl:max-w-[210px] [&>option]:bg-[#1B1511] [&>option]:text-[#FAF3EA]"
                >
                  {allTemplates.map((item) => (
                    <option key={item.id} value={item.slug}>
                      {item.name} ({formatIdr(item.price)})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="rounded-full border border-[#E2C17A]/32 bg-[#231A15] px-3 py-1 font-editorial text-xs font-semibold text-[#E2C17A]">
                {template.name}
              </span>
            )}
          </div>

          {/* Group 2: Device Switcher, Width Slider & Reset */}
          <DeviceViewportControls controller={viewportController} />

          {/* Group 3: Guest Sim, Share, Fullscreen & Primary CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#FAF3EA]/14 bg-[#231B16] px-2.5 py-1 xl:inline-flex">
              <UserRound
                className="h-3.5 w-3.5 text-[#E2C17A]"
                aria-hidden="true"
              />
              <label htmlFor={guestInputId} className="sr-only">
                Simulasi nama tamu (?to=)
              </label>
              <input
                id={guestInputId}
                type="text"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                placeholder="Nama tamu..."
                className="w-28 bg-transparent font-editorial text-[11.5px] font-medium text-[#FAF3EA] placeholder:text-[#A99D90] focus-visible:outline-none 2xl:w-36"
              />
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label="Salin link preview"
              title="Salin link preview"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#FAF3EA]/18 bg-[#221A15] px-2.5 font-editorial text-[11.5px] font-medium text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#7AE0A8]" aria-hidden="true" />
                  <span className="hidden sm:inline text-[#D8F6E5]">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Salin</span>
                </>
              )}
            </button>

            <a
              href={rawPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Layar Penuh"
              title="Buka preview penuh tanpa toolbar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF3EA]/18 bg-[#221A15] text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <Link
              href={dashboardHref}
              className="editorial-burgundy-btn inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E2C17A]/70 bg-[#7A283A] px-3.5 font-editorial text-[12px] font-semibold whitespace-nowrap text-[#FAF3EA] shadow-[0_10px_24px_-10px_rgba(122,40,58,0.85)] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
            >
              <span>Gunakan Template</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Balanced Showroom Canvas */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left Editorial Theme Showcase Panel (only visible on wide desktop in phone mode) */}
        {showSideRail ? (
          <aside
            aria-label="Informasi template"
            className="hidden w-[330px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#E2C17A]/14 bg-[#140F0D]/55 p-5 backdrop-blur-sm xl:flex 2xl:w-[368px] 2xl:p-7"
          >
            <div>
              <p className="inline-flex items-center gap-1.5 font-editorial text-[10px] font-semibold tracking-[0.22em] text-[#E2C17A] uppercase">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{visual.badge}</span>
              </p>

              <h1 className="mt-2 font-serif text-[34px] leading-[1.04] font-medium text-[#FAF3EA] 2xl:text-[38px]">
                {template.name}
              </h1>

              <p className="mt-0.5 font-editorial text-[11px] font-medium text-[#E2C17A]/90">
                {ambience.vibe}
              </p>

              <p className="mt-2.5 line-clamp-3 font-editorial text-[12.5px] leading-[1.6] text-[#D8CEC0]">
                {template.description}
              </p>

              <div className="mt-3.5 flex items-baseline gap-2 border-y border-[#E2C17A]/18 py-2.5">
                <span className="font-lining font-serif text-[28px] leading-none font-medium text-[#FAF3EA] tabular-nums 2xl:text-[32px]">
                  {formatIdr(template.price)}
                </span>
                <span className="font-editorial text-[11px] text-[#BFB3A5]">
                  / aktif 1 thn &middot; tanpa batas tamu
                </span>
              </div>

              <ul className="mt-3 space-y-1.5">
                {INCLUDED_HIGHLIGHTS.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-editorial text-[11.5px] text-[#E4DAD0]"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E2C17A]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>
                      {idx === 0 && template.slug === "classic-paper"
                        ? "Amplop segel lilin 3D interaktif"
                        : item}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Category-Filtered Quick Theme Switcher (pure thumbnails, scrollable category pills) */}
              {allTemplates.length > 1 ? (
                <div className="mt-4 border-t border-[#E2C17A]/14 pt-3.5">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <p className="font-editorial text-[10px] font-medium tracking-[0.2em] text-[#BFB3A5] uppercase">
                      Ganti Tema Cepat
                    </p>
                    {totalQuickPages > 1 ? (
                      <div className="flex items-center gap-1">
                        <span
                          data-testid="theme-nav-page-readout"
                          className="font-lining mr-0.5 font-editorial text-[10px] text-[#BFB3A5] tabular-nums"
                        >
                          {clampedQuickPage + 1}/{totalQuickPages}
                        </span>
                        <button
                          type="button"
                          aria-label="Halaman tema sebelumnya"
                          onClick={() =>
                            setQuickPage(
                              (prev) =>
                                (prev - 1 + totalQuickPages) % totalQuickPages
                            )
                          }
                          className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border border-[#E2C17A]/30 bg-[#1D1612] text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                        >
                          <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Halaman tema berikutnya"
                          onClick={() =>
                            setQuickPage((prev) => (prev + 1) % totalQuickPages)
                          }
                          className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border border-[#E2C17A]/30 bg-[#1D1612] text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                        >
                          <ChevronRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {/* Scrollable Category Pill Navbar with pinned Left & Right arrow buttons */}
                  <div className="mb-2.5 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Geser kategori ke kiri"
                      onClick={() => scrollCategoryPills(-140)}
                      className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border border-[#E2C17A]/30 bg-[#1D1612] text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                    >
                      <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                    </button>

                    <div
                      ref={pillStripRef}
                      role="group"
                      aria-label="Filter kategori tema cepat"
                      className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto scroll-smooth"
                    >
                      {TEMPLATE_FILTER_CHIPS.map((chip) => {
                        const selected = quickCategory === chip.key;
                        return (
                          <button
                            key={chip.key}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => handleSelectCategory(chip.key)}
                            className={cn(
                              "shrink-0 cursor-pointer rounded-full border px-2.5 py-1 font-editorial text-[10.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]",
                              selected
                                ? "border-[#E2C17A] bg-[#E2C17A] font-semibold text-[#140F0D]"
                                : "border-[#FAF3EA]/18 bg-[#1D1612]/80 text-[#D8CEC0] hover:border-[#E2C17A]/70 hover:text-[#FAF3EA]"
                            )}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      aria-label="Geser kategori ke kanan"
                      onClick={() => scrollCategoryPills(140)}
                      className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-full border border-[#E2C17A]/30 bg-[#1D1612] text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                    >
                      <ChevronRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>

                  {visibleThemes.length > 0 ? (
                    <div
                      role="group"
                      aria-label="Daftar tema cepat"
                      className="grid grid-cols-4 gap-1.5"
                    >
                      {visibleThemes.map((item) => {
                        const active = item.slug === template.slug;
                        const thumb =
                          TEMPLATE_AMBIENCE[item.slug]?.image ??
                          "/images/invitations-3d/modern-minimal.jpg";
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-current={active ? "true" : undefined}
                            onClick={() =>
                              router.push(
                                `/preview/${encodeURIComponent(item.slug)}${queryString}`
                              )
                            }
                            title={item.name}
                            aria-label={`Lihat tema ${item.name}`}
                            className={cn(
                              "group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]",
                              active
                                ? "border-[#E2C17A] ring-2 ring-[#E2C17A]/35"
                                : "border-[#FAF3EA]/18 opacity-75 hover:border-[#E2C17A]/70 hover:opacity-100"
                            )}
                          >
                            <img
                              src={thumb}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-[#FAF3EA]/12 bg-[#1D1612]/60 px-3 py-4 text-center font-editorial text-[11px] text-[#BFB3A5]">
                      Belum ada tema di kategori ini.
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="font-lining font-editorial text-[10.5px] text-[#BFB3A5] tabular-nums">
                      {filteredQuickTemplates.length} tema
                    </span>
                    <Link
                      href={catalogQuickHref}
                      className="font-editorial text-[10.5px] font-medium text-[#E2C17A] underline underline-offset-4 hover:text-[#FAF3EA]"
                    >
                      Lihat semua ({allTemplates.length})
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-4 space-y-2 border-t border-[#E2C17A]/16 pt-3.5">
              <Link
                href={dashboardHref}
                className="editorial-burgundy-btn flex w-full items-center justify-center gap-2 rounded-full border border-[#E2C17A]/70 bg-[#7A283A] px-4 py-2.5 font-editorial text-[12.5px] font-semibold text-[#FAF3EA] transition-colors hover:bg-[#611E2D]"
              >
                <span>Buat Draft Gratis</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#FAF3EA]/22 bg-[#1D1612]/80 px-4 py-2 font-editorial text-[12px] font-medium text-[#E9DFD2] transition-colors hover:border-[#E2C17A] hover:text-[#E2C17A]"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#E2C17A]" aria-hidden="true" />
                <span>Konsultasi via WhatsApp</span>
              </a>
              <p className="text-center font-editorial text-[10.5px] leading-snug text-[#B3A698]">
                {template.slug === "classic-paper"
                  ? 'Klik "Buka Undangan" untuk membuka amplop segel lilin.'
                  : 'Klik "Buka Undangan" di dalam layar untuk melihat pintu 3D.'}
              </p>
            </div>
          </aside>
        ) : null}

        {/* Centered Prominent Interactive Device Stage */}
        <ResizableIframeCanvas
          src={rawPreviewUrl}
          title={`Live Preview ${template.name}`}
          controller={viewportController}
          variant="studio"
          ambientImage={ambience.image}
          ambientGlow={ambience.glow}
          className="flex-1"
        />
      </main>
    </div>
  );
}
