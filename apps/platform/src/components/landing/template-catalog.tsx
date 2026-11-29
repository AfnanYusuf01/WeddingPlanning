"use client";

import type { Product } from "@adans/shared";
import { LayoutTemplate } from "lucide-react";
import { useMemo, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { cn, formatIdr } from "@/lib/utils";
import {
  TEMPLATE_FILTER_CHIPS,
  resolveTemplateCategory,
  resolveTemplateVisual,
  type TemplateCategoryKey,
} from "./landing-data";
import { SectionHeader } from "./section-header";

export interface TemplateCatalogProps {
  templates: Product[];
  onOpenPreview: (slug: string) => void;
  onSelectTemplate: (slug: string) => void;
}

export function TemplateCatalog({
  templates,
  onOpenPreview,
  onSelectTemplate,
}: TemplateCatalogProps) {
  const [activeCategory, setActiveCategory] =
    useState<TemplateCategoryKey>("all");

  const filteredTemplates = useMemo(() => {
    if (activeCategory === "all") {
      return templates;
    }
    return templates.filter(
      (template) => resolveTemplateCategory(template) === activeCategory
    );
  }, [templates, activeCategory]);

  return (
    <section
      id="katalog"
      aria-label="Katalog Template Kurasi"
      className="px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Katalog Template Kurasi"
          icon={<LayoutTemplate className="h-3.5 w-3.5" aria-hidden="true" />}
          title="Desain mobile-first, terkunci rapi tanpa merusak estetika."
          subtitle="Setiap template mendukung toggle section modular (Kutipan, Mempelai, Acara, Galeri, Amplop Digital, RSVP) dan parameter tamu personal."
        />

        {/* Style Filter Chips */}
        <div
          role="group"
          aria-label="Filter kategori template"
          className="mt-6 flex flex-wrap gap-2"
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
                  "cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2",
                  isSelected
                    ? "border-[#1C1917] bg-[#1C1917] text-white"
                    : "border-[#E7DFD5] bg-white text-[#57534E] hover:border-[#D6CBBF] hover:text-[#1C1917]"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Template Grid or Clean Fallback */}
        {filteredTemplates.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => {
              const visual = resolveTemplateVisual(template);

              return (
                <article
                  key={template.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E7DFD5] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(28,25,23,0.08)] motion-reduce:transition-none"
                >
                  <div
                    className={cn(
                      "relative flex h-[220px] items-center justify-center p-4",
                      visual.backdropClass
                    )}
                  >
                    <span className="absolute top-3 left-3 rounded-full border border-black/5 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1C1917]">
                      {visual.badge}
                    </span>

                    <div
                      aria-hidden="true"
                      className={cn(
                        "flex h-[188px] w-[128px] flex-col justify-between rounded-[18px] border-2 px-2.5 py-3 text-center shadow-[0_12px_24px_rgba(28,25,23,0.16)]",
                        visual.phoneClass
                      )}
                    >
                      <div
                        className={cn(
                          "text-[8px] font-semibold tracking-[0.16em] uppercase",
                          visual.kickerClass
                        )}
                      >
                        {visual.kickerText}
                      </div>

                      <div>
                        <div className={visual.coupleClass}>
                          {visual.couplePreview}
                        </div>
                        {visual.accentSeal ? (
                          <div className="mx-auto mt-2 grid h-6 w-6 place-items-center rounded-full bg-[#8B5A2B] text-[9px] font-bold text-[#FFF8EB]">
                            {visual.accentSeal}
                          </div>
                        ) : (
                          <>
                            <div className="mx-auto my-1.5 h-px w-7 bg-current opacity-30" />
                            <div
                              className={cn("text-[9px]", visual.dateClass)}
                            >
                              {visual.dateLine}
                            </div>
                          </>
                        )}
                      </div>

                      <div
                        className={cn(
                          "rounded-full px-2 py-1 text-[9px] font-medium",
                          visual.ctaClass
                        )}
                      >
                        {visual.ctaLabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2.5 p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-[22px] font-bold text-[#1C1917]">
                        {template.name}
                      </h3>
                      <span className="text-sm font-bold text-[#BE185D] tabular-nums">
                        {formatIdr(template.price)}
                      </span>
                    </div>

                    <p className="text-[12.5px] leading-relaxed text-[#57534E]">
                      {template.description}
                    </p>

                    <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenPreview(template.slug)}
                        className={buttonClasses("outline", "sm", "w-full py-2")}
                      >
                        Live Preview
                      </button>
                      <a
                        href="#harga"
                        onClick={() => onSelectTemplate(template.slug)}
                        className={buttonClasses("primary", "sm", "w-full py-2")}
                      >
                        Gunakan
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-[#E7DFD5] bg-white p-8 text-center">
            <p className="font-serif text-xl font-semibold text-[#1C1917]">
              Belum ada template aktif untuk kategori ini.
            </p>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Silakan lihat seluruh katalog template kurasi yang tersedia saat
              ini.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={buttonClasses("outline", "sm", "mt-4")}
            >
              Tampilkan Semua Template
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
