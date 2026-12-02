"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  HeartHandshake,
  HelpCircle,
  Minus,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { FAQ_ENTRIES } from "./landing-data";
import { SectionHeader } from "./section-header";

export function FaqAndFooter() {
  const reduceMotion = useReducedMotion();
  const [openIds, setOpenIds] = useState<string[]>(() =>
    FAQ_ENTRIES.filter((entry) => entry.defaultOpen).map((entry) => entry.id)
  );

  function toggleFaq(id: string) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <>
      <section
        id="faq"
        aria-label="Pertanyaan Umum"
        className="border-t border-[rgba(14,15,12,0.1)] bg-white px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
          <div>
            <SectionHeader
              eyebrow="Pertanyaan Umum"
              icon={<HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              title={
                <>
                  Hal yang sering{" "}
                  <span className="inline-block rounded-xl bg-[#9FE870] px-2 py-0.5 text-[#163300]">
                    ditanyakan
                  </span>{" "}
                  calon pengantin.
                </>
              }
              subtitle="Semua proses dari penyusunan draft hingga aktivasi subdomain dirancang transparan dan mandiri."
            />
          </div>

          <div className="grid gap-3">
            {FAQ_ENTRIES.map((entry) => {
              const isOpen = openIds.includes(entry.id);
              const buttonId = `faq-btn-${entry.id}`;
              const panelId = `faq-panel-${entry.id}`;

              return (
                <div
                  key={entry.id}
                  className="overflow-hidden rounded-2xl border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0]"
                >
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(entry.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[14px] font-bold text-[#0E0F0C] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#163300]"
                  >
                    <span>{entry.question}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
                      {isOpen ? (
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isOpen ? (
                    <motion.div
                      key="faq-content"
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={reduceMotion ? false : { opacity: 0.94, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      className="overflow-hidden bg-white px-5 pt-2 pb-4 text-[13.5px] leading-relaxed text-[#3B4238]"
                    >
                      {entry.answer}
                    </motion.div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing Wise Bright Lime CTA Banner */}
      <section className="bg-white px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex flex-col items-center justify-between gap-6 rounded-[32px] bg-[#9FE870] px-6 py-12 text-center text-[#163300] sm:px-10 md:flex-row md:text-left">
            <div>
              <h2 className="font-display text-[32px] font-extrabold leading-[0.94] tracking-[-0.04em] sm:text-[44px]">
                Mulai rancang hari bahagia kalian.
              </h2>
              <p className="mt-2.5 max-w-[520px] text-sm font-medium text-[#163300]/90">
                Buat draft gratis, pilih template kurasi 3D, dan uji tampilan
                langsung dari HP sebelum mengaktifkan subdomain impian.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className={buttonClasses(
                  "sage",
                  "lg",
                  "gap-2.5 py-2 pr-2 pl-6"
                )}
              >
                <span>Buat Undangan Sekarang</span>
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 place-items-center rounded-full bg-[#9FE870] text-[#163300]"
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
                </span>
              </Link>
              <a
                href="#katalog"
                className={buttonClasses(
                  "outline",
                  "lg",
                  "border-[#163300] bg-white px-6 py-3 text-[#163300]"
                )}
              >
                Lihat Desain
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#163300] px-4 py-12 text-[13px] text-[#E8EBE6] sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#9FE870] text-[#163300]"
            >
              <HeartHandshake className="h-4 w-4" strokeWidth={2.3} />
            </span>
            <div>
              <strong className="font-display text-base font-extrabold text-white">
                Adans Organizer
              </strong>{" "}
              &middot; Platform Undangan Digital &amp; Wedding Planner
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#E8EBE6]">
            <a
              href="#katalog"
              className="rounded hover:text-[#9FE870] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870]"
            >
              Katalog
            </a>
            <a
              href="#dasbor"
              className="rounded hover:text-[#9FE870] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870]"
            >
              Dasbor
            </a>
            <a
              href="#harga"
              className="rounded hover:text-[#9FE870] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870]"
            >
              Harga
            </a>
            <Link
              href="/login"
              className="rounded hover:text-[#9FE870] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9FE870]"
            >
              Masuk
            </Link>
            <span className="text-[#9FE870]/80">&copy; 2026 Adans Organizer</span>
          </div>
        </div>
      </footer>
    </>
  );
}
