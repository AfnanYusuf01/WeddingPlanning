"use client";

import { HeartHandshake, HelpCircle, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FAQ_ENTRIES } from "./landing-data";
import { SectionHeader } from "./section-header";

export function FaqAndFooter() {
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
        className="border-t border-[#E7DFD5] bg-[#F4EDE4] px-4 py-10 sm:px-6 sm:py-14"
      >
        <div className="mx-auto max-w-6xl">
          <SectionHeader
            eyebrow="Pertanyaan Umum"
            icon={<HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />}
            title="Hal yang sering ditanyakan calon pengantin."
          />

          <div className="mt-6 grid gap-2.5">
            {FAQ_ENTRIES.map((entry) => {
              const isOpen = openIds.includes(entry.id);
              const buttonId = `faq-btn-${entry.id}`;
              const panelId = `faq-panel-${entry.id}`;

              return (
                <div
                  key={entry.id}
                  className="overflow-hidden rounded-[14px] border border-[#E7DFD5] bg-white"
                >
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(entry.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left text-[13.5px] font-semibold text-[#1C1917] transition-colors hover:bg-[#FCF9F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#BE185D] sm:px-5"
                  >
                    <span>{entry.question}</span>
                    {isOpen ? (
                      <Minus
                        className="h-4 w-4 shrink-0 text-[#BE185D]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus
                        className="h-4 w-4 shrink-0 text-[#57534E]"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {isOpen ? (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="px-4 pb-4 text-[13px] leading-relaxed text-[#57534E] sm:px-5"
                    >
                      {entry.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[#1C1917] px-4 py-8 text-[12.5px] text-[#E7E5E4] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid h-7 w-7 place-items-center rounded-lg bg-[#BE185D] text-white"
            >
              <HeartHandshake className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <strong className="text-white">Adans Organizer</strong> &middot;
              Platform Undangan Digital &amp; Wedding Planner
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#D6D3D1]">
            <a
              href="#katalog"
              className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
            >
              Katalog
            </a>
            <a
              href="#dasbor"
              className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
            >
              Dasbor
            </a>
            <a
              href="#harga"
              className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
            >
              Harga
            </a>
            <Link
              href="/login"
              className="rounded hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D]"
            >
              Masuk
            </Link>
            <span className="text-[#A8A29E]">&copy; 2026 Adans Organizer</span>
          </div>
        </div>
      </footer>
    </>
  );
}
