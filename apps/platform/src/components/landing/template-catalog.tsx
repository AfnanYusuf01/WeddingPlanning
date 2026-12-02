"use client";

import type { Product } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Eye, LayoutTemplate } from "lucide-react";
import { useMemo, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { WiseTilt3DCard } from "@/components/ui/wise-3d-motion";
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
  const reduceMotion = useReducedMotion();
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
      className="bg-[#F2F5F0] px-4 py-14 sm:px-6 sm:py-18"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            eyebrow="Katalog Template Kurasi"
            icon={<LayoutTemplate className="h-3.5 w-3.5" aria-hidden="true" />}
            title={
              <>
                Desain 3D mobile-first, terkunci{" "}
                <span className="inline-block rounded-xl bg-[#9FE870] px-2 py-0.5 text-[#163300]">
                  rapi
                </span>{" "}
                tanpa merusak estetika.
              </>
            }
            subtitle="Setiap template dilengkapi animasi sampul 3D interaktif, toggle section modular (Kutipan, Mempelai, Acara, Galeri, Amplop Digital, RSVP), dan parameter tamu personal."
          />

          {/* Style Filter Chips */}
          <div
            role="group"
            aria-label="Filter kategori template"
            className="flex flex-wrap gap-2"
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
                    "cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2",
                    isSelected
                      ? "border-[#163300] bg-[#163300] text-[#9FE870] shadow-sm"
                      : "border-[rgba(14,15,12,0.14)] bg-white text-[#3B4238] hover:border-[#163300]/50 hover:text-[#0E0F0C]"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Template 3D Cards Grid */}
        {filteredTemplates.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template, idx) => {
              const visual = resolveTemplateVisual(template);

              return (
                <article
                  key={template.id}
                  className="group flex flex-col overflow-hidden rounded-[28px] border border-[rgba(14,15,12,0.12)] bg-white shadow-[0_14px_30px_-22px_rgba(14,15,12,0.22)] transition-shadow duration-300 hover:shadow-[0_26px_48px_-24px_rgba(22,51,0,0.3)]"
                >
                  <WiseTilt3DCard
                    intensity={10}
                    ambientFloat={false}
                    innerClassName={cn(
                      "relative flex h-[256px] items-center justify-center overflow-hidden p-5",
                      visual.backdropClass
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className="bg-wise-grid pointer-events-none absolute inset-0 opacity-[0.07]"
                    />
                    <span
                      style={{ transform: "translateZ(34px)" }}
                      className="absolute top-3.5 left-3.5 rounded-full border border-[#163300]/15 bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#163300] shadow-sm"
                    >
                      {visual.badge}
                    </span>

                    <motion.div
                      aria-hidden="true"
                      animate={
                        reduceMotion
                          ? undefined
                          : { y: [0, -4, 0], rotateZ: [0, idx % 2 === 0 ? 1 : -1, 0] }
                      }
                      transition={
                        reduceMotion
                          ? undefined
                          : {
                              duration: 4.5 + idx * 0.4,
                              repeat: Number.POSITIVE_INFINITY,
                              ease: "easeInOut",
                            }
                      }
                      style={{ transform: "translateZ(26px)" }}
                      className={cn(
                        "relative flex h-[206px] w-[140px] flex-col justify-between rounded-[22px] border-2 px-3 py-3.5 text-center shadow-[0_22px_38px_-14px_rgba(14,15,12,0.34)] transition-transform duration-300 group-hover:scale-[1.04]",
                        visual.phoneClass
                      )}
                    >
                      <div
                        className={cn(
                          "text-[8px] font-bold tracking-[0.16em] uppercase",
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
                          <div className="mx-auto mt-2 grid h-6 w-6 place-items-center rounded-full bg-[#8B5A2B] text-[9px] font-bold text-[#FFF8EB] shadow-sm">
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
                          "rounded-full px-2.5 py-1 text-[9px] font-semibold",
                          visual.ctaClass
                        )}
                      >
                        {visual.ctaLabel}
                      </div>
                    </motion.div>
                  </WiseTilt3DCard>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-extrabold leading-tight text-[#0E0F0C]">
                        {template.name}
                      </h3>
                      <span className="rounded-full bg-[#EDFCE4] px-2.5 py-0.5 text-sm font-extrabold text-[#163300] tabular-nums">
                        {formatIdr(template.price)}
                      </span>
                    </div>

                    <p className="text-[13px] leading-relaxed text-[#3B4238]">
                      {template.description}
                    </p>

                    <div className="mt-auto grid grid-cols-2 gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => onOpenPreview(template.slug)}
                        className={buttonClasses(
                          "outline",
                          "sm",
                          "w-full py-2.5"
                        )}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Live Preview</span>
                      </button>
                      <a
                        href="#harga"
                        onClick={() => onSelectTemplate(template.slug)}
                        className={buttonClasses(
                          "primary",
                          "sm",
                          "w-full py-2.5"
                        )}
                      >
                        <span>Gunakan</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-[rgba(14,15,12,0.12)] bg-white p-10 text-center shadow-sm">
            <p className="font-display text-2xl font-extrabold text-[#0E0F0C]">
              Belum ada template aktif untuk kategori ini.
            </p>
            <p className="mt-1.5 text-sm text-[#3B4238]">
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
