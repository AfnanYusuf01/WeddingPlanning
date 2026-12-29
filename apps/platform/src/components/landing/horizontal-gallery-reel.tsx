"use client";

import type { Product } from "@adans/shared";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Eye } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn, formatIdr } from "@/lib/utils";
import { resolveTemplateVisual } from "./landing-data";
import { TextMaskReveal } from "./motion-primitives";

const GALLERY_ARTWORKS: Record<string, { src: string; vibe: string }> = {
  "modern-minimal": {
    src: "/images/invitations-3d/modern-minimal.jpg",
    vibe: "Lengkung Gading & Anggrek Bulan",
  },
  "classic-paper": {
    src: "/images/invitations-3d/classic-paper.jpg",
    vibe: "Gebyok Putih & Roncean Melati",
  },
  "floral-garden": {
    src: "/images/invitations-3d/tropical-garden.jpg",
    vibe: "Lorong Altar Taman Tropis Ubud",
  },
  "traditional-java": {
    src: "/images/invitations-3d/javanese-royal.jpg",
    vibe: "Pendopo Joglo & Lentera Kuningan",
  },
  "luxurious-javanese": {
    src: "/images/invitations-3d/luxurious-javanese.jpg",
    vibe: "Porselen Putih & Emas Surakarta",
  },
  "seri-kesuma": {
    src: "/images/invitations-3d/nusantara-heritage.jpg",
    vibe: "Gerbang Songket & Rumah Gadang",
  },
  "romantic-gothic": {
    src: "/images/invitations-3d/romantic-gothic.jpg",
    vibe: "Joglo–Bali Malam & Cahaya Lilin",
  },
  lovelisse: {
    src: "/images/invitations-3d/lovelisse.jpg",
    vibe: "Pelaminan Blush Pearl & Kristal",
  },
};

export interface HorizontalGalleryReelProps {
  templates: Product[];
  onSelectTemplate: (slug: string) => void;
}

/**
 * Scroll-pinned horizontal lookbook reel (desktop) + smooth native swipe reel (mobile).
 * Gives visitors a tactile cinema gallery sweep of all 8 Indonesian 3D wedding worlds.
 */
