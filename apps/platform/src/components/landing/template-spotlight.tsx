"use client";

import type { Product } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { WiseTilt3DCard } from "@/components/ui/wise-3d-motion";
import { cn, formatIdr } from "@/lib/utils";

export interface TemplateSpotlightProps {
  templates: Product[];
  onOpenPreview: (slug: string) => void;
  onSelectTemplate: (slug: string) => void;
}

interface SpotlightSlide {
  slug: string;
  firstWord: string;
  scriptWord: string;
  tags: string;
  blurb: string;
  couple: string;
  date: string;
  venue: string;
}

const SPOTLIGHT_COPY: Record<string, SpotlightSlide> = {
  "modern-minimal": {
    slug: "modern-minimal",
    firstWord: "MODERN",
    scriptWord: "MINIMAL",
    tags: "Minimalis Editorial · Garis Simetris · 3D Frame",
    blurb:
      "Latar putih editorial dengan gerbang arsitektural 3D, garis tipis simetris, hitung mundur hari H, dan animasi transisi mulus.",
    couple: "Raka & Nadia",
    date: "20 Desember 2026",
    venue: "Jakarta Selatan",
  },
  "classic-paper": {
    slug: "classic-paper",
    firstWord: "CLASSIC",
    scriptWord: "PAPER",
    tags: "Vintage 3D Wax-Seal · Ivory · Elegan",
    blurb:
      "Nuansa kertas ivory bertekstur hangat dengan animasi buka tutup amplop 3D bersegel lilin serta kartu Amplop Digital 3D.",
    couple: "Dimas & Tari",
    date: "26 Desember 2026",
    venue: "Pendopo Yogyakarta",
  },
  "floral-garden": {
    slug: "floral-garden",
    firstWord: "FLORAL",
    scriptWord: "GARDEN",
    tags: "Botanical 3D Arch · Sage Green · Kelopak Melayang",
    blurb:
      "Palet sage green dan krem pastel dengan gerbang lengkung 3D berlapis serta partikel dedaunan melayang ringan di HP tamu.",
    couple: "Ilham & Aulia",
    date: "14 Februari 2027",
    venue: "Bandung",
  },
  "traditional-java": {
    slug: "traditional-java",
    firstWord: "TRADITIONAL",
    scriptWord: "JAVA",
    tags: "Kraton Sogan · Gunungan 3D · Batik Kawung",
    blurb:
      "Nuansa adat Jawa berwibawa dengan gerbang Gunungan Wayang 3D, warna sogan keraton, dan kartu amplop digital batik kawung.",
    couple: "Raka & Nadia",
    date: "20 Desember 2026",
    venue: "Yogyakarta",
  },
  "luxurious-javanese": {
    slug: "luxurious-javanese",
    firstWord: "LUXURIOUS",
    scriptWord: "JAVANESE",
    tags: "Champagne Gold · Porcelain · Royal Pendopo 3D",
    blurb:
      "Estetika Jawa modern berlatar porselen sejuk dan ukiran truntum emas champagne lengkap dengan animasi kartu 3D mewah.",
    couple: "Raka & Nadia",
    date: "20 Desember 2026",
    venue: "Surakarta",
  },
  "seri-kesuma": {
    slug: "seri-kesuma",
    firstWord: "SERI",
    scriptWord: "KESUMA",
    tags: "Terracotta Rosewood · Songket Emas · Filigree 3D",
    blurb:
      "Paduan hangat terracotta Nusantara dan motif songket emas klasik dengan efek 3D berlapis yang tetap ringan di ponsel.",
    couple: "Raka & Nadia",
    date: "20 Desember 2026",
    venue: "Palembang",
  },
  "romantic-gothic": {
    slug: "romantic-gothic",
    firstWord: "ROMANTIC",
    scriptWord: "GOTHIC",
    tags: "Nocturnal Velvet · Crimson Rose · Cathedral Arch 3D",
    blurb:
      "Lengkung katedral gotik berlatar velvet malam dan mawar crimson yang dramatis, dilengkapi kartu hadiah obsidian 3D.",
    couple: "Raka & Nadia",
    date: "20 Desember 2026",
    venue: "Jakarta",
  },
  lovelisse: {
    slug: "lovelisse",
    firstWord: "LOVE",
    scriptWord: "LISSE",
    tags: "Pearl Blush · Dusty Rosewood · Satin 3D Arch",
    blurb:
      "Desain romantis modern dengan bingkai mutiara rosewood lembut, partikel kelopak ringan, dan tombol salin rekening instan.",
    couple: "Reyhan & Rahayu",
    date: "20 Desember 2026",
    venue: "Bandung",
  },
};

