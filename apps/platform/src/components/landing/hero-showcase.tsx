"use client";

import type { SubdomainInvalidReason } from "@adans/shared";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Globe,
  Plus,
  Smartphone,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSubdomainStatusLabel } from "./landing-data";
import { EyebrowBadge } from "./section-header";

export interface HeroShowcaseProps {
  defaultPreviewSlug: string;
  onOpenPreview: (slug: string) => void;
}

interface PillarItem {
  id: number;
  num: string;
  title: string;
  subtitle: string;
}

const ECOSYSTEM_PILLARS: readonly PillarItem[] = [
  {
    id: 0,
    num: "01",
    title: "Undangan Wildcard Subdomain",
    subtitle: "Desain responsif 9:16, RSVP, Amplop Digital & ?to=NamaTamu",
  },
  {
    id: 1,
    num: "02",
    title: "Wedding Budget Planner Interaktif",
    subtitle: "Estimasi vs aktual, status DP/Lunas, dan ekspor CSV",
  },
  {
    id: 2,
    num: "03",
    title: "Share WhatsApp & Analitik Tamu",
    subtitle: "Pantau siapa yang sudah membuka undangan secara real-time",
  },
];

type CheckerStatus = SubdomainInvalidReason | "available" | "checking" | "error";

export function HeroShowcase({
  defaultPreviewSlug,
  onOpenPreview,
}: HeroShowcaseProps) {
  const [activePillar, setActivePillar] = useState<number>(0);
  const [subdomainInput, setSubdomainInput] = useState("budi-ani");
  const [normalizedDomain, setNormalizedDomain] = useState("budi-ani");
  const [checkerStatus, setCheckerStatus] = useState<CheckerStatus>("available");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const subInputId = useId();
  const tabsBaseId = useId();

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      abortRef.current?.abort();
    };
  }, []);

  function runSubdomainCheck(value: string) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    abortRef.current?.abort();

    setCheckerStatus("checking");

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(
          `/api/subdomains/check?subdomain=${encodeURIComponent(value)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          setCheckerStatus("error");
          return;
        }

        const payload = (await response.json()) as {
          normalized?: string;
          available?: boolean;
          reason?: SubdomainInvalidReason | "available";
        };

        if (typeof payload.normalized === "string") {
          setNormalizedDomain(payload.normalized);
        }

        if (payload.reason) {
          setCheckerStatus(payload.reason);
        } else {
          setCheckerStatus(payload.available ? "available" : "invalid_format");
        }
      } catch (error) {
        if ((error as { name?: string })?.name === "AbortError") {
          return;
        }
        setCheckerStatus("error");
      }
    }, 250);
  }

  function handleSubdomainChange(value: string) {
    setSubdomainInput(value);
    runSubdomainCheck(value);
  }

  const statusBadge = getSubdomainStatusLabel(checkerStatus);

  return (
    <>
      <section
        id="top"
        className="relative overflow-hidden px-4 pt-5 pb-10 sm:px-6 sm:pt-8 sm:pb-14"
        style={{
          backgroundImage:
            "radial-gradient(650px 340px at 92% 8%, rgba(244, 114, 182, 0.14), transparent 70%), radial-gradient(500px 320px at 8% 85%, rgba(45, 90, 71, 0.09), transparent 70%)",
        }}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
          {/* Left Editorial Column */}
          <div>
            <EyebrowBadge
              icon={
                <Plus
                  className="h-3.5 w-3.5"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              }
            >
              Undangan Digital + Wedding Planner
            </EyebrowBadge>

            <h1 className="mt-4 font-serif text-[34px] font-bold leading-[1.06] tracking-[-0.02em] text-[#1C1917] sm:text-5xl">
              Undangan{" "}
              <span className="px-0.5 font-script text-[1.16em] font-normal text-[#BE185D]">
                elegan
              </span>{" "}
              &amp; persiapan rapi dalam satu platform.
            </h1>

            <p className="mt-3.5 max-w-[540px] text-[15px] leading-relaxed text-[#57534E]">
              Pilih template terkurasi, cek subdomain impian secara real-time,
              kelola tamu via WhatsApp, dan pantau anggaran pernikahan — aktif
              otomatis lewat Midtrans.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href="#katalog"
                className={buttonClasses("primary", "md", "px-5 py-2.5")}
              >
                <span>Lihat Katalog Template</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onOpenPreview(defaultPreviewSlug)}
                className={buttonClasses("outline", "md", "px-5 py-2.5")}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                <span>Coba Live Preview</span>
              </button>
            </div>

            {/* Interactive 3-Pillar Ecosystem Switcher */}
            <div
              role="tablist"
              aria-label="Pilar Ekosistem"
              className="mt-6 grid gap-2"
            >
              {ECOSYSTEM_PILLARS.map((pillar) => {
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    id={`${tabsBaseId}-tab-${pillar.id}`}
                    aria-selected={isActive}
                    aria-controls={`${tabsBaseId}-panel-${pillar.id}`}
                    onClick={() => setActivePillar(pillar.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-3.5 py-2.5 text-left transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2",
                      isActive
                        ? "border-[#BE185D] bg-white shadow-[0_6px_18px_rgba(190,24,93,0.09)]"
                        : "border-[#E7DFD5] bg-white/85 hover:border-[#D6CBBF] hover:bg-white"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "w-6 shrink-0 text-xs font-bold tabular-nums",
                          isActive ? "text-[#BE185D]" : "text-[#57534E]"
                        )}
                      >
                        {pillar.num}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-bold text-[#1C1917]">
                          {pillar.title}
                        </div>
                        <div className="text-xs text-[#57534E]">
                          {pillar.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#57534E]"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Interactive Stage */}
          <div className="rounded-3xl border border-[#E7DFD5] bg-white p-4 shadow-[0_10px_30px_rgba(28,25,23,0.08)] sm:p-5">
            {/* Live Subdomain Checker Bar */}
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DFD5] pb-3">
              <label
                htmlFor={subInputId}
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[#E7DFD5] bg-[#FCF9F5] px-2.5 py-1.5 text-xs text-[#57534E]"
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <input
                  id={subInputId}
                  type="text"
                  value={subdomainInput}
                  onChange={(event) => handleSubdomainChange(event.target.value)}
                  aria-label="Cek ketersediaan subdomain"
                  placeholder="nama-pasangan"
                  className="min-w-0 w-24 flex-1 rounded-md border border-[#E7DFD5] bg-white px-2 py-0.5 text-right text-xs font-bold text-[#1C1917] focus-visible:border-[#BE185D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-1"
                />
                <span className="shrink-0 font-medium text-[#57534E]">
                  .adansorganizer.id
                </span>
              </label>

              <span
                role="status"
                aria-live="polite"
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  statusBadge.tone === "sage" && "bg-[#ECF4F0] text-[#2D5A47]",
                  statusBadge.tone === "destructive" &&
                    "bg-[#FEF2F2] text-[#B91C1C]",
                  statusBadge.tone === "neutral" && "bg-[#F4EDE4] text-[#57534E]"
                )}
              >
                {statusBadge.label}
              </span>
            </div>

            {normalizedDomain && checkerStatus === "available" ? (
              <p className="mb-3 text-[11.5px] text-[#57534E]">
                Tautan siap diklaim saat aktivasi:{" "}
                <span className="font-semibold text-[#1C1917]">
                  {normalizedDomain}.adansorganizer.id
                </span>
              </p>
            ) : null}

            {/* Stage Panel */}
            <div
              role="tabpanel"
              id={`${tabsBaseId}-panel-${activePillar}`}
              aria-labelledby={`${tabsBaseId}-tab-${activePillar}`}
              className="flex min-h-[272px] flex-col justify-between gap-3"
            >
              {activePillar === 0 ? (
                <>
                  <div className="rounded-[18px] border border-[#E5DACB] bg-gradient-to-br from-[#FBF8F3] to-[#F3ECE2] px-4 py-5 text-center">
                    <div className="text-[10px] font-bold tracking-[0.16em] text-[#9A5B13] uppercase">
                      The Wedding Of
                    </div>
                    <h3 className="mt-1.5 mb-1 font-serif text-3xl font-semibold text-[#292524]">
                      Budi &amp; Ani
                    </h3>
                    <div className="text-xs text-[#57534E]">
                      Sabtu, 12 Desember 2026 &middot; Jakarta
                    </div>
                    <div className="mt-3 inline-block rounded-xl border border-[#DFD3C3] bg-white/85 px-3.5 py-2 text-xs text-[#1C1917]">
                      Kepada Yth:{" "}
                      <strong>Keluarga Bapak Hendra</strong>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#1C1917] tabular-nums">
                        142
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Tamu Terkirim
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#2D5A47] tabular-nums">
                        84%
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Sudah Dibuka
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#BE185D] tabular-nums">
                        118
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        RSVP Hadir
                      </div>
                    </div>
                  </div>
                </>
              ) : null}

              {activePillar === 1 ? (
                <>
                  <div className="rounded-[18px] border border-[#C3DDD0] bg-[#ECF4F0] px-4 py-5 text-left">
                    <div className="text-[10px] font-bold tracking-[0.16em] text-[#2D5A47] uppercase">
                      Add-on Ekosistem
                    </div>
                    <h3 className="mt-1 mb-2.5 font-serif text-2xl font-semibold text-[#1C1917]">
                      Wedding Budget Planner
                    </h3>
                    <div className="mb-1.5 flex justify-between text-xs text-[#1C1917]">
                      <span>Total Estimasi</span>
                      <strong className="tabular-nums">Rp74.000.000</strong>
                    </div>
                    <div className="mb-2.5 flex justify-between text-xs text-[#1C1917]">
                      <span>Sudah Dibayar (DP + Lunas)</span>
                      <strong className="text-[#2D5A47] tabular-nums">
                        Rp53.500.000
                      </strong>
                    </div>
                    <div
                      aria-label="Progres realisasi anggaran 72 persen"
                      className="h-2 overflow-hidden rounded-full bg-[#D1E5DA]"
                    >
                      <div className="h-full w-[72%] bg-[#2D5A47]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#1C1917] tabular-nums">
                        6
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Kategori Biaya
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#2D5A47] tabular-nums">
                        72%
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Terealisasi
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#1C1917]">
                        CSV
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Siap Ekspor
                      </div>
                    </div>
                  </div>
                </>
              ) : null}

              {activePillar === 2 ? (
                <>
                  <div className="rounded-[18px] border border-[#FBCFE8] bg-[#FDF2F6] px-4 py-5 text-left">
                    <div className="text-[10px] font-bold tracking-[0.16em] text-[#BE185D] uppercase">
                      Template Pesan WhatsApp
                    </div>
                    <p className="my-2 text-xs leading-relaxed text-[#44403C]">
                      &ldquo;Assalamu&apos;alaikum {"{nama_tamu}"}, tanpa
                      mengurangi rasa hormat kami mengundang Bapak/Ibu ke
                      pernikahan kami melalui tautan berikut:{" "}
                      {"{link_undangan}"}&rdquo;
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D5A47] px-3 py-1.5 text-[11.5px] font-bold text-white">
                      Kirim via WhatsApp (wa.me)
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#1C1917]">
                        1-Klik
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Share Personal
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#1C1917]">
                        Bulk
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Import Nama
                      </div>
                    </div>
                    <div className="rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] p-2.5 text-center">
                      <div className="text-base font-bold text-[#2D5A47]">
                        Live
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        Visit Logs
                      </div>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <div className="border-y border-[#E7DFD5] bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#57534E]">
            <Check
              className="h-4 w-4 shrink-0 text-[#2D5A47]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>Aktif Instan via Midtrans (QRIS, VA, E-Wallet)</span>
          </div>
          <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#57534E]">
            <Check
              className="h-4 w-4 shrink-0 text-[#2D5A47]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>Masa Aktif 1 Tahun + Opsi Perpanjangan</span>
          </div>
          <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#57534E]">
            <Check
              className="h-4 w-4 shrink-0 text-[#2D5A47]"
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span>Tersedia Layanan Terima Beres oleh Admin</span>
          </div>
        </div>
      </div>
    </>
  );
}
