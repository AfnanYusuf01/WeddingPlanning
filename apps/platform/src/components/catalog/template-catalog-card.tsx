"use client";

import type { Product } from "@adans/shared";
import { ArrowUpRight, Eye, MessageCircle } from "lucide-react";
import Link from "next/link";
import { resolveTemplateVisual } from "@/components/landing/landing-data";
import { ScrollScenePlane } from "@/components/landing/motion-primitives";
import { RichTemplateMockup } from "@/components/landing/rich-template-mockup";
import { cn, formatIdr } from "@/lib/utils";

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

export interface TemplateCatalogCardProps {
  template: Product;
  index: number;
  ctaMode?: "pricing-anchor" | "dashboard";
  onSelectTemplate?: (slug: string) => void;
  enableParallax?: boolean;
}

export function TemplateCatalogCard({
  template,
  index,
  ctaMode = "pricing-anchor",
  onSelectTemplate,
  enableParallax = false,
}: TemplateCatalogCardProps) {
  const visual = resolveTemplateVisual(template);
  const pedestal = PEDESTAL_SURFACES[template.slug] ?? "bg-[#EAE0D2]";
  const isDarkPedestal = template.slug === "romantic-gothic";

  const mockup = (
    <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
      <RichTemplateMockup
        product={template}
        size="sm"
        rimLight={isDarkPedestal}
      />
    </div>
  );

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#241B16]/12 bg-[#FFFFFF] shadow-[0_14px_32px_-24px_rgba(36,27,22,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B69A72]/65 hover:shadow-[0_26px_52px_-24px_rgba(36,27,22,0.24)]">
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
            isDarkPedestal ? "border-[#E7C882]/22" : "border-[#241B16]/10"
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

        {enableParallax ? (
          <ScrollScenePlane
            yRange={index % 3 === 1 ? [24, -22] : [14, -18]}
            scaleRange={[0.95, 1.04]}
            className="relative z-10"
          >
            {mockup}
          </ScrollScenePlane>
        ) : (
          <div className="relative z-10">{mockup}</div>
        )}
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

          {ctaMode === "dashboard" ? (
            <Link
              href={`/dashboard?template=${encodeURIComponent(template.slug)}`}
              className="editorial-burgundy-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#7A283A] bg-[#7A283A] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#FAF3EA] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
            >
              <span>Gunakan</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            </Link>
          ) : (
            <a
              href="#harga"
              onClick={() => onSelectTemplate?.(template.slug)}
              className="editorial-burgundy-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#7A283A] bg-[#7A283A] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#FAF3EA] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
            >
              <span>Gunakan</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function CustomConceptCard({
  indexNumber,
  consultUrl,
  pricingHref = "#harga",
}: {
  indexNumber: number;
  consultUrl: string;
  pricingHref?: string;
}) {
  return (
    <div className="flex h-full flex-col justify-between rounded-[20px] border border-[#E7C882]/42 bg-[#143328] p-6 text-[#FAF3EA] shadow-[0_14px_32px_-24px_rgba(20,51,40,0.45)] lg:p-7">
      <div>
        <p className="font-lining font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
          {String(indexNumber).padStart(2, "0")} &mdash; Konsep Khusus
        </p>
        <h3 className="mt-3 font-serif text-[30px] leading-[1.1] font-medium text-[#FAF3EA]">
          Ingin nuansa adat atau warna yang{" "}
          <em className="font-normal text-[#E7C882] italic">berbeda</em>?
        </h3>
        <p className="mt-3 font-editorial text-[13.5px] leading-[1.62] text-[#D7E4DC]">
          Ceritakan adat daerah, palet warna, atau referensi visual yang
          diinginkan. Tim kami siap menyiapkan konsep khusus maupun pengisian
          penuh lewat Jasa Terima Beres.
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
          href={consultUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E7C882] bg-[#E7C882] px-5 py-3.5 font-editorial text-[13px] font-semibold text-[#143328] transition-colors hover:bg-[#D5B267]"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          <span>Konsultasi via WhatsApp</span>
        </a>
        <a
          href={pricingHref}
          className="mt-3 block text-center font-editorial text-[12px] font-medium text-[#D7E4DC] underline underline-offset-4 hover:text-[#FAF3EA]"
        >
          Lihat opsi Jasa Terima Beres
        </a>
      </div>
    </div>
  );
}
