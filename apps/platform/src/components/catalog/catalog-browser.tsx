"use client";

import type { Product } from "@adans/shared";
import {
  ArrowUpRight,
  ChevronRight,
  MessageCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { BrandMonogram, EditorialNavbar } from "@/components/landing/editorial-navbar";
import {
  DEFAULT_WHATSAPP_NUMBER,
  TEMPLATE_FILTER_CHIPS,
  buildWhatsAppConsultUrl,
  resolveTemplateCategory,
  resolveTemplateVisual,
  type TemplateCategoryKey,
} from "@/components/landing/landing-data";
import {
  SectionCurveDivider,
  TextMaskReveal,
} from "@/components/landing/motion-primitives";
import { cn } from "@/lib/utils";
import {
  CustomConceptCard,
  TemplateCatalogCard,
} from "./template-catalog-card";

export type CatalogSortKey = "curated" | "price-asc" | "price-desc" | "name-asc";

export interface CatalogBrowserProps {
  templates: Product[];
  whatsappNumber?: string;
  initialCategory?: string;
  initialQuery?: string;
  initialSort?: string;
}

const VALID_CATEGORIES = new Set<TemplateCategoryKey>(
  TEMPLATE_FILTER_CHIPS.map((c) => c.key)
);

const VALID_SORTS = new Set<CatalogSortKey>([
  "curated",
  "price-asc",
  "price-desc",
  "name-asc",
]);

function normalizeCategory(raw?: string): TemplateCategoryKey {
  const lower = (raw ?? "").trim().toLowerCase() as TemplateCategoryKey;
  return VALID_CATEGORIES.has(lower) ? lower : "all";
}

function normalizeSort(raw?: string): CatalogSortKey {
  const lower = (raw ?? "").trim().toLowerCase() as CatalogSortKey;
  return VALID_SORTS.has(lower) ? lower : "curated";
}

export function CatalogBrowser({
  templates,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
  initialCategory,
  initialQuery = "",
  initialSort,
}: CatalogBrowserProps) {
  const searchInputId = useId();
  const sortSelectId = useId();

  const [activeCategory, setActiveCategory] = useState<TemplateCategoryKey>(
    () => normalizeCategory(initialCategory)
  );
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<CatalogSortKey>(() =>
    normalizeSort(initialSort)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("kategori", activeCategory);
    if (query.trim()) params.set("q", query.trim());
    if (sortBy !== "curated") params.set("urut", sortBy);
    const qs = params.toString();
    const target = qs ? `/katalog?${qs}` : "/katalog";
    window.history.replaceState(null, "", target);
  }, [activeCategory, query, sortBy]);

  const categoryCounts = useMemo(() => {
    const counts: Record<TemplateCategoryKey, number> = {
      all: templates.length,
      vintage: 0,
      botanical: 0,
      minimalist: 0,
      glamour: 0,
    };
    for (const template of templates) {
      const cat = resolveTemplateCategory(template);
      counts[cat] += 1;
    }
    return counts;
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = templates.filter((template) => {
      if (
        activeCategory !== "all" &&
        resolveTemplateCategory(template) !== activeCategory
      ) {
        return false;
      }
      if (!q) return true;
      const visual = resolveTemplateVisual(template);
      const tagline =
        typeof template.metadata.tagline === "string"
          ? template.metadata.tagline
          : "";
      const haystack = [
        template.name,
        template.slug,
        template.description ?? "",
        visual.badge,
        visual.venueLine,
        tagline,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "id"));
    }
    return list;
  }, [templates, activeCategory, query, sortBy]);

  const hasActiveFilter =
    activeCategory !== "all" || query.trim().length > 0 || sortBy !== "curated";

  const customConsultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya sedang melihat halaman katalog undangan dan ingin berkonsultasi mengenai tema custom."
  );

  const showConsultTile =
    filteredTemplates.length > 0 && filteredTemplates.length % 3 === 2;

  function handleReset() {
    setActiveCategory("all");
    setQuery("");
    setSortBy("curated");
  }

  return (
    <div className="font-editorial min-h-dvh overflow-x-clip bg-[#FAF5EC] text-[#241B16]">
      <EditorialNavbar basePath="/" activeNav="katalog" />

      <main>
        {/* Editorial Dark Header Band */}
        <section
          aria-label="Header Katalog Undangan"
          className="relative overflow-hidden bg-[#140F0C] text-[#FAF3EA]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(54% 72% at 84% 28%, rgba(226,193,122,0.18), transparent 72%)",
            }}
          />
          <div className="relative z-10 mx-auto max-w-[1320px] px-5 pt-10 pb-12 sm:px-8 sm:pt-14 sm:pb-16 lg:px-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-editorial text-[12px] text-[#C8BEB0]"
            >
              <Link
                href="/"
                className="transition-colors hover:text-[#E7C882]"
              >
                Beranda
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              <span className="font-medium text-[#E7C882]">
                Katalog Undangan
              </span>
            </nav>

            <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-[700px]">
                <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
                  Katalog Lengkap &middot; {templates.length} Tema Aktif
                </p>
                <h1 className="mt-3 font-serif text-[42px] leading-[1.0] font-medium tracking-[-0.025em] sm:text-[58px] lg:text-[64px]">
                  <TextMaskReveal immediate>
                    <span>
                      Temukan undangan digital 3D{" "}
                      <em className="font-normal text-[#E7C882] italic">
                        paling cocok
                      </em>{" "}
                      untuk acara Anda.
                    </span>
                  </TextMaskReveal>
                </h1>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
                <a
                  href={customConsultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E7C882]/55 bg-[#1D1612] px-5 py-3 font-editorial text-[12.5px] font-medium text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:bg-[#7A283A]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E7C882]" strokeWidth={1.6} aria-hidden="true" />
                  <span>Tanya Tema Custom</span>
                </a>
                <Link
                  href="/dashboard"
                  className="editorial-burgundy-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E7C882]/65 bg-[#7A283A] px-5 py-3 font-editorial text-[12.5px] font-medium text-[#FAF3EA] transition-colors hover:bg-[#611E2D]"
                >
                  <span>Buat Draft Gratis</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <SectionCurveDivider
            variant="javanese-crown"
            topColor="transparent"
            fillColor="#FAF5EC"
            strokeColor="rgba(226,193,122,0.45)"
          />
        </section>

        {/* Interactive Filter, Search & Product Grid */}
        <section
          aria-label="Daftar Seluruh Template Undangan"
          className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-8 sm:pt-10 sm:pb-24 lg:px-12"
        >
          {/* Search + Sort + Category Filter Ledger */}
          <div className="rounded-2xl border border-[#241B16]/12 bg-[#FFFFFF] p-4 shadow-[0_14px_34px_-28px_rgba(36,27,22,0.22)] sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <label
                htmlFor={searchInputId}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-[#241B16]/14 bg-[#FAF5EC] px-3.5 py-2.5 focus-within:border-[#7A283A]"
              >
                <Search className="h-4 w-4 shrink-0 text-[#6B5E54]" aria-hidden="true" />
                <input
                  id={searchInputId}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Cari tema undangan"
                  placeholder="Cari nama tema, adat, atau kota (mis. Jawa, Ubud, Songket)..."
                  className="min-w-0 flex-1 bg-transparent font-editorial text-[13.5px] text-[#241B16] placeholder:text-[#7C6E63] focus-visible:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="Hapus pencarian"
                    onClick={() => setQuery("")}
                    className="grid h-5 w-5 cursor-pointer place-items-center rounded-full text-[#6B5E54] hover:bg-[#241B16]/10 hover:text-[#241B16]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </label>

              <div className="flex items-center gap-2.5 sm:shrink-0">
                <label
                  htmlFor={sortSelectId}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#241B16]/14 bg-[#FAF5EC] px-3 py-2.5 font-editorial text-[12.5px] text-[#4B3F36]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#7A283A]" aria-hidden="true" />
                  <span className="sr-only">Urutkan katalog</span>
                  <select
                    id={sortSelectId}
                    aria-label="Urutkan katalog"
                    value={sortBy}
                    onChange={(event) =>
                      setSortBy(normalizeSort(event.target.value))
                    }
                    className="cursor-pointer bg-transparent font-medium text-[#241B16] focus-visible:outline-none"
                  >
                    <option value="curated">Urutan Kurasi</option>
                    <option value="price-asc">Harga Terendah</option>
                    <option value="price-desc">Harga Tertinggi</option>
                    <option value="name-asc">Nama A–Z</option>
                  </select>
                </label>

                {hasActiveFilter ? (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="cursor-pointer rounded-xl border border-[#7A283A]/30 px-3 py-2.5 font-editorial text-[12px] font-medium whitespace-nowrap text-[#7A283A] transition-colors hover:bg-[#7A283A] hover:text-[#FAF3EA]"
                  >
                    Reset
                  </button>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex flex-col justify-between gap-3 border-t border-[#241B16]/10 pt-4 sm:flex-row sm:items-center">
              <div
                role="group"
                aria-label="Filter kategori katalog"
                className="flex flex-wrap gap-2"
              >
                {TEMPLATE_FILTER_CHIPS.map((chip) => {
                  const count = categoryCounts[chip.key];
                  const isSelected = activeCategory === chip.key;
                  return (
                    <button
                      key={chip.key}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setActiveCategory(chip.key)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-editorial text-[12px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]",
                        isSelected
                          ? "border-[#241B16] bg-[#241B16] text-[#FAF5EC]"
                          : "border-[#241B16]/16 bg-[#FAF5EC] text-[#4A3F37] hover:border-[#7A283A] hover:text-[#241B16]"
                      )}
                    >
                      <span>{chip.label}</span>{" "}
                      <span
                        className={cn(
                          "font-lining text-[11px] tabular-nums",
                          isSelected ? "text-[#E7C882]" : "text-[#7A6C60]"
                        )}
                      >
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              <p
                role="status"
                aria-live="polite"
                className="font-lining shrink-0 font-editorial text-[12.5px] text-[#5B5047] tabular-nums"
              >
                Menampilkan <strong className="text-[#241B16]">{filteredTemplates.length}</strong> dari {templates.length} tema
              </p>
            </div>
          </div>

          {/* Product Grid */}
          {filteredTemplates.length > 0 ? (
            <>
              <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {filteredTemplates.map((template, index) => (
                  <TemplateCatalogCard
                    key={template.id}
                    template={template}
                    index={index}
                    ctaMode="dashboard"
                  />
                ))}

                {showConsultTile ? (
                  <div className="hidden h-full lg:block">
                    <CustomConceptCard
                      indexNumber={filteredTemplates.length + 1}
                      consultUrl={customConsultUrl}
                      pricingHref="/#harga"
                    />
                  </div>
                ) : null}
              </div>

              {/* Custom Concept Banner when grid doesn't show the inline consult tile */}
              <div
                className={cn(
                  "mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#E7C882]/40 bg-[#143328] p-7 text-[#FAF3EA] sm:flex-row sm:items-center sm:p-9",
                  showConsultTile ? "lg:hidden" : "flex"
                )}
              >
                <div className="max-w-[600px]">
                  <p className="font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
                    Konsep Khusus &amp; Jasa Terima Beres
                  </p>
                  <h2 className="mt-2 font-serif text-[28px] leading-tight font-medium sm:text-[34px]">
                    Belum menemukan nuansa adat atau warna yang dicari?
                  </h2>
                  <p className="mt-2 font-editorial text-[13.5px] leading-relaxed text-[#D7E4DC]">
                    Ceritakan konsep acara Anda. Tim kami bisa menyiapkan tema
                    khusus atau membantu mengisi seluruh data undangan melalui
                    WhatsApp.
                  </p>
                </div>

                <a
                  href={customConsultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#E7C882] bg-[#E7C882] px-6 py-3.5 font-editorial text-[13px] font-semibold text-[#143328] transition-colors hover:bg-[#D5B267]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  <span>Konsultasi via WhatsApp</span>
                </a>
              </div>
            </>
          ) : (
            <div className="mt-10 rounded-2xl border border-[#241B16]/14 bg-[#F0E6D8] px-6 py-16 text-center">
              <p className="font-serif text-[30px] font-medium text-[#241B16]">
                Tidak ada tema yang cocok dengan filter ini.
              </p>
              <p className="mt-2 font-editorial text-sm text-[#5B5047]">
                Coba kata kunci lain atau tampilkan seluruh koleksi undangan
                yang tersedia.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex cursor-pointer items-center rounded-full border border-[#241B16] px-6 py-2.5 font-editorial text-[13px] font-medium text-[#241B16] transition-colors hover:bg-[#241B16] hover:text-[#FAF5EC]"
              >
                Tampilkan Semua Template
              </button>
            </div>
          )}

          {/* Reassurance Bar */}
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-[#241B16]/12 bg-[#FFFFFF] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-editorial text-[12.5px] text-[#4A3E36]">
              <span className="inline-flex items-center gap-2 font-medium text-[#241B16]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#7A283A]" strokeWidth={1.6} aria-hidden="true" />
                <span>Draft gratis sebelum bayar</span>
              </span>
              <span>Aktif 1 tahun penuh tanpa batas tamu</span>
              <span>Pembayaran resmi Midtrans Snap</span>
            </div>
            <Link
              href="/#harga"
              className="shrink-0 font-editorial text-[12.5px] font-semibold text-[#7A283A] underline underline-offset-4 hover:text-[#241B16]"
            >
              Lihat rincian harga &amp; add-on
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#F6F1E9]/10 bg-[#1F1B18] px-5 py-12 text-[13px] text-[#C9C0B5] sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <BrandMonogram inverted />
            <div>
              <strong className="block font-serif text-[20px] font-medium text-[#F6F1E9]">
                Adans Organizer
              </strong>
              <span className="font-editorial text-[12px] text-[#C9C0B5]/80">
                Studio undangan pernikahan digital 3D Indonesia.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-editorial text-[12.5px]">
            <Link href="/" className="hover:text-[#F6F1E9]">
              Beranda
            </Link>
            <Link href="/#video-preview" className="hover:text-[#F6F1E9]">
              Demo 3D
            </Link>
            <Link href="/#harga" className="hover:text-[#F6F1E9]">
              Harga
            </Link>
            <Link href="/dashboard" className="hover:text-[#F6F1E9]">
              Dasbor
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