export function TemplateSpotlight({
  templates,
  onOpenPreview,
  onSelectTemplate,
}: TemplateSpotlightProps) {
  const slides = templates.slice(0, 3).map((item) => ({
    product: item,
    copy: SPOTLIGHT_COPY[item.slug] ?? {
      slug: item.slug,
      firstWord: (item.name.split(" ")[0] ?? item.name).toUpperCase(),
      scriptWord: (
        item.name.split(" ").slice(1).join(" ") || "EDITION"
      ).toUpperCase(),
      tags: "Template Kurasi · 3D Interaktif",
      blurb:
        item.description ??
        "Desain undangan digital mobile-first lengkap dengan section modular dan RSVP.",
      couple: "Budi & Ani",
      date: "12 Desember 2026",
      venue: "Jakarta",
    },
  }));

  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) {
    return null;
  }

  const current = slides[activeIndex % slides.length]!;
  const leftIndex = (activeIndex + slides.length - 1) % slides.length;
  const rightIndex = (activeIndex + 1) % slides.length;
  const leftCard = slides[leftIndex]!;
  const rightCard = slides[rightIndex]!;

  return (
    <section
      aria-label="Sorotan Template Kurasi"
      className="relative isolate overflow-hidden bg-[#163300] px-4 py-14 text-white sm:px-6 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full bg-[#9FE870]/15 blur-3xl"
      />

      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          {/* Left Wise Forest Copy & Controls */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-3 py-1 text-[11px] font-extrabold tracking-[0.1em] text-[#163300] uppercase">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Panggung Contoh 3D</span>
              </span>
              <span className="text-xs font-semibold text-[#E8EBE6]">
                {current.copy.tags}
              </span>
            </div>

            <div className="mt-5 font-display text-[32px] font-extrabold leading-[0.88] tracking-[-0.04em] text-white sm:text-[60px]">
              <div>{current.copy.firstWord}</div>
              <div className="text-[#9FE870]">{current.copy.scriptWord}</div>
            </div>

            <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-[#E8EBE6]">
              {current.copy.blurb}
            </p>

            <div className="mt-3 text-sm font-bold text-[#9FE870] tabular-nums">
              Mulai {formatIdr(current.product.price)} &middot; Aktif 1 tahun
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPreview(current.product.slug)}
                className={buttonClasses(
                  "primary",
                  "lg",
                  "gap-2.5 py-1.5 pr-1.5 pl-6 text-sm"
                )}
              >
                <span>Coba langsung</span>
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#163300] text-[#9FE870]"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={2.3} />
                </span>
              </button>
              <a
                href="#harga"
                onClick={() => onSelectTemplate(current.product.slug)}
                className={buttonClasses(
                  "outline",
                  "lg",
                  "border-white/25 bg-white/10 px-5 py-3 text-sm text-white hover:border-[#9FE870] hover:bg-white/15 hover:text-[#9FE870]"
                )}
              >
                Pilih untuk Checkout
              </a>
            </div>

            {/* Spotlight Switcher Pills */}
            <div
              role="group"
              aria-label="Pilih template sorotan"
              className="mt-7 flex flex-wrap gap-2"
            >
              {slides.map((slide, idx) => {
                const selected = idx === activeIndex % slides.length;
                return (
                  <button
                    key={slide.product.slug}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "cursor-pointer rounded-full border px-4 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870] focus-visible:ring-offset-2 focus-visible:ring-offset-[#163300]",
                      selected
                        ? "border-[#9FE870] bg-[#9FE870] text-[#163300]"
                        : "border-white/20 bg-white/5 text-[#E8EBE6] hover:border-[#9FE870]/60 hover:text-white"
                    )}
                  >
                    {slide.product.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right True 3D Coverflow Stage */}
          <div className="relative min-w-0 overflow-hidden py-4">
            <WiseTilt3DCard
              intensity={7}
              ambientFloat={false}
              innerClassName="perspective-1400 relative flex min-h-[340px] items-center justify-center sm:min-h-[400px]"
            >
              {/* Glowing Wise Pedestal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 h-10 w-64 rounded-full bg-[#9FE870]/25 blur-xl"
              />

              <div className="preserve-3d relative flex h-[340px] w-full items-center justify-center sm:h-[380px]">
                <SpotlightPhoneCard
                  slide={leftCard.copy}
                  variant="left"
                  onSelect={() => setActiveIndex(leftIndex)}
                />
                <SpotlightPhoneCard
                  slide={current.copy}
                  variant="center"
                  onSelect={() => onOpenPreview(current.product.slug)}
                />
                <SpotlightPhoneCard
                  slide={rightCard.copy}
                  variant="right"
                  onSelect={() => setActiveIndex(rightIndex)}
                />
              </div>
            </WiseTilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}

function SpotlightPhoneCard({
  slide,
  variant,
  onSelect,
}: {
  slide: SpotlightSlide;
  variant: "left" | "center" | "right";
  onSelect: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const isVintage = slide.slug === "classic-paper";
  const isBotanical = slide.slug === "floral-garden";

  const surfaceClass = isVintage
    ? "bg-[#FAF4EA] text-[#4A3728] border-[#DFCBB0]"
    : isBotanical
      ? "bg-[#F4F9F6] text-[#1E3A2F] border-[#BED7C8]"
      : "bg-white text-[#0E0F0C] border-[rgba(14,15,12,0.14)]";

  const accentTextClass = isVintage
    ? "text-[#8B5A2B]"
    : isBotanical
      ? "text-[#2D5A47]"
      : "text-[#163300]";

  const ctaClass = isVintage
    ? "bg-[#5C4028] text-[#FAF4EA]"
    : isBotanical
      ? "bg-[#2D5A47] text-white"
      : "bg-[#9FE870] text-[#163300]";

  const targetTransform =
    variant === "center"
      ? { x: 0, scale: 1, rotateY: 0, z: 60, opacity: 1 }
      : variant === "left"
        ? { x: "-46%", scale: 0.84, rotateY: 26, z: -40, opacity: 0.88 }
        : { x: "46%", scale: 0.84, rotateY: -26, z: -40, opacity: 0.88 };

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-label={
        variant === "center"
          ? `Preview ${slide.firstWord} ${slide.scriptWord}`
          : `Fokus ke ${slide.firstWord} ${slide.scriptWord}`
      }
      animate={reduceMotion ? undefined : targetTransform}
      whileHover={reduceMotion ? undefined : { scale: variant === "center" ? 1.03 : 0.89 }}
      transition={{ type: "spring", stiffness: 210, damping: 22 }}
      style={{
        transformStyle: "preserve-3d",
        zIndex: variant === "center" ? 20 : 10,
      }}
      className={cn(
        "preserve-3d absolute flex h-[306px] w-[178px] cursor-pointer flex-col justify-between overflow-hidden rounded-[28px] border-4 p-3.5 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870] sm:h-[348px] sm:w-[202px]",
        surfaceClass
      )}
    >
      <div className="pt-1">
        <div
          className={cn(
            "text-[8px] font-bold tracking-[0.2em] uppercase",
            accentTextClass
          )}
        >
          The Wedding Of
        </div>
      </div>

      {/* Elevated Inner 3D Arch */}
      <motion.div
        animate={
          reduceMotion || variant !== "center"
            ? undefined
            : { y: [0, -3, 0] }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 3.4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }
        }
        style={{ transform: "translateZ(20px)" }}
        className="mx-auto flex w-full flex-col items-center rounded-t-[70px] rounded-b-xl border border-current/20 bg-white/70 px-2.5 py-5 shadow-sm"
      >
        <div
          className={cn(
            "font-serif text-xl font-semibold leading-tight",
            isBotanical && "font-script text-2xl font-normal",
            accentTextClass
          )}
        >
          {slide.couple}
        </div>
        {isVintage ? (
          <motion.div
            animate={reduceMotion ? undefined : { rotate: [0, 8, -8, 0] }}
            transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY }}
            className="my-2 grid h-7 w-7 place-items-center rounded-full bg-[#8B5A2B] text-[9px] font-bold text-[#FAF4EA] shadow"
          >
            DT
          </motion.div>
        ) : (
          <div className="my-2 h-px w-8 bg-current opacity-25" />
        )}
        <div className="text-[10px] font-medium opacity-85">{slide.date}</div>
        <div className="mt-0.5 text-[9px] opacity-70">{slide.venue}</div>
      </motion.div>

      <div
        style={{ transform: "translateZ(14px)" }}
        className={cn(
          "mx-auto rounded-full px-3.5 py-1.5 text-[9.5px] font-extrabold tracking-wide shadow-sm",
          ctaClass
        )}
      >
        Buka Undangan
      </div>
    </motion.button>
  );
}