export function HorizontalGalleryReel({
  templates,
  onSelectTemplate,
}: HorizontalGalleryReelProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    restDelta: 0.001,
  });

  // Shift strip smoothly across viewport width so cards 01 -> 08 travel past cleanly
  const x = useTransform(smooth, [0, 1], ["0%", "-58%"]);
  const bgParallaxX = useTransform(smooth, [0, 1], ["2%", "-8%"]);
  const progressScale = useTransform(smooth, [0, 1], [0.06, 1]);

  if (templates.length < 2) {
    return null;
  }

  const animateDesktop = mounted && !reduceMotion;

  return (
    <section
      aria-label="Galeri Visual Koleksi Undangan"
      className="relative bg-[#191311] text-[#FAF3EA]"
    >
      {/* Desktop: Scroll-driven pinned horizontal lookbook */}
      <div
        ref={trackRef}
        className={cn(
          "relative hidden",
          animateDesktop ? "h-[240vh] lg:block" : "lg:hidden"
        )}
      >
        <div className="sticky top-[76px] flex h-[calc(100dvh-76px)] flex-col justify-between overflow-hidden px-10 py-10 xl:px-14">
          {/* Oversized faint drifting serif watermark behind frames */}
          <motion.span
            aria-hidden="true"
            style={{ x: bgParallaxX }}
            className="pointer-events-none absolute top-[14%] left-0 z-0 font-serif text-[22vw] leading-none font-normal whitespace-nowrap text-[#E7C882]/[0.045] italic select-none"
          >
            Nusantara &middot; Galeri 3D
          </motion.span>

          {/* Header row */}
          <div className="relative z-10 flex items-end justify-between gap-6">
            <div>
              <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
                Galeri Sinematik &mdash; Gulir ke Bawah untuk Menggeser
              </p>
              <h3 className="mt-2 font-serif text-[38px] leading-[1.04] font-medium tracking-[-0.02em] xl:text-[46px]">
                <TextMaskReveal>
                  <span>
                    {templates.length} suasana pernikahan{" "}
                    <em className="font-normal text-[#E7C882] italic">Indonesia</em>
                  </span>
                </TextMaskReveal>
              </h3>
            </div>
            <div className="flex items-center gap-4 pb-1">
              <span className="font-lining font-editorial text-[11px] font-medium tracking-[0.18em] text-[#D8CEC0] uppercase tabular-nums">
                01 &mdash; {String(templates.length).padStart(2, "0")}
              </span>
              <a
                href="#video-preview"
                className="border-b border-[#FAF3EA]/35 pb-0.5 font-editorial text-[12px] font-medium text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:text-[#E7C882]"
              >
                Pratinjau Scroll 3D
              </a>
              <a
                href="#koleksi-grid"
                className="border-b border-[#E7C882]/60 pb-0.5 font-editorial text-[12px] font-medium text-[#E7C882] transition-colors hover:text-[#FAF3EA]"
              >
                Lihat Grid Lengkap
              </a>
            </div>
          </div>

          {/* Horizontal scrubbed filmstrip */}
          <div className="relative z-10 my-auto py-4">
            <motion.div
              style={{ x }}
              className="flex w-max items-center gap-7 pr-24 will-change-transform"
            >
              {templates.map((template, idx) => {
                const visual = resolveTemplateVisual(template);
                const art = GALLERY_ARTWORKS[template.slug] ?? {
                  src: "/images/invitations-3d/modern-minimal.jpg",
                  vibe: visual.badge,
                };
                const verticalOffset = idx % 2 === 0 ? "-mt-4" : "mt-8";

                return (
                  <article
                    key={template.id}
                    className={cn(
                      "group relative w-[290px] shrink-0 overflow-hidden rounded-[22px] border border-[#E7C882]/26 bg-[#241B17] shadow-[0_32px_68px_-28px_rgba(0,0,0,0.78)] transition-transform duration-500 hover:-translate-y-2 xl:w-[316px]",
                      verticalOffset
                    )}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <img
                        src={art.src}
                        width={756}
                        height={1008}
                        alt={`${template.name} — ${art.vibe}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120C0A]/96 via-[#120C0A]/42 to-[#120C0A]/36"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0E0907]/95 via-[#0E0907]/72 to-transparent"
                      />

                      <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                        <span className="font-lining rounded-full border border-[#E7C882]/45 bg-[#16100E]/72 px-2.5 py-0.5 font-editorial text-[10px] font-semibold tracking-[0.16em] text-[#E7C882] tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-full border border-[#FAF3EA]/26 bg-[#16100E]/68 px-2.5 py-0.5 font-editorial text-[10px] font-medium text-[#F4ECE0]">
                          {visual.badge}
                        </span>
                      </div>

                      <div className="absolute inset-x-5 bottom-5">
                        <p
                          className="font-editorial text-[10.5px] font-semibold tracking-[0.14em] text-[#F1D592] uppercase"
                          style={{ textShadow: "0 1px 10px rgba(0,0,0,0.85)" }}
                        >
                          {art.vibe}
                        </p>
                        <div className="mt-1 flex items-baseline justify-between gap-3">
                          <h4 className="font-serif text-[26px] leading-tight font-medium text-[#FAF3EA]">
                            {template.name}
                          </h4>
                          <span className="font-lining shrink-0 font-editorial text-[13px] font-semibold text-[#F4E4C1] tabular-nums">
                            {formatIdr(template.price)}
                          </span>
                        </div>
                        <div className="mt-3.5 flex items-center gap-2.5">
                          <Link
                            href={`/preview/${encodeURIComponent(template.slug)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#FAF3EA]/35 bg-[#16100E]/75 px-3 py-2 font-editorial text-[11.5px] font-medium text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:text-[#E7C882]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Demo</span>
                          </Link>
                          <a
                            href="#harga"
                            onClick={() => onSelectTemplate(template.slug)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-[#E7C882] bg-[#E7C882] px-3 py-2 font-editorial text-[11.5px] font-semibold text-[#191311] transition-colors hover:bg-[#D5B267]"
                          >
                            <span>Pilih</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </div>

          {/* Live scrubbed gold progress bar */}
          <div className="relative z-10 flex items-center gap-5">
            <div className="h-[2px] flex-1 overflow-hidden bg-[#FAF3EA]/16">
              <motion.div
                style={{ scaleX: progressScale, transformOrigin: "0% 50%" }}
                className="h-full w-full bg-[#E7C882]"
              />
            </div>
            <span className="font-editorial text-[11px] font-medium tracking-[0.14em] text-[#D8CEC0] uppercase">
              Terus gulir ke koleksi lengkap
            </span>
          </div>
        </div>
      </div>

      {/* Mobile / Reduced-Motion: Crisp touch-friendly horizontal snap lookbook */}
      <div
        className={cn(
          "px-5 py-14 sm:px-8",
          animateDesktop ? "lg:hidden" : "block"
        )}
      >
        <div className="mx-auto max-w-[1320px]">
          <p className="font-editorial text-[11px] font-medium tracking-[0.24em] text-[#E7C882] uppercase">
            Galeri Sinematik &mdash; Geser ke Samping
          </p>
          <h3 className="mt-2 font-serif text-[32px] leading-[1.06] font-medium sm:text-[40px]">
            {templates.length} suasana pernikahan{" "}
            <em className="font-normal text-[#E7C882] italic">Indonesia</em>
          </h3>

          <div className="no-scrollbar -mx-5 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8">
            {templates.map((template, idx) => {
              const visual = resolveTemplateVisual(template);
              const art = GALLERY_ARTWORKS[template.slug] ?? {
                src: "/images/invitations-3d/modern-minimal.jpg",
                vibe: visual.badge,
              };
              return (
                <article
                  key={template.id}
                  className="w-[248px] shrink-0 snap-center overflow-hidden rounded-[20px] border border-[#E7C882]/26 bg-[#241B17]"
                >
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img
                      src={art.src}
                      width={756}
                      height={1008}
                      alt={`${template.name} — ${art.vibe}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120C0A]/96 via-[#120C0A]/42 to-[#120C0A]/32"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0E0907]/95 via-[#0E0907]/70 to-transparent"
                    />
                    <span className="font-lining absolute top-3 left-3 rounded-full border border-[#E7C882]/45 bg-[#16100E]/75 px-2.5 py-0.5 font-editorial text-[10px] font-semibold text-[#E7C882] tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="absolute inset-x-4 bottom-4">
                      <p
                        className="font-editorial text-[10px] font-semibold tracking-[0.12em] text-[#F1D592] uppercase"
                        style={{ textShadow: "0 1px 8px rgba(0,0,0,0.85)" }}
                      >
                        {art.vibe}
                      </p>
                      <h4 className="mt-0.5 font-serif text-[23px] leading-tight font-medium text-[#FAF3EA]">
                        {template.name}
                      </h4>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="font-lining font-editorial text-[12px] font-semibold text-[#F4E4C1] tabular-nums">
                          {formatIdr(template.price)}
                        </span>
                        <Link
                          href={`/preview/${encodeURIComponent(template.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-[#E7C882] bg-[#E7C882] px-3 py-1 font-editorial text-[11px] font-semibold text-[#191311]"
                        >
                          <span>Demo</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
