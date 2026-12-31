"use client";

import type { Product } from "@adans/shared";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CustomConceptCard,
  TemplateCatalogCard,
} from "@/components/catalog/template-catalog-card";
import { cn } from "@/lib/utils";
import {
  DEFAULT_WHATSAPP_NUMBER,
  TEMPLATE_FILTER_CHIPS,
  buildWhatsAppConsultUrl,
  resolveTemplateCategory,
  type TemplateCategoryKey,
} from "./landing-data";
import {
  ScrollDepthReveal,
  ScrollVelocityDrift,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";

export interface InvitationShowcaseProps {
  templates: Product[];
  onSelectTemplate: (slug: string) => void;
  whatsappNumber?: string;
}

const LANDING_CURATED_LIMIT = 6;

const CATALOG_RIBBON_ITEMS = [
  "Adat Jawa Keraton",
  "Islami Elegan",
  "Nusantara Songket",
  "Taman Tropis Ubud",
  "Pelaminan Modern",
  "Resepsi Malam",
] as const;

export function InvitationShowcase({
  templates,
  onSelectTemplate,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: InvitationShowcaseProps) {
  const [activeCategory, setActiveCategory] =
    useState<TemplateCategoryKey>("all");

  const filteredTemplates = useMemo(() => {
    if (activeCategory === "all") return templates;
    return templates.filter(
      (template) => resolveTemplateCategory(template) === activeCategory
    );
  }, [templates, activeCategory]);

  // Keep the landing page crisp (2 clean rows of 3); full catalog lives at /katalog
  const displayedTemplates = useMemo(() => {
    if (
      activeCategory === "all" &&
      filteredTemplates.length > LANDING_CURATED_LIMIT
    ) {
      return filteredTemplates.slice(0, LANDING_CURATED_LIMIT);
    }
    return filteredTemplates;
  }, [activeCategory, filteredTemplates]);

  const hasMoreOnCatalog =
    activeCategory === "all" &&
    filteredTemplates.length > LANDING_CURATED_LIMIT;

  const customConsultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya tertarik konsultasi konsep undangan pernikahan custom."
  );

  const needsAtelierTile =
    displayedTemplates.length >= 2 && displayedTemplates.length % 3 === 2;

  const catalogLinkHref =
    activeCategory === "all"
      ? "/katalog"
      : `/katalog?kategori=${encodeURIComponent(activeCategory)}`;

  return (
    <section
      id="katalog"
      aria-label="Katalog Template Kurasi"
      className="scroll-mt-20 overflow-x-clip bg-[#FAF5EC] text-[#241B16]"
    >
      <ScrollVelocityDrift
        items={CATALOG_RIBBON_ITEMS}
        direction="left"
        bgColor="#EFE5D5"
        textColor="#6B4226"
        borderColor="rgba(142,60,43,0.18)"
      />
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-22 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-7 border-b border-[#241B16]/14 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-[640px]">
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#8E402E] uppercase">
              02 &mdash; Koleksi Pilihan
            </p>
            <h2 className="mt-3 font-serif text-[38px] leading-[1.04] font-medium tracking-[-0.02em] sm:text-[52px]">
              <TextMaskReveal>
                <span>
                  {templates.length} tema siap pakai untuk{" "}
                  <em className="font-normal text-[#7A283A] italic">
                    beragam adat
                  </em>{" "}
                  &amp; konsep acara.
                </span>
              </TextMaskReveal>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            <Link
              href={catalogLinkHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#7A283A]/45 bg-[#FFFFFF] px-4 py-2 font-editorial text-[12px] font-semibold whitespace-nowrap text-[#7A283A] transition-colors hover:border-[#7A283A] hover:bg-[#7A283A] hover:text-[#FAF3EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
            >
              <span>Buka Halaman Katalog</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
            </Link>

            <div
              role="group"
              aria-label="Filter kategori template"
              className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-6"
            >
              {TEMPLATE_FILTER_CHIPS.map((chip) => {
                const isSelected = activeCategory === chip.key;
                const label =
                  chip.key === "all"
                    ? `${chip.label} (${templates.length})`
                    : chip.label;

                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(chip.key)}
                    className={cn(
                      "cursor-pointer border-b-2 pb-2 font-editorial text-[12px] font-medium tracking-[0.03em] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF5EC] sm:text-[13px] sm:tracking-[0.04em]",
                      isSelected
                        ? "border-[#7A283A] text-[#241B16]"
                        : "border-transparent text-[#61554C] hover:text-[#241B16]"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {displayedTemplates.length > 0 ? (
          <>
            <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {displayedTemplates.map((template, index) => {
                const colIndex = index % 3;
                const colShiftY = colIndex === 1 ? 46 : colIndex === 2 ? 32 : 20;

                return (
                  <ScrollDepthReveal
                    key={template.id}
                    yFrom={colShiftY}
                    scaleFrom={0.94}
                    rotateXFrom={5}
                    minOpacity={0.55}
                    className="h-full"
                  >
                    <TemplateCatalogCard
                      template={template}
                      index={index}
                      ctaMode="pricing-anchor"
                      onSelectTemplate={onSelectTemplate}
                      enableParallax
                    />
                  </ScrollDepthReveal>
                );
              })}

              {needsAtelierTile ? (
                <ScrollDepthReveal
                  yFrom={34}
                  scaleFrom={0.95}
                  rotateXFrom={5}
                  minOpacity={0.55}
                  className="hidden h-full lg:block"
                >
                  <CustomConceptCard
                    indexNumber={displayedTemplates.length + 1}
                    consultUrl={customConsultUrl}
                    pricingHref="#harga"
                  />
                </ScrollDepthReveal>
              ) : null}
            </div>

            {/* Clear handoff banner to the dedicated full /katalog page */}
            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#241B16]/12 bg-[#FFFFFF] px-6 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <p className="font-lining font-editorial text-[13.5px] font-medium text-[#241B16]">
                  {hasMoreOnCatalog
                    ? `Menampilkan ${displayedTemplates.length} dari ${templates.length} tema kurasi unggulan.`
                    : `Menampilkan ${displayedTemplates.length} tema pada kategori ini.`}
                </p>
                <p className="mt-0.5 font-editorial text-[12.5px] text-[#6B5E54]">
                  Cari berdasarkan adat daerah, kata kunci, atau urutkan harga di halaman katalog lengkap.
                </p>
              </div>
              <Link
                href={catalogLinkHref}
                className="editorial-burgundy-btn inline-flex shrink-0 items-center gap-2 rounded-full border border-[#7A283A] bg-[#7A283A] px-6 py-3 font-editorial text-[12.5px] font-semibold whitespace-nowrap text-[#FAF3EA] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
              >
                <span>Lihat Semua Katalog ({templates.length})</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <div className="mt-12 border border-[#241B16]/14 bg-[#F0E6D8] px-6 py-16 text-center">
            <p className="font-serif text-[30px] font-medium text-[#241B16]">
              Belum ada template aktif untuk kategori ini.
            </p>
            <p className="mt-2 font-editorial text-sm text-[#5B5047]">
              Silakan kembali ke seluruh koleksi untuk melihat seluruh desain
              yang tersedia saat ini.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="mt-6 inline-flex cursor-pointer items-center rounded-full border border-[#241B16] px-6 py-2.5 font-editorial text-[13px] font-medium text-[#241B16] transition-colors hover:bg-[#241B16] hover:text-[#FAF5EC]"
            >
              Tampilkan Semua Template
            </button>
          </div>
        )}
      </div>

      <SectionCurveDivider
        variant="hairline"
        topColor="#FAF5EC"
        fillColor="#152232"
        strokeColor="rgba(226,193,122,0.42)"
      />
    </section>
  );
}
