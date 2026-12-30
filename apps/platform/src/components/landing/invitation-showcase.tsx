"use client";

import type { Product } from "@adans/shared";
import { ArrowUpRight, Eye, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn, formatIdr } from "@/lib/utils";
import {
  DEFAULT_WHATSAPP_NUMBER,
  TEMPLATE_FILTER_CHIPS,
  buildWhatsAppConsultUrl,
  resolveTemplateCategory,
  resolveTemplateVisual,
  type TemplateCategoryKey,
} from "./landing-data";
import {
  ScrollDepthReveal,
  ScrollScenePlane,
  ScrollVelocityDrift,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";

const CATALOG_RIBBON_ITEMS = [
  "Adat Jawa Keraton",
  "Islami Elegan",
  "Nusantara Songket",
  "Taman Tropis Ubud",
  "Pelaminan Modern",
  "Resepsi Malam",
] as const;
import { RichTemplateMockup } from "./rich-template-mockup";

export interface InvitationShowcaseProps {
  templates: Product[];
  onSelectTemplate: (slug: string) => void;
  whatsappNumber?: string;
}

const PEDESTAL_SURFACES: Record<string, string> = {
  "modern-minimal": "bg-[#ECE5DA]",
  "classic-paper": "bg-[#EFE6D4]",
  "floral-garden": "bg-[#D9E6DD]",
  "traditional-java": "bg-[#E2D2C0]",
  "luxurious-javanese": "bg-[#DFEAE8]",
  "seri-kesuma": "bg-[#ECD5C9]",
  "romantic-gothic": "bg-[#24171A]",
  lovelisse: "bg-[#F2DFDC]",
};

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

  const customConsultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya tertarik konsultasi konsep undangan pernikahan custom."
  );

  const needsAtelierTile =
    filteredTemplates.length >= 2 && filteredTemplates.length % 3 === 2;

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
              02 &mdash; Koleksi Desain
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

          <div
            role="group"
            aria-label="Filter kategori template"
            className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-7"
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

        {filteredTemplates.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filteredTemplates.map((template, index) => {
              const visual = resolveTemplateVisual(template);
              const pedestal =
                PEDESTAL_SURFACES[template.slug] ?? "bg-[#EAE0D2]";
              const isDarkPedestal = template.slug === "romantic-gothic";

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
                <article
                  className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#241B16]/12 bg-[#FFFFFF] shadow-[0_14px_32px_-24px_rgba(36,27,22,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B69A72]/65 hover:shadow-[0_26px_52px_-24px_rgba(36,27,22,0.24)]"
                >
                  <div
                    className={cn(
                      "relative flex items-center justify-center overflow-hidden px-6 pt-12 pb-9",
                      pedestal
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-10 top-6 bottom-0 rounded-t-full border-x border-t",
                        isDarkPedestal
                          ? "border-[#E7C882]/22"
                          : "border-[#241B16]/10"
                      )}
                    />
                    <span
                      className={cn(
                        "font-lining absolute top-4 left-5 font-editorial text-[10.5px] font-semibold tracking-[0.18em] uppercase tabular-nums",
                        isDarkPedestal ? "text-[#E7C882]" : "text-[#493E36]"
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "absolute top-3.5 right-4 rounded-full border px-2.5 py-0.5 font-editorial text-[10px] font-medium tracking-[0.06em]",
                        isDarkPedestal
                          ? "border-[#E7C882]/38 bg-[#180E10]/70 text-[#F2DFBA]"
                          : "border-[#241B16]/12 bg-[#FFFFFF]/82 text-[#453830]"
                      )}
                    >
                      {visual.badge}
                    </span>
                    <ScrollScenePlane
                      yRange={index % 3 === 1 ? [24, -22] : [14, -18]}
                      scaleRange={[0.95, 1.04]}
                      className="relative z-10"
                    >
                      <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
                        <RichTemplateMockup
                          product={template}
                          size="sm"
                          rimLight={isDarkPedestal}
                        />
                      </div>
                    </ScrollScenePlane>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-[27px] leading-tight font-medium text-[#241B16]">
                        {template.name}
                      </h3>
                      <span className="font-lining shrink-0 font-serif text-[21px] font-semibold text-[#143328] tabular-nums">
                        {formatIdr(template.price)}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 font-editorial text-[13.5px] leading-[1.64] text-[#5B5047]">
                      {template.description}
                    </p>

                    <p className="mt-3.5 border-t border-[#241B16]/10 pt-3 font-editorial text-[11px] font-medium tracking-[0.02em] text-[#6B5E54]">
                      Pintu 3D &middot; RSVP &middot; Maps &middot; Amplop &middot; 1 Thn
                    </p>

                    <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                      <Link
                        href={`/preview/${encodeURIComponent(template.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#241B16]/24 bg-[#FAF5EC] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#241B16] transition-colors hover:border-[#143328] hover:bg-[#143328] hover:text-[#FAF5EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
                      >
                        <Eye className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                        <span>Live Preview</span>
                      </Link>
                      <a
                        href="#harga"
                        onClick={() => onSelectTemplate(template.slug)}
                        className="editorial-burgundy-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#7A283A] bg-[#7A283A] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#FAF3EA] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
                      >
                        <span>Gunakan</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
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
              <div className="flex h-full flex-col justify-between rounded-[20px] border border-[#E7C882]/42 bg-[#143328] p-6 text-[#FAF3EA] shadow-[0_14px_32px_-24px_rgba(20,51,40,0.45)] lg:p-7">
                <div>
                  <p className="font-lining font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
                    {String(filteredTemplates.length + 1).padStart(2, "0")} &mdash; Konsep Khusus
                  </p>
                  <h3 className="mt-3 font-serif text-[30px] leading-[1.1] font-medium text-[#FAF3EA]">
                    Ingin nuansa adat atau warna yang{" "}
                    <em className="font-normal text-[#E7C882] italic">berbeda</em>?
                  </h3>
                  <p className="mt-3 font-editorial text-[13.5px] leading-[1.62] text-[#D7E4DC]">
                    Ceritakan adat daerah, palet warna, atau referensi visual
                    yang diinginkan. Tim kami siap menyiapkan konsep khusus
                    maupun pengisian penuh lewat Jasa Terima Beres.
                  </p>
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#E7C882]/28">
                    <img
                      src="/images/landing/hero-stationery.jpg"
                      width={864}
                      height={1152}
                      loading="lazy"
                      alt="Komposisi undangan kertas katun dengan pita batik sogan dan anggrek bulan putih"
                      className="h-[156px] w-full object-cover object-center"
                    />
                  </div>
                  <ul className="mt-4 space-y-1.5 border-t border-[#E7C882]/18 pt-3.5 font-editorial text-[12px] text-[#E4EDE7]">
                    <li>&middot; Sesuaikan adat daerah &amp; palet warna acara</li>
                    <li>&middot; Dibantu penuh oleh tim via WhatsApp</li>
                    <li>&middot; Tetap dapat seluruh fitur inti &amp; aktif 1 tahun</li>
                  </ul>
                </div>

                <div className="mt-5 border-t border-[#E7C882]/22 pt-4">
                  <a
                    href={customConsultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E7C882] bg-[#E7C882] px-5 py-3.5 font-editorial text-[13px] font-semibold text-[#143328] transition-colors hover:bg-[#D5B267]"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    <span>Konsultasi via WhatsApp</span>
                  </a>
                  <a
                    href="#harga"
                    className="mt-3 block text-center font-editorial text-[12px] font-medium text-[#D7E4DC] underline underline-offset-4 hover:text-[#FAF3EA]"
                  >
                    Lihat opsi Jasa Terima Beres
                  </a>
                </div>
              </div>
              </ScrollDepthReveal>
            ) : null}
          </div>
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
