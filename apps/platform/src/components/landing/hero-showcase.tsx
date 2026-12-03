"use client";

import type { SubdomainInvalidReason } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarHeart,
  Check,
  Globe,
  MessageCircle,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import {
  WiseGlobe3DBadge,
  WiseTilt3DCard,
} from "@/components/ui/wise-3d-motion";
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
  const reduceMotion = useReducedMotion();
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
        className="bg-wise-tapestry relative isolate overflow-hidden bg-white px-4 pt-6 pb-12 sm:px-6 sm:pt-10 sm:pb-16"
      >
        <div
          aria-hidden="true"
          className="bg-wise-grid pointer-events-none absolute inset-0 -z-10 opacity-[0.06]"
        />

        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12">
          {/* Left Wise Editorial Column */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <EyebrowBadge
                icon={
                  <Plus
                    className="h-3.5 w-3.5"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                }
              >
                Undangan Digital + Wedding Planner
              </EyebrowBadge>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0] px-3 py-1 text-[11px] font-bold text-[#163300]">
                <span className="h-2 w-2 rounded-full bg-[#163300]" />
                <span>Transparan · Tanpa Biaya Admin Tersembunyi</span>
              </span>
            </div>

            <div className="mt-5 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="font-display text-[28px] font-extrabold leading-[0.94] tracking-[-0.04em] break-words text-[#0E0F0C] sm:text-[56px] sm:leading-[0.9]">
                Undangan{" "}
                <span className="inline-block rounded-2xl bg-[#9FE870] px-2.5 py-0.5 text-[#163300]">
                  elegan
                </span>{" "}
                &amp; persiapan rapi dalam satu platform.
              </h1>

              <WiseGlobe3DBadge className="hidden xl:flex" />
            </div>

            <p className="mt-4 max-w-[540px] text-[15.5px] leading-relaxed text-[#3B4238]">
              Pilih template terkurasi, cek subdomain impian secara real-time,
              kelola tamu via WhatsApp, dan pantau anggaran pernikahan — aktif
              otomatis lewat Midtrans.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#katalog"
                className={buttonClasses(
                  "primary",
                  "lg",
                  "gap-3 py-1.5 pr-1.5 pl-6 text-sm"
                )}
              >
                <span>Lihat Katalog Template</span>
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 place-items-center rounded-full bg-[#163300] text-[#9FE870]"
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
                </span>
              </a>
              <button
                type="button"
                onClick={() => onOpenPreview(defaultPreviewSlug)}
                className={buttonClasses(
                  "outline",
                  "lg",
                  "px-5 py-3 text-sm text-[#0E0F0C]"
                )}
              >
                <Smartphone
                  className="h-4 w-4 text-[#163300]"
                  aria-hidden="true"
                />
                <span>Coba Live Preview</span>
              </button>
            </div>

            {/* Interactive 3-Pillar Ecosystem Switcher */}
            <div
              role="tablist"
              aria-label="Pilar Ekosistem"
              className="mt-7 grid gap-2.5"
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
                      "group relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2",
                      isActive
                        ? "border-[#163300] bg-[#163300] text-white shadow-[0_18px_36px_-22px_rgba(22,51,0,0.65)]"
                        : "border-[rgba(14,15,12,0.12)] bg-[#F2F5F0]/80 text-[#0E0F0C] hover:border-[#163300]/40 hover:bg-white"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={cn(
                          "grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-extrabold tabular-nums transition-colors",
                          isActive
                            ? "bg-[#9FE870] text-[#163300]"
                            : "bg-white text-[#163300]"
                        )}
                      >
                        {pillar.num}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-bold">
                          {pillar.title}
                        </div>
                        <div
                          className={cn(
                            "text-xs",
                            isActive ? "text-[#E8EBE6]" : "text-[#3B4238]"
                          )}
                        >
                          {pillar.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className={cn(
                        "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                        isActive ? "text-[#9FE870]" : "text-[#5D6658]"
                      )}
                      aria-hidden="true"
                    />
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="animate-pillar-progress absolute inset-x-0 bottom-0 h-[3px] bg-[#9FE870]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Wise Calculator + 3D Floating Invitation Card Stage */}
          <div className="relative min-w-0">
            <WiseTilt3DCard
              intensity={8}
              className="w-full"
              innerClassName="rounded-[32px] border border-[rgba(14,15,12,0.14)] bg-white p-4 shadow-[0_32px_64px_-28px_rgba(22,51,0,0.28)] sm:p-6"
            >
              {/* Mobile Compact 3D Globe Banner inside card header */}
              <div className="mb-3 flex items-center justify-between gap-2 xl:hidden">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EBE6] px-3 py-1 text-[11px] font-bold text-[#163300]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Preview Interaktif 3D</span>
                </span>
                <span className="text-[11px] font-bold text-[#5D6658]">
                  *.adansorganizer.id
                </span>
              </div>

              {/* Wise-Style Subdomain Input Well */}
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative mb-3 rounded-2xl border border-[rgba(14,15,12,0.14)] bg-[#F2F5F0] p-3"
              >
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold tracking-wide text-[#3B4238] uppercase">
                  <span>Alamat Subdomain Undangan</span>
                  <span
                    role="status"
                    aria-live="polite"
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold normal-case",
                      statusBadge.tone === "sage" &&
                        "bg-[#9FE870] text-[#163300]",
                      statusBadge.tone === "destructive" &&
                        "bg-[#FEF2F2] text-[#B91C1C]",
                      statusBadge.tone === "neutral" &&
                        "bg-white text-[#3B4238]"
                    )}
                  >
                    {statusBadge.label}
                  </span>
                </div>

                <label
                  htmlFor={subInputId}
                  className="flex min-w-0 items-center gap-2 rounded-xl border border-[rgba(14,15,12,0.16)] bg-white px-3 py-2 text-xs text-[#3B4238]"
                >
                  <Globe
                    className="h-4 w-4 shrink-0 text-[#163300]"
                    aria-hidden="true"
                  />
                  <input
                    id={subInputId}
                    type="text"
                    value={subdomainInput}
                    onChange={(event) =>
                      handleSubdomainChange(event.target.value)
                    }
                    aria-label="Cek ketersediaan subdomain"
                    placeholder="nama-pasangan"
                    className="min-w-0 flex-1 bg-transparent text-right text-sm font-extrabold text-[#0E0F0C] focus-visible:outline-none"
                  />
                  <span className="shrink-0 rounded-full bg-[#E8EBE6] px-2.5 py-1 text-[11px] font-bold text-[#163300]">
                    .adansorganizer.id
                  </span>
                </label>

                {normalizedDomain && checkerStatus === "available" ? (
                  <p className="mt-2 text-[11.5px] text-[#3B4238]">
                    Tautan siap diklaim saat aktivasi:{" "}
                    <span className="font-bold text-[#163300]">
                      {normalizedDomain}.adansorganizer.id
                    </span>
                  </p>
                ) : null}
              </div>

              {/* Wise Vertical Timeline Breakdown Divider */}
              <div
                aria-hidden="true"
                className="relative mb-3 ml-2 space-y-1.5 border-l-2 border-[#E8EBE6] pl-4 text-[11.5px] text-[#3B4238]"
              >
                <div className="relative flex items-center justify-between">
                  <span className="absolute -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-[#163300] bg-[#9FE870]" />
                  <span>Draft &amp; ganti Template</span>
                  <strong className="font-bold text-[#163300]">Gratis</strong>
                </div>
                <div className="relative flex items-center justify-between">
                  <span className="absolute -left-[21px] h-2.5 w-2.5 rounded-full bg-[#163300]" />
                  <span>Aktivasi Midtrans instan</span>
                  <strong className="font-bold text-[#0E0F0C]">
                    Aktif 1 tahun
                  </strong>
                </div>
              </div>

              {/* Dynamic 3D Stage Panel */}
              <div
                role="tabpanel"
                id={`${tabsBaseId}-panel-${activePillar}`}
                aria-labelledby={`${tabsBaseId}-tab-${activePillar}`}
                style={{ transform: "translateZ(32px)" }}
                className="relative min-h-[300px]"
              >
                <motion.div
                  key={activePillar}
                  initial={
                    reduceMotion
                      ? false
                      : { opacity: 0.94, rotateX: 8, y: 8 }
                  }
                  animate={{ opacity: 1, rotateX: 0, y: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="flex flex-col justify-between gap-3"
                >
                    {activePillar === 0 ? (
                      <>
                        <div className="relative overflow-hidden rounded-[24px] bg-[#163300] px-5 py-6 text-center text-white shadow-[0_22px_40px_-20px_rgba(22,51,0,0.6)]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#9FE870]/20 blur-2xl"
                          />
                          <div
                            style={{ transform: "translateZ(26px)" }}
                            className="mx-auto max-w-[300px] rounded-t-[110px] rounded-b-2xl border border-[#9FE870]/35 bg-[#1E4202]/90 px-5 py-5"
                          >
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-2.5 py-0.5 text-[10px] font-extrabold tracking-[0.16em] text-[#163300] uppercase">
                              <Sparkles
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>The Wedding Of</span>
                            </div>
                            <h3 className="mt-2.5 font-serif text-4xl font-semibold tracking-[-0.02em] text-white">
                              Budi{" "}
                              <span className="font-script text-[1.1em] font-normal text-[#9FE870]">
                                &amp;
                              </span>{" "}
                              Ani
                            </h3>
                            <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#E8EBE6]">
                              <CalendarHeart
                                className="h-3.5 w-3.5 text-[#9FE870]"
                                aria-hidden="true"
                              />
                              <span>Sabtu, 12 Desember 2026 &middot; Jakarta</span>
                            </div>
                            <div className="mt-3.5 rounded-xl border border-[#9FE870]/30 bg-[#163300] px-3.5 py-2 text-xs text-[#E8EBE6]">
                              Kepada Yth:{" "}
                              <strong className="text-[#9FE870]">
                                Keluarga Bapak Hendra
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#0E0F0C] tabular-nums">
                              142
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#3B4238]">
                              Tamu Terkirim
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[#9FE870] bg-[#EDFCE4] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#163300] tabular-nums">
                              84%
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#163300]">
                              Sudah Dibuka
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[#163300] bg-[#163300] p-3 text-center text-white">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#9FE870] tabular-nums">
                              118
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#E8EBE6]">
                              RSVP Hadir
                            </div>
                          </div>
                        </div>
                      </>
                    ) : null}

                    {activePillar === 1 ? (
                      <>
                        <div className="rounded-[24px] border border-[#163300]/20 bg-[#163300] px-5 py-6 text-left text-white shadow-[0_22px_40px_-20px_rgba(22,51,0,0.55)]">
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-2.5 py-1 text-[10px] font-extrabold tracking-[0.14em] text-[#163300] uppercase">
                            <Wallet className="h-3 w-3" aria-hidden="true" />
                            <span>Add-on Ekosistem</span>
                          </div>
                          <h3 className="mt-2.5 mb-3 font-display text-2xl font-extrabold leading-tight text-white">
                            Wedding Budget Planner
                          </h3>
                          <div className="mb-2 flex justify-between text-xs text-[#E8EBE6]">
                            <span>Total Estimasi</span>
                            <strong className="text-white tabular-nums">
                              Rp74.000.000
                            </strong>
                          </div>
                          <div className="mb-3 flex justify-between text-xs text-[#E8EBE6]">
                            <span>Sudah Dibayar (DP + Lunas)</span>
                            <strong className="text-[#9FE870] tabular-nums">
                              Rp53.500.000
                            </strong>
                          </div>
                          <div
                            aria-label="Progres realisasi anggaran 72 persen"
                            className="h-3 overflow-hidden rounded-full bg-[#0E0F0C]/50"
                          >
                            <div className="h-full w-[72%] rounded-full bg-[#9FE870]" />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#0E0F0C] tabular-nums">
                              6
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#3B4238]">
                              Kategori Biaya
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[#9FE870] bg-[#EDFCE4] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#163300] tabular-nums">
                              72%
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#163300]">
                              Terealisasi
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#0E0F0C]">
                              CSV
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#3B4238]">
                              Siap Ekspor
                            </div>
                          </div>
                        </div>
                      </>
                    ) : null}

                    {activePillar === 2 ? (
                      <>
                        <div className="rounded-[24px] border border-[#163300]/20 bg-[#163300] px-5 py-6 text-left text-white shadow-[0_22px_40px_-20px_rgba(22,51,0,0.55)]">
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-2.5 py-1 text-[10px] font-extrabold tracking-[0.14em] text-[#163300] uppercase">
                            <MessageCircle
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Template Pesan WhatsApp</span>
                          </div>
                          <p className="my-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs leading-relaxed text-[#E8EBE6]">
                            &ldquo;Assalamu&apos;alaikum {"{nama_tamu}"}, tanpa
                            mengurangi rasa hormat kami mengundang Bapak/Ibu ke
                            pernikahan kami melalui tautan berikut:{" "}
                            {"{link_undangan}"}&rdquo;
                          </p>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9FE870] px-3.5 py-1.5 text-[11.5px] font-extrabold text-[#163300]">
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Kirim via WhatsApp (wa.me)</span>
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#0E0F0C]">
                              1-Klik
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#3B4238]">
                              Share Personal
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#0E0F0C]">
                              Bulk
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#3B4238]">
                              Import Nama
                            </div>
                          </div>
                          <div className="rounded-2xl border border-[#9FE870] bg-[#EDFCE4] p-3 text-center">
                            <div className="font-display text-2xl font-extrabold leading-none text-[#163300]">
                              Live
                            </div>
                            <div className="mt-1 text-[11px] font-semibold text-[#163300]">
                              Visit Logs
                            </div>
                          </div>
                        </div>
                      </>
                    ) : null}
                </motion.div>
              </div>
            </WiseTilt3DCard>
          </div>
        </div>
      </section>

      {/* Wise Trust Strip */}
      <div className="border-y border-[rgba(14,15,12,0.1)] bg-[#E8EBE6]/65 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0E0F0C]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
              <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>Aktif Instan via Midtrans (QRIS, VA, E-Wallet)</span>
          </div>
          <div className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0E0F0C]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#9FE870] text-[#163300]">
              <Check className="h-3.5 w-3.5" strokeWidth={2.6} aria-hidden="true" />
            </span>
            <span>Masa Aktif 1 Tahun + Opsi Perpanjangan</span>
          </div>
          <div className="inline-flex items-center gap-2 text-[12.5px] font-bold text-[#0E0F0C]">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <ShieldCheck
                className="h-3.5 w-3.5"
                strokeWidth={2.3}
                aria-hidden="true"
              />
            </span>
            <span>Tersedia Layanan Terima Beres oleh Admin</span>
          </div>
        </div>
      </div>
    </>
  );
}
