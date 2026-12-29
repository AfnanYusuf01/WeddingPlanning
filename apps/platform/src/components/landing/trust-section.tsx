"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { buildWhatsAppConsultUrl } from "./landing-data";
import {
  EDITORIAL_EASE,
  ScrollScenePlane,
  SectionCurveDivider,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

export interface TrustSectionProps {
  templateCount: number;
  whatsappNumber: string;
  defaultPreviewSlug: string;
}

export function TrustSection({
  templateCount,
  whatsappNumber,
  defaultPreviewSlug,
}: TrustSectionProps) {
  const reduceMotion = useReducedMotion();
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const whatsappUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya ingin berkonsultasi mengenai proses pembuatan undangan dan fitur yang tersedia."
  );

  const commitments = [
    {
      label: "Bukan sekadar gambar promosi",
      value: `${templateCount} Template Live`,
      description:
        "Seluruh desain dapat langsung dibuka, digulir, dan diuji di layar ponsel maupun desktop sebelum Anda membuat akun.",
      action: (
        <Link
          href={`/preview/${encodeURIComponent(defaultPreviewSlug)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 border-b border-[#E7C882] pb-0.5 font-editorial text-[12.5px] font-medium text-[#E7C882] transition-colors hover:border-[#FAF3EA] hover:text-[#FAF3EA]"
        >
          <span>Uji demo asli</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
    {
      label: "Tanpa risiko bayar di muka",
      value: "Draft Gratis",
      description:
        "Lengkapi nama pasangan, acara, peta, dan foto terlebih dahulu. Checkout baru dilakukan saat undangan siap ditayangkan.",
      action: (
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 border-b border-[#FAF3EA]/45 pb-0.5 font-editorial text-[12.5px] font-medium text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:text-[#E7C882]"
        >
          <span>Mulai draft</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
    {
      label: "Verifikasi otomatis resmi",
      value: "Midtrans Snap",
      description:
        "Mendukung QRIS, Virtual Account bank besar, dan E-Wallet dengan aktivasi seketika tanpa perlu kirim bukti transfer.",
    },
    {
      label: "Dukungan nyata saat dibutuhkan",
      value: "Revisi & Terima Beres",
      description:
        "Edit sendiri sepuasnya selama 1 tahun penuh, atau serahkan pengisian data ke admin kami melalui WhatsApp resmi.",
    },
  ] as const;

  const activeProof = commitments[spotlightIdx % commitments.length]!;

  function stepProof(delta: number) {
    setSpotlightIdx((prev) => (prev + delta + commitments.length) % commitments.length);
  }

  return (
    <section
      aria-label="Komitmen Kualitas dan Transparansi"
      className="overflow-x-clip bg-[#231A15] text-[#FAF3EA]"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-12 px-5 py-20 sm:px-8 sm:py-26 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-12 lg:py-28">
        <div className="flex flex-col justify-between">
          <div>
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
              08 &mdash; Kepercayaan &amp; Transparansi
            </p>
            <h2 className="mt-4 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[50px]">
              <TextMaskReveal>
                <span>Kepercayaan lahir dari hal</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <span>
                  yang dapat{" "}
                  <em className="font-normal whitespace-nowrap text-[#E7C882] italic">
                    Anda buktikan
                  </em>
                  .
                </span>
              </TextMaskReveal>
            </h2>
            <StaggerSlide delay={0.18}>
              <p className="mt-5 font-editorial text-[15px] leading-[1.72] text-[#D8CEC0]">
                Kami memilih untuk tidak memajang testimoni fiktif maupun angka
                pelanggan karangan. Anda dapat menilai langsung kualitas desain,
                kecepatan halaman, serta kelengkapan editor sebelum memesan.
              </p>
            </StaggerSlide>
          </div>

          <div className="mt-10 border-t border-[#E7C882]/22 pt-6">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#E7C882]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div>
                <p className="font-editorial text-[13.5px] font-semibold text-[#FAF3EA]">
                  Cerita pasangan &amp; konsultasi langsung
                </p>
                <p className="mt-1 font-editorial text-[13px] leading-relaxed text-[#D8CEC0]">
                  Ruang ulasan pelanggan akan menampilkan cerita terverifikasi
                  dari pasangan yang telah menyelesaikan acara mereka. Ingin
                  bertanya terlebih dahulu?
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E7C882]/55 bg-[#2F231C] px-4 py-2.5 font-editorial text-[12.5px] font-medium text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:bg-[#7A283A]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>Tanya via WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Smooth Editorial Proof Carousel + Full 4-Pillar Grid */}
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between border border-[#E7C882]/40 bg-[#2E221B] px-6 py-5">
            <motion.div
              key={spotlightIdx}
              initial={reduceMotion ? false : { opacity: 0.4, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="pr-4"
            >
              <p className="font-lining font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#E7C882] uppercase tabular-nums">
                Jaminan {String(spotlightIdx + 1).padStart(2, "0")} / 04 &middot; {activeProof.label}
              </p>
              <p className="mt-1 font-serif text-[26px] leading-snug font-medium text-[#FAF3EA]">
                {activeProof.value}
              </p>
            </motion.div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label="Jaminan sebelumnya"
                onClick={() => stepProof(-1)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#E7C882]/45 text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:bg-[#7A283A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Jaminan berikutnya"
                onClick={() => stepProof(1)}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#E7C882]/45 text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:bg-[#7A283A]"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {commitments.map((item, idx) => {
              const highlighted = idx === spotlightIdx;
              return (
                <ScrollScenePlane
                  key={item.label}
                  yRange={idx % 2 === 0 ? [18, -14] : [-12, 16]}
                  className="h-full"
                >
                  <div
                    className={cn(
                      "flex h-full flex-col justify-between rounded-2xl border p-7 transition-colors duration-300 sm:p-8",
                      highlighted
                        ? "border-[#E7C882] bg-[#36271F]"
                        : "border-[#E7C882]/24 bg-[#2E221B]"
                    )}
                  >
                    <div>
                      <p className="font-editorial text-[10.5px] font-medium tracking-[0.18em] text-[#E7C882] uppercase">
                        {item.label}
                      </p>
                      <p className="font-lining mt-3 font-serif text-[30px] leading-tight font-medium text-[#FAF3EA]">
                        {item.value}
                      </p>
                      <p className="mt-3 font-editorial text-[13.5px] leading-[1.68] text-[#D8CEC0]">
                        {item.description}
                      </p>
                    </div>
                    {"action" in item && item.action ? (
                      <div className="mt-6">{item.action}</div>
                    ) : null}
                  </div>
                </ScrollScenePlane>
              );
            })}
          </div>
        </div>
      </div>

      <SectionCurveDivider
        variant="hairline"
        fillColor="#FCF9F4"
        strokeColor="rgba(182,154,114,0.38)"
      />
    </section>
  );
}
