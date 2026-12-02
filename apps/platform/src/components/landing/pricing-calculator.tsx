"use client";

import type { Product } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, CreditCard, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { WiseTilt3DCard } from "@/components/ui/wise-3d-motion";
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
  const reduceMotion = useReducedMotion();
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
      className="bg-[#E8EBE6]/65 px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <SectionHeader
          eyebrow="Harga Transparan & Ekosistem Add-on"
          icon={<CreditCard className="h-3.5 w-3.5" aria-hidden="true" />}
          title={
            <>
              Bayar sekali untuk 1 tahun aktif, tambah{" "}
              <span className="inline-block rounded-xl bg-[#9FE870] px-2.5 py-0.5 text-[#163300]">
                add-on
              </span>{" "}
              sesuai kebutuhan.
            </>
          }
          subtitle="Simulasikan total checkout ala kalkulator transparan Wise. Pembayaran otomatis via Midtrans (QRIS, Virtual Account, E-Wallet)."
        />

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          {/* Wise Deep Forest Calculator Card */}
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            innerClassName="rounded-[32px] border border-[#163300] bg-[#163300] p-5 text-white shadow-[0_30px_60px_-28px_rgba(22,51,0,0.55)] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-3 py-1 text-[11px] font-extrabold tracking-[0.09em] text-[#163300] uppercase">
                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simulasi Checkout</span>
              </span>
              <span className="rounded-full border border-[#9FE870]/40 bg-white/10 px-3 py-1 text-xs font-bold text-[#9FE870]">
                {activeName}
              </span>
            </div>

            <div className="mt-4">
              <motion.div
                key={totalPrice}
                initial={reduceMotion ? false : { scale: 0.96, opacity: 0.9 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 280, damping: 20 }}
                data-testid="total-idr-price"
                className="font-display text-[42px] font-extrabold leading-[1.02] text-white tabular-nums sm:text-[50px]"
              >
                {formatIdr(totalPrice)}
              </motion.div>
            </div>

            <p className="mt-2 text-[13px] leading-relaxed text-[#E8EBE6]">
              Termasuk subdomain aktif 1 tahun, tamu tanpa batas, edit konten
              terstruktur, tracking kunjungan, dan RSVP.
            </p>

            {/* Wise Fee Timeline Stepper */}
            <div
              aria-hidden="true"
              className="mt-4 ml-2 space-y-1 border-l-2 border-[#9FE870]/35 pl-4 text-xs text-[#E8EBE6]"
            >
              <div className="flex justify-between">
                <span>Harga Template ({activeName})</span>
                <strong className="text-white tabular-nums">
                  {formatIdr(basePrice)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Total Add-on ({selectedAddonSlugs.length} dipilih)</span>
                <strong className="text-[#9FE870] tabular-nums">
                  +{formatIdr(addonsTotal)}
                </strong>
              </div>
            </div>

            {/* Base Template Selection */}
            {templates.length > 0 ? (
              <div className="mt-5">
                <div className="mb-2 text-xs font-bold text-[#E8EBE6]">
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
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870] focus-visible:ring-offset-2 focus-visible:ring-offset-[#163300]",
                          isSelected
                            ? "border-[#9FE870] bg-[#9FE870] text-[#163300]"
                            : "border-white/20 bg-white/10 text-white hover:border-[#9FE870]/60"
                        )}
                      >
                        <span>{template.name}</span>
                        <span className="tabular-nums opacity-90">
                          ({formatIdr(template.price)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Modular Add-on Checkboxes */}
            <div className="mt-5 grid gap-2.5">
              {addonOptions.map((addon) => {
                const checked = selectedAddonSlugs.includes(addon.slug);

                return (
                  <label
                    key={addon.slug}
                    className={cn(
                      "flex cursor-pointer items-start justify-between gap-3 rounded-2xl border px-4 py-3 transition-all",
                      checked
                        ? "border-[#9FE870] bg-[#9FE870]/15"
                        : "border-white/15 bg-white/5 hover:border-white/30"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.slug)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9FE870] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870] focus-visible:ring-offset-2 focus-visible:ring-offset-[#163300]"
                      />
                      <div>
                        <div className="text-[13px] font-bold text-white">
                          {addon.name}
                        </div>
                        <div className="text-[11.5px] leading-snug text-[#E8EBE6]/85">
                          {addon.description}
                        </div>
                      </div>
                    </div>
                    <strong className="shrink-0 text-[12.5px] whitespace-nowrap text-[#9FE870] tabular-nums">
                      {addon.badgeLabel}
                    </strong>
                  </label>
                );
              })}
            </div>

            <Link
              href={checkoutHref}
              className={buttonClasses(
                "primary",
                "lg",
                "mt-6 w-full justify-between py-2 pr-2 pl-6"
              )}
            >
              <span>Lanjut Checkout Midtrans</span>
              <span
                aria-hidden="true"
                className="grid h-9 w-9 place-items-center rounded-full bg-[#163300] text-[#9FE870]"
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
              </span>
            </Link>
          </WiseTilt3DCard>

          {/* Value & Midtrans Clarity Card */}
          <div className="flex flex-col justify-between gap-6 rounded-[32px] border border-[rgba(14,15,12,0.12)] bg-white p-6 shadow-[0_18px_36px_-26px_rgba(14,15,12,0.16)] sm:p-8">
            <div>
              <h3 className="font-display text-[28px] font-extrabold leading-[1.05] text-[#0E0F0C]">
                Kenapa bukan lewat chat WhatsApp manual?
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[#3B4238]">
                Tidak perlu menunggu balasan admin berjam-jam hanya untuk
                mengganti jam akad atau menambah foto prewedding.
              </p>

              <ul className="mt-5 grid gap-3.5 text-[13.5px] text-[#0E0F0C]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span>Subdomain langsung live detik itu juga setelah lunas</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span>
                    Revisi teks, foto, &amp; rekening sepuasnya tanpa biaya
                    tambahan
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span>Moderasi ucapan spam langsung dari dasbor RSVP</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <span>Perpanjang masa aktif +1 tahun kapan pun dibutuhkan</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#163300]">
                <ShieldCheck
                  className="h-4 w-4 text-[#163300]"
                  aria-hidden="true"
                />
                <span>Metode Pembayaran Resmi Midtrans Snap</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="sage">QRIS</Badge>
                <Badge variant="default">Virtual Account</Badge>
                <Badge variant="blush">E-Wallet</Badge>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#3B4238]">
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
