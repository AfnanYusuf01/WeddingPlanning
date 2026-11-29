"use client";

import type { Product } from "@adans/shared";
import { ArrowRight, Check, CreditCard, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { cn, formatIdr } from "@/lib/utils";
import { resolveCatalogAddons } from "./landing-data";
import { SectionHeader } from "./section-header";

export interface PricingCalculatorProps {
  templates: Product[];
  addons: Product[];
  selectedTemplateSlug: string;
  onSelectTemplate: (slug: string) => void;
}

export function PricingCalculator({
  templates,
  addons,
  selectedTemplateSlug,
  onSelectTemplate,
}: PricingCalculatorProps) {
  const [selectedAddonSlugs, setSelectedAddonSlugs] = useState<string[]>([]);

  const addonOptions = useMemo(() => resolveCatalogAddons(addons), [addons]);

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

  function toggleAddon(slug: string) {
    setSelectedAddonSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  const checkoutHref =
    selectedAddonSlugs.length > 0
      ? `/dashboard?template=${activeSlug}&addons=${selectedAddonSlugs.join(",")}`
      : `/dashboard?template=${activeSlug}`;

  return (
    <section
      id="harga"
      aria-label="Harga Transparan dan Ekosistem Add-on"
      className="px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Harga Transparan & Ekosistem Add-on"
          icon={<CreditCard className="h-3.5 w-3.5" aria-hidden="true" />}
          title="Bayar sekali untuk 1 tahun aktif, tambah fitur sesuai kebutuhan."
          subtitle="Simulasikan total checkout Anda. Pembayaran otomatis via Midtrans (QRIS, Virtual Account, E-Wallet)."
        />

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1.06fr_1fr]">
          {/* Featured Calculator Card */}
          <div className="rounded-3xl border-2 border-[#BE185D] bg-white p-5 shadow-[0_10px_30px_rgba(28,25,23,0.08)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-[0.06em] text-[#BE185D] uppercase">
                Simulasi Checkout
              </span>
              <span className="rounded-full bg-[#FDF2F6] px-3 py-1 text-xs font-bold text-[#BE185D]">
                {activeName}
              </span>
            </div>

            <div
              data-testid="total-idr-price"
              className="mt-2.5 font-serif text-[40px] font-bold leading-[1.1] text-[#1C1917] tabular-nums"
            >
              {formatIdr(totalPrice)}
            </div>

            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#57534E]">
              Termasuk subdomain aktif 1 tahun, tamu tanpa batas, edit konten
              terstruktur, tracking kunjungan, dan RSVP.
            </p>

            {/* Base Template Selection */}
            {templates.length > 0 ? (
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold text-[#57534E]">
                  Pilih Template Dasar:
                </div>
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
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2",
                          isSelected
                            ? "border-[#BE185D] bg-[#FDF2F6] text-[#BE185D]"
                            : "border-[#E7DFD5] bg-[#FCF9F5] text-[#1C1917] hover:border-[#D6CBBF]"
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

            {/* Modular Add-on Checkboxes */}
            <div className="mt-4 grid gap-2.5">
              {addonOptions.map((addon) => {
                const checked = selectedAddonSlugs.includes(addon.slug);

                return (
                  <label
                    key={addon.slug}
                    className={cn(
                      "flex cursor-pointer items-start justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors",
                      checked
                        ? "border-[#BE185D] bg-[#FDF2F6]/50"
                        : "border-[#E7DFD5] bg-[#FCF9F5] hover:border-[#BE185D]"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.slug)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#BE185D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
                      />
                      <div>
                        <div className="text-[13px] font-bold text-[#1C1917]">
                          {addon.name}
                        </div>
                        <div className="text-[11.5px] leading-snug text-[#57534E]">
                          {addon.description}
                        </div>
                      </div>
                    </div>
                    <strong className="shrink-0 text-[12.5px] whitespace-nowrap text-[#1C1917] tabular-nums">
                      {addon.badgeLabel}
                    </strong>
                  </label>
                );
              })}
            </div>

            <Link
              href={checkoutHref}
              className={buttonClasses("primary", "lg", "mt-4 w-full py-3")}
            >
              <span>Lanjut Checkout Midtrans</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Value & Midtrans Clarity Card */}
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E7DFD5] bg-white p-5 sm:p-6">
            <div>
              <h3 className="font-serif text-[26px] font-bold leading-snug text-[#1C1917]">
                Kenapa bukan lewat chat WhatsApp manual?
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#57534E]">
                Tidak perlu menunggu balasan admin berjam-jam hanya untuk
                mengganti jam akad atau menambah foto prewedding.
              </p>

              <ul className="mt-4 grid gap-2.5 text-[13px] text-[#1C1917]">
                <li className="flex items-center gap-2.5">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#2D5A47]"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>Subdomain langsung live detik itu juga setelah lunas</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#2D5A47]"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>
                    Revisi teks, foto, &amp; rekening sepuasnya tanpa biaya
                    tambahan
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#2D5A47]"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>Moderasi ucapan spam langsung dari dasbor RSVP</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#2D5A47]"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  <span>Perpanjang masa aktif +1 tahun kapan pun dibutuhkan</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#E7DFD5] bg-[#F4EDE4] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1C1917]">
                <ShieldCheck
                  className="h-4 w-4 text-[#2D5A47]"
                  aria-hidden="true"
                />
                <span>Metode Pembayaran Resmi Midtrans Snap</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <Badge variant="sage">QRIS</Badge>
                <Badge variant="default">Virtual Account</Badge>
                <Badge variant="blush">E-Wallet</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                Mendukung QRIS instan, BCA/Mandiri/BRI/BNI Virtual Account,
                GoPay, dan ShopeePay dengan verifikasi otomatis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
