"use client";

import type { Product } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn, formatIdr } from "@/lib/utils";
import { resolveCatalogAddons } from "./landing-data";
import {
  EDITORIAL_EASE,
  ScrollDepthReveal,
  ScrollPerspectiveUnfurl,
  ScrollScenePlane,
  ScrollVelocityDrift,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

const PRICING_RIBBON_ITEMS = [
  "Sekali Bayar Aktif 1 Tahun",
  "Tanpa Batas Kuota Tamu",
  "Revisi Mandiri Gratis",
  "Midtrans QRIS & VA",
  "Draft Gratis Tanpa Risiko",
] as const;

export interface PricingCalculatorProps {
  templates: Product[];
  addons: Product[];
  selectedTemplateSlug: string;
  onSelectTemplate: (slug: string) => void;
}

const DEFAULT_BUNDLE_INCLUDED_SLUGS = [
  "wedding-budget-planner",
  "remove-watermark",
  "extend-1-year",
] as const;

export function PricingCalculator({
  templates,
  addons,
  selectedTemplateSlug,
  onSelectTemplate,
}: PricingCalculatorProps) {
  const reduceMotion = useReducedMotion();
  const [selectedAddonSlugs, setSelectedAddonSlugs] = useState<string[]>([]);

  const addonOptions = useMemo(() => resolveCatalogAddons(addons), [addons]);

  const bundleProduct = useMemo(
    () => addons.find((a) => a.slug === "bundle-hemat-nikah") ?? null,
    [addons]
  );

  const bundleIncludedSlugs = useMemo<string[]>(() => {
    const raw = bundleProduct?.metadata.included_slugs;
    if (Array.isArray(raw)) {
      return raw.filter((item): item is string => typeof item === "string");
    }
    return [...DEFAULT_BUNDLE_INCLUDED_SLUGS];
  }, [bundleProduct]);

  const isBundleSelected = selectedAddonSlugs.includes("bundle-hemat-nikah");

  const activeTemplate = useMemo(
    () =>
      templates.find((item) => item.slug === selectedTemplateSlug) ??
      templates[0] ??
      null,
    [templates, selectedTemplateSlug]
  );

  const basePrice = activeTemplate?.price ?? 99000;
  const activeSlug = activeTemplate?.slug ?? "modern-minimal";
  const activeName = activeTemplate?.name ?? "Modern Minimal";

  const addonsTotal = useMemo(
    () =>
      addonOptions
        .filter((addon) => selectedAddonSlugs.includes(addon.slug))
        .reduce((sum, addon) => sum + addon.price, 0),
    [addonOptions, selectedAddonSlugs]
  );

  const totalPrice = basePrice + addonsTotal;

  const essentialTemplates = templates.filter((t) => t.price <= 119000);
  const signatureTemplates = templates.filter((t) => t.price > 119000);
  const minEssentialPrice =
    essentialTemplates.length > 0
      ? Math.min(...essentialTemplates.map((t) => t.price))
      : 99000;
  const minSignaturePrice =
    signatureTemplates.length > 0
      ? Math.min(...signatureTemplates.map((t) => t.price))
      : 129000;
  const maxSignaturePrice =
    signatureTemplates.length > 0
      ? Math.max(...signatureTemplates.map((t) => t.price))
      : 159000;

  function toggleAddon(slug: string) {
    setSelectedAddonSlugs((prev) => {
      if (slug === "bundle-hemat-nikah") {
        if (prev.includes(slug)) {
          return prev.filter((item) => item !== slug);
        }
        // Remove overlapping individual items so customers never double-pay
        const withoutIncluded = prev.filter(
          (item) => !bundleIncludedSlugs.includes(item)
        );
        return [...withoutIncluded, slug];
      }

      if (prev.includes("bundle-hemat-nikah") && bundleIncludedSlugs.includes(slug)) {
        return prev;
      }

      return prev.includes(slug)
        ? prev.filter((item) => item !== slug)
        : [...prev, slug];
    });
  }

  const checkoutHref =
    selectedAddonSlugs.length > 0
      ? `/dashboard?template=${activeSlug}&addons=${selectedAddonSlugs.join(",")}`
      : `/dashboard?template=${activeSlug}`;

  return (
    <section
      id="harga"
      aria-label="Harga Transparan dan Ekosistem Add-on"
      className="overflow-x-clip bg-[#FCF9F4] text-[#231A15]"
    >
      <ScrollVelocityDrift
        items={PRICING_RIBBON_ITEMS}
        direction="right"
        bgColor="#231A15"
        textColor="#E7C882"
        borderColor="rgba(231,200,130,0.22)"
      />
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-22 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[640px]">
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#655C54] uppercase">
              05 &mdash; Harga Transparan
            </p>
            <h2 className="mt-3 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[52px]">
              <TextMaskReveal>
                <span>Satu kali bayar untuk</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <span>
                  <em className="font-normal whitespace-nowrap text-[#743C49] italic">
                    1 tahun aktif
                  </em>
                  .
                </span>
              </TextMaskReveal>
            </h2>
          </div>
          <StaggerSlide delay={0.18}>
            <p className="max-w-[400px] font-editorial text-[14.5px] leading-[1.7] text-[#655C54]">
              Tanpa langganan bulanan atau batasan kuota tamu. Pilih koleksi
              utama dan tambahkan add-on hanya sesuai kebutuhan acara.
            </p>
          </StaggerSlide>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-0 lg:overflow-hidden lg:rounded-2xl lg:border lg:border-[#292421]/14 lg:bg-[#292421]/14">
          <ScrollDepthReveal yFrom={28} xFrom={-18} scaleFrom={0.95} minOpacity={0.55} className="h-full">
          <div className="flex h-full flex-col rounded-2xl border border-[#292421]/14 bg-[#F6F1E9] p-8 sm:p-9 lg:rounded-none lg:border-0 lg:border-r lg:border-[#292421]/14">
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#655C54] uppercase">
              Koleksi Esensial
            </p>
            <p className="font-lining mt-4 font-serif text-[38px] leading-none font-medium text-[#292421] tabular-nums">
              Mulai {formatIdr(minEssentialPrice)}
            </p>
            <p className="mt-3 font-editorial text-[13.5px] leading-relaxed text-[#655C54]">
              Untuk tema minimalis &amp; botani tenang (seperti{" "}
              {essentialTemplates.slice(0, 2).map((t) => t.name).join(" & ") ||
                "Modern Minimal"}
              ).
            </p>
            <ul className="mt-7 space-y-3 border-t border-[#292421]/12 pt-6 font-editorial text-[13px] text-[#292421]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>Subdomain pribadi aktif 1 tahun</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>Daftar tamu &amp; tautan personal tanpa batas</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>RSVP, countdown, maps, musik, galeri, amplop</span>
              </li>
            </ul>
          </div>
          </ScrollDepthReveal>

          <ScrollDepthReveal yFrom={44} scaleFrom={0.93} rotateXFrom={6} minOpacity={0.6} className="h-full">
          <div className="flex h-full flex-col rounded-2xl border border-[#292421]/14 bg-[#292421] p-8 text-[#F6F1E9] sm:p-9 lg:rounded-none lg:border-0">
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#D1B996] uppercase">
              Koleksi Signature &amp; Adat
            </p>
            <p className="font-lining mt-4 font-serif text-[38px] leading-none font-medium text-[#F6F1E9] tabular-nums">
              {formatIdr(minSignaturePrice)} &ndash; {formatIdr(maxSignaturePrice)}
            </p>
            <p className="mt-3 font-editorial text-[13.5px] leading-relaxed text-[#C9C0B5]">
              Amplop segel lilin, adat Jawa klasik, songket Nusantara, velvet
              malam, dan edisi pearl rosewood.
            </p>
            <ul className="mt-7 space-y-3 border-t border-[#F6F1E9]/14 pt-6 font-editorial text-[13px] text-[#F6F1E9]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D1B996]" strokeWidth={1.75} aria-hidden="true" />
                <span>Seluruh fitur inti Koleksi Esensial</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D1B996]" strokeWidth={1.75} aria-hidden="true" />
                <span>Ornamen &amp; karakter tipografi khas tiap tema</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D1B996]" strokeWidth={1.75} aria-hidden="true" />
                <span>Revisi teks, foto, &amp; rekening bebas biaya</span>
              </li>
            </ul>
          </div>
          </ScrollDepthReveal>

          <ScrollDepthReveal yFrom={28} xFrom={18} scaleFrom={0.95} minOpacity={0.55} className="h-full">
          <div className="flex h-full flex-col rounded-2xl border border-[#292421]/14 bg-[#E9DFD2]/65 p-8 sm:p-9 lg:rounded-none lg:border-0 lg:border-l lg:border-[#292421]/14">
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#743C49] uppercase">
              Bundle Hemat Nikah
            </p>
            <p className="font-lining mt-4 font-serif text-[38px] leading-none font-medium text-[#292421] tabular-nums">
              {bundleProduct ? formatIdr(bundleProduct.price) : "Mulai Rp35.000"}
            </p>
            <p className="mt-3 font-editorial text-[13.5px] leading-relaxed text-[#655C54]">
              Paket hemat berisi 3 add-on favorit (nilai satuan Rp129.000). Jasa
              Terima Beres tersedia terpisah sebagai layanan admin.
            </p>
            <ul className="mt-7 space-y-3 border-t border-[#292421]/12 pt-6 font-editorial text-[13px] text-[#292421]">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>Wedding Budget Planner (Web + ekspor CSV)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>Hapus watermark platform di footer</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#743C49]" strokeWidth={1.75} aria-hidden="true" />
                <span>Perpanjang masa aktif +1 tahun</span>
              </li>
            </ul>
          </div>
          </ScrollDepthReveal>
        </div>

        {/* Hairline Interactive Order Estimator Ledger — 3D Perspective Unfurl */}
        <ScrollPerspectiveUnfurl fromRotateX={7} fromScale={0.95} fromY={28} className="mt-10">
        <div className="grid grid-cols-1 border border-[#292421]/16 bg-[#FFFFFF] lg:grid-cols-[1.15fr_0.85fr]">
          <div className="border-b border-[#292421]/12 p-6 sm:p-9 lg:border-r lg:border-b-0">
            <h3 className="font-serif text-[30px] leading-tight font-medium text-[#292421]">
              Kalkulator estimasi pesanan
            </h3>
            <p className="mt-1.5 font-editorial text-[13.5px] text-[#655C54]">
              Pilih template dasar serta add-on opsional untuk melihat rincian
              biaya sebelum lanjut ke dasbor.
            </p>

            {templates.length > 0 ? (
              <div className="mt-7">
                <p className="mb-3 font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#655C54] uppercase">
                  Pilih Template Dasar
                </p>
                <div
                  role="group"
                  aria-label="Pilih Template Dasar"
                  className="flex flex-wrap gap-2"
                >
                  {templates.map((template) => {
                    const isSelected = template.slug === activeSlug;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectTemplate(template.slug)}
                        className={cn(
                          "font-lining inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 font-editorial text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#743C49] focus-visible:ring-offset-2",
                          isSelected
                            ? "border-[#292421] bg-[#292421] text-[#F6F1E9]"
                            : "border-[#292421]/18 bg-[#F6F1E9] text-[#292421] hover:border-[#743C49]"
                        )}
                      >
                        <span>{template.name}</span>
                        <span className="tabular-nums opacity-85">
                          ({formatIdr(template.price)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="mt-8">
              <p className="mb-3 font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#655C54] uppercase">
                Add-on Opsional
              </p>
              <div className="divide-y divide-[#292421]/10 border-y border-[#292421]/10">
                {addonOptions.map((addon) => {
                  const includedInBundle =
                    isBundleSelected &&
                    addon.slug !== "bundle-hemat-nikah" &&
                    bundleIncludedSlugs.includes(addon.slug);
                  const checked = selectedAddonSlugs.includes(addon.slug);

                  return (
                    <label
                      key={addon.slug}
                      className={cn(
                        "flex items-start justify-between gap-4 py-4 transition-colors",
                        includedInBundle
                          ? "cursor-not-allowed opacity-55"
                          : "cursor-pointer",
                        checked ? "-mx-3 bg-[#F6F1E9] px-3" : ""
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={includedInBundle}
                          onChange={() => toggleAddon(addon.slug)}
                          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#743C49] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#292421]"
                        />
                        <div>
                          <div className="font-editorial text-[13.5px] font-semibold text-[#292421]">
                            {addon.name}
                          </div>
                          <div className="mt-0.5 font-editorial text-[12.5px] leading-relaxed text-[#655C54]">
                            {includedInBundle
                              ? "Sudah termasuk di dalam Bundle Hemat Nikah."
                              : addon.description}
                          </div>
                        </div>
                      </div>
                      <strong className="font-lining shrink-0 font-editorial text-[13px] font-semibold whitespace-nowrap text-[#743C49] tabular-nums">
                        {includedInBundle ? "Termasuk" : addon.badgeLabel}
                      </strong>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-[#F6F1E9]">
            <div className="p-6 sm:p-9 lg:sticky lg:top-24">
              <p className="font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#743C49] uppercase">
                Ringkasan Biaya
              </p>

              <div className="mt-6 space-y-3 border-b border-[#292421]/14 pb-5 font-editorial text-[13.5px]">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[#655C54]">Template ({activeName})</span>
                  <strong className="font-lining font-medium text-[#292421] tabular-nums">
                    {formatIdr(basePrice)}
                  </strong>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[#655C54]">
                    Add-on ({selectedAddonSlugs.length} dipilih)
                  </span>
                  <strong className="font-lining font-medium text-[#292421] tabular-nums">
                    {formatIdr(addonsTotal)}
                  </strong>
                </div>
              </div>

              <div className="mt-6">
                <p className="font-editorial text-[12px] text-[#655C54]">
                  Estimasi Total
                </p>
                <motion.div
                  key={totalPrice}
                  data-testid="total-idr-price"
                  initial={reduceMotion ? false : { opacity: 0.72, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                  className="font-lining mt-1 font-serif text-[48px] leading-none font-medium text-[#292421] tabular-nums sm:text-[54px]"
                >
                  {formatIdr(totalPrice)}
                </motion.div>
                <p className="mt-3 font-editorial text-[12.5px] leading-relaxed text-[#655C54]">
                  Subdomain aktif 1 tahun penuh. Pembayaran baru diminta setelah
                  draft undangan selesai Anda susun.
                </p>
              </div>

              <Link
                href={checkoutHref}
                className="editorial-burgundy-btn mt-7 inline-flex w-full items-center justify-between border border-[#743C49] bg-[#743C49] px-6 py-4 font-editorial text-[13px] font-medium tracking-[0.03em] text-[#F6F1E9] transition-colors hover:bg-[#5E2F3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#292421] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F1E9]"
              >
                <span>Lanjut Checkout Midtrans</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </Link>

              <div className="mt-6 border-t border-[#292421]/12 pt-5">
                <div className="flex items-center gap-2 font-editorial text-[12px] font-medium text-[#292421]">
                  <ShieldCheck className="h-4 w-4 text-[#743C49]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Pembayaran resmi Midtrans Snap</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 font-editorial text-[11.5px] font-medium text-[#655C54]">
                  <span className="border border-[#292421]/14 bg-[#FFFFFF] px-2.5 py-1">
                    QRIS
                  </span>
                  <span className="border border-[#292421]/14 bg-[#FFFFFF] px-2.5 py-1">
                    Virtual Account
                  </span>
                  <span className="border border-[#292421]/14 bg-[#FFFFFF] px-2.5 py-1 whitespace-nowrap">
                    E-Wallet
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </ScrollPerspectiveUnfurl>
      </div>
    </section>
  );
}
