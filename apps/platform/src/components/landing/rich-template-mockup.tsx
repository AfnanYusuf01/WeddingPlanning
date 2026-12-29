"use client";

import type { Product } from "@adans/shared";
import { cn } from "@/lib/utils";

interface RichTemplateMockupProps {
  product: Product;
  size?: "sm" | "md" | "lg";
  rimLight?: boolean;
  className?: string;
}

/**
 * Realistic smartphone mockup showcasing full-bleed, box-free Indonesian wedding
 * invitation artwork — zero flat placeholder envelopes or duplicate Hero images.
 */
export function RichTemplateMockup({
  product,
  size = "md",
  rimLight = false,
  className,
}: RichTemplateMockupProps) {
  const widthClass =
    size === "lg"
      ? "w-[234px] sm:w-[264px] lg:w-[280px]"
      : size === "sm"
        ? "w-[178px] sm:w-[194px]"
        : "w-[208px] sm:w-[232px]";

  return (
    <div
      className={cn(
        "relative flex flex-col rounded-[32px] border-[5px] border-[#1F1B18] bg-[#1F1B18] p-[1px] sm:border-[6px]",
        rimLight
          ? "shadow-[0_32px_64px_-24px_rgba(0,0,0,0.72),0_0_0_1px_rgba(246,241,233,0.24)]"
          : "shadow-[0_28px_56px_-22px_rgba(24,18,14,0.48),0_0_0_1px_rgba(182,154,114,0.34)]",
        widthClass,
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-1/2 z-20 h-[10px] w-[44px] -translate-x-1/2 rounded-full bg-[#0F0D0B] sm:top-2.5 sm:h-[11px] sm:w-[46px]"
      />
      <div className="relative aspect-[9/18.2] overflow-hidden rounded-[24px] bg-[#292421]">
        <TemplateScreenContent slug={product.slug} name={product.name} />
      </div>
    </div>
  );
}

interface FullBleedMockupConfig {
  image: string;
  objectPos?: string;
  kicker: string;
  couple: string;
  dateLine: string;
  cta: string;
  theme: "light-arch" | "dark-warm" | "dark-velvet";
  nameStyle: "serif-italic" | "serif" | "script";
  btnClass: string;
  accentColor: string;
  filterClass?: string;
}

const FULL_BLEED_CONFIGS: Record<string, FullBleedMockupConfig> = {
  "modern-minimal": {
    image: "/images/invitations-3d/modern-minimal.jpg",
    objectPos: "object-center",
    kicker: "Undangan Pernikahan",
    couple: "Raka & Nadia",
    dateLine: "20 Des 2026 · Jakarta",
    cta: "Buka Undangan",
    theme: "light-arch",
    nameStyle: "serif-italic",
    btnClass: "bg-[#292421] text-[#F6F1E9] border-[#B69A72]/60",
    accentColor: "#7A5B2A",
  },
  "classic-paper": {
    image: "/images/invitations-3d/classic-paper.jpg",
    objectPos: "object-center",
    kicker: "Akad & Resepsi",
    couple: "Dimas & Tari",
    dateLine: "26 Des 2026 · Yogyakarta",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "serif-italic",
    btnClass: "bg-[#6E2E3B] text-[#FAF5EE] border-[#E0C188]/65",
    accentColor: "#F2DEC0",
  },
  "floral-garden": {
    image: "/images/invitations-3d/tropical-garden.jpg",
    objectPos: "object-center",
    kicker: "Taman Tropis 3D",
    couple: "Ilham & Aulia",
    dateLine: "14 Feb 2027 · Ubud",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "script",
    btnClass: "bg-[#1F3E30] text-[#F5F2E9] border-[#DEC17E]/75",
    accentColor: "#F5E7C4",
  },
  "traditional-java": {
    image: "/images/invitations-3d/javanese-royal.jpg",
    objectPos: "object-center",
    kicker: "Adat Jawa Keraton",
    couple: "Bagas & Sekar",
    dateLine: "24 Jan 2027 · Yogyakarta",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "serif-italic",
    btnClass: "bg-[#341E11] text-[#F6EFE4] border-[#D4B06A]/80",
    accentColor: "#F4E2BC",
  },
  "luxurious-javanese": {
    image: "/images/invitations-3d/luxurious-javanese.jpg",
    objectPos: "object-center",
    kicker: "Keraton Porselen & Emas",
    couple: "Satrio & Laras",
    dateLine: "06 Feb 2027 · Surakarta",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "serif",
    btnClass: "bg-[#3A2B1D] text-[#FAF6EE] border-[#DEC07D]/80",
    accentColor: "#F5E6C4",
  },
  "seri-kesuma": {
    image: "/images/invitations-3d/nusantara-heritage.jpg",
    objectPos: "object-center",
    kicker: "Adat Nusantara",
    couple: "Fajar & Naya",
    dateLine: "16 Jan 2027 · Padang",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "serif-italic",
    btnClass: "bg-[#5D2921] text-[#FAF3EC] border-[#DEC07D]/75",
    accentColor: "#F5E2B8",
  },
  lovelisse: {
    image: "/images/invitations-3d/lovelisse.jpg",
    objectPos: "object-[50%_20%]",
    kicker: "Romantis Elegan",
    couple: "Reyhan & Rahayu",
    dateLine: "28 Feb 2027 · Bandung",
    cta: "Buka Undangan",
    theme: "dark-warm",
    nameStyle: "serif-italic",
    btnClass: "bg-[#743C49] text-[#FAF2F0] border-[#E7CBB5]/75",
    accentColor: "#F6E4DA",
  },
  "romantic-gothic": {
    image: "/images/invitations-3d/romantic-gothic.jpg",
    objectPos: "object-center",
    kicker: "Resepsi Malam",
    couple: "Arif & Clara",
    dateLine: "12 Mar 2027 · Jakarta",
    cta: "Buka Undangan",
    theme: "dark-velvet",
    nameStyle: "serif-italic",
    btnClass: "bg-[#743C49] text-[#F6F1E9] border-[#D9AE68]/75",
    accentColor: "#EED6A8",
  },
};

function TemplateScreenContent({ slug, name }: { slug: string; name: string }) {
  const cfg = FULL_BLEED_CONFIGS[slug] ?? {
    image: "/images/invitations-3d/modern-minimal.jpg",
    objectPos: "object-center",
    kicker: "Undangan Pernikahan",
    couple: name,
    dateLine: "20 Des 2026",
    cta: "Buka Undangan",
    theme: "light-arch" as const,
    nameStyle: "serif-italic" as const,
    btnClass: "bg-[#292421] text-[#F6F1E9] border-[#B69A72]/60",
    accentColor: "#7A5B2A",
  };

  const isLight = cfg.theme === "light-arch";
  const topScrim = isLight
    ? "bg-gradient-to-b from-[#FAF7F2]/62 via-transparent to-transparent"
    : "bg-gradient-to-b from-[#15100C]/84 via-[#15100C]/40 to-transparent";
  const bottomScrim = isLight
    ? "bg-gradient-to-t from-[#FBF9F5]/95 via-[#FBF9F5]/72 to-transparent"
    : cfg.theme === "dark-velvet"
      ? "bg-gradient-to-t from-[#161110]/94 via-[#161110]/68 to-transparent"
      : "bg-gradient-to-t from-[#1A130F]/92 via-[#1A130F]/56 to-transparent";

  return (
    <div
      className={cn(
        "relative flex h-full flex-col justify-between overflow-hidden px-4 pt-7 pb-4 text-center",
        isLight ? "text-[#292421]" : "text-[#FBF7F0]"
      )}
    >
      <img
        src={cfg.image}
        alt=""
        loading="lazy"
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105",
          cfg.objectPos,
          cfg.filterClass
        )}
      />

      {/* Refined whisper gradients — leaves the central 3D architecture unobstructed */}
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 h-[38%]", topScrim)} />
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-[52%]", bottomScrim)} />

      {/* Delicate floating inner hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[18px] border"
        style={{
          borderColor: isLight ? "rgba(182,154,114,0.45)" : "rgba(232,206,154,0.4)",
        }}
      />

      {/* Floating top kicker — zero boxy sticker */}
      <div className="relative z-10 pt-2">
        <p
          className="font-editorial text-[6.5px] font-semibold tracking-[0.24em] uppercase"
          style={{
            color: cfg.accentColor,
            textShadow: isLight ? "none" : "0 1px 8px rgba(0,0,0,0.65)",
          }}
        >
          {cfg.kicker}
        </p>
      </div>

      {/* Direct floating editorial couple typography + sleek pill CTA */}
      <div className="relative z-10 mx-auto w-full px-1">
        <p
          className={cn(
            "leading-[1.06] whitespace-nowrap",
            cfg.nameStyle === "script"
              ? "font-script text-[24px] sm:text-[26px]"
              : cfg.nameStyle === "serif-italic"
                ? "font-serif text-[20px] font-medium italic sm:text-[22px]"
                : "font-serif text-[19px] font-medium sm:text-[21px]"
          )}
          style={{
            textShadow: isLight ? "none" : "0 2px 14px rgba(0,0,0,0.58)",
          }}
        >
          {cfg.couple}
        </p>

        <div aria-hidden="true" className="mx-auto my-2 flex items-center justify-center gap-1.5">
          <span
            className="h-px w-5"
            style={{ backgroundColor: isLight ? "#B69A72" : "rgba(232,206,154,0.75)" }}
          />
          <span
            className="h-1 w-1 rotate-45"
            style={{ backgroundColor: isLight ? "#7A5B2A" : "#E8CE9A" }}
          />
          <span
            className="h-px w-5"
            style={{ backgroundColor: isLight ? "#B69A72" : "rgba(232,206,154,0.75)" }}
          />
        </div>

        <p
          className="font-lining font-editorial text-[6.5px] font-medium tracking-[0.14em] whitespace-nowrap uppercase tabular-nums"
          style={{
            color: isLight ? "#52463A" : "#EFE6D8",
            textShadow: isLight ? "none" : "0 1px 8px rgba(0,0,0,0.65)",
          }}
        >
          {cfg.dateLine}
        </p>

        <div
          className={cn(
            "mt-2.5 rounded-full border py-1.5 font-editorial text-[6.5px] font-semibold tracking-[0.18em] whitespace-nowrap uppercase shadow-[0_8px_18px_-8px_rgba(0,0,0,0.55)]",
            cfg.btnClass
          )}
        >
          {cfg.cta}
        </div>
      </div>
    </div>
  );
}
