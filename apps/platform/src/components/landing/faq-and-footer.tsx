"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, MessageCircle, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { BrandMonogram } from "./editorial-navbar";
import {
  DEFAULT_WHATSAPP_NUMBER,
  FAQ_ENTRIES,
  buildWhatsAppConsultUrl,
} from "./landing-data";
import {
  MagneticButton,
  ScrollApertureCurtain,
  ScrollDepthReveal,
  ScrollScenePlane,
  SectionCurveDivider,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

export interface FaqAndFooterProps {
  whatsappNumber?: string;
}

export function FaqAndFooter({
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: FaqAndFooterProps) {
  const reduceMotion = useReducedMotion();
  const closingRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: closingProgress } = useScroll({
    target: closingRef,
    offset: ["start end", "end end"],
  });
  const closingScale = useTransform(closingProgress, [0, 1], [1.18, 1.0]);
  const closingY = useTransform(closingProgress, [0, 1], [-36, 18]);
  const [openIds, setOpenIds] = useState<string[]>(() =>
    FAQ_ENTRIES.filter((entry) => entry.defaultOpen).map((entry) => entry.id)
  );

  function toggleFaq(id: string) {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const consultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya ingin berkonsultasi sebelum membuat undangan pernikahan digital."
  );

  return (
    <>
      <section
        id="faq"
        aria-label="Pertanyaan Umum"
        className="overflow-x-clip bg-[#F2E4E1] text-[#2B1D1B]"
      >
        <SectionCurveDivider
          variant="hairline"
          fillColor="#F2E4E1"
          strokeColor="rgba(116,60,73,0.28)"
        />
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-14 lg:px-12 lg:py-22">
          <div className="lg:sticky lg:top-28">
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#743C49] uppercase">
              06 &mdash; Tanya Jawab
            </p>
            <h2 className="mt-4 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[48px]">
              Jawaban jelas sebelum{" "}
              <em className="font-normal whitespace-nowrap text-[#743C49] italic">
                Anda mulai
              </em>
              .
            </h2>
            <p className="mt-4 max-w-[380px] font-editorial text-[14.5px] leading-[1.7] text-[#655C54]">
              Masih ada hal khusus tentang konsep acara atau kebutuhan desain?
              Diskusikan langsung lewat WhatsApp.
            </p>
            <a
              href={consultUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 border-b border-[#292421] pb-1 font-editorial text-[13.5px] font-medium text-[#292421] transition-colors hover:border-[#743C49] hover:text-[#743C49]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              <span>Chat langsung di WhatsApp</span>
            </a>
          </div>

          <div className="divide-y divide-[#292421]/14 border-y border-[#292421]/14">
            {FAQ_ENTRIES.map((entry, idx) => {
              const isOpen = openIds.includes(entry.id);
              const buttonId = `faq-btn-${entry.id}`;
              const panelId = `faq-panel-${entry.id}`;

              return (
                <ScrollScenePlane
                  key={entry.id}
                  xRange={[idx % 2 === 0 ? 18 : -10, 0]}
                  opacityRange={[0.6, 1]}
                  offset={["start 96%", "start 70%"]}
                >
                <div>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(entry.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left font-serif text-[22px] leading-snug font-medium text-[#292421] transition-colors hover:text-[#743C49] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#743C49] sm:text-[24px]"
                  >
                    <span>{entry.question}</span>
                    <span
                      aria-hidden="true"
                      className="grid h-7 w-7 shrink-0 place-items-center text-[#743C49]"
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={1.6} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={1.6} />
                      )}
                    </span>
                  </button>

                  {isOpen ? (
                    <motion.div
                      key="faq-content"
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={reduceMotion ? false : { opacity: 0.9, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="pb-6 pr-10 font-editorial text-[14px] leading-[1.72] text-[#655C54]"
                    >
                      {entry.answer}
                    </motion.div>
                  ) : null}
                </div>
                </ScrollScenePlane>
              );
            })}
          </div>
        </div>
      </section>

      {/* Atmospheric Full-Bleed Closing CTA — Scroll-Linked Cinema Aperture Opening */}
      <ScrollApertureCurtain className="bg-[#F2E4E1]">
      <section
        ref={closingRef}
        aria-label="Ajakan Memulai Undangan"
        className="relative isolate overflow-hidden bg-[#292421] text-[#F6F1E9]"
      >
        <motion.img
          src="/images/landing/atelier-closing.jpg"
          width={1344}
          height={756}
          alt="Meja resepsi kayu jati di dalam Pendopo Joglo dengan tenun gading, anggrek bulan, dan lentera kuningan bercahaya lilin"
          loading="lazy"
          style={reduceMotion ? undefined : { scale: closingScale, y: closingY }}
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-[72%_50%] brightness-[0.9] will-change-transform sm:object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#231E1B]/96 via-[#292421]/84 to-[#292421]/45"
        />

        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-26 lg:px-12 lg:py-28">
          <div className="max-w-[640px]">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[#B69A72]" />
              <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#D1B996] uppercase">
                Mulai Hari Ini
              </p>
            </div>
            <h2 className="mt-5 font-serif text-[42px] leading-[1.0] font-medium tracking-[-0.02em] sm:text-[62px]">
              <TextMaskReveal>
                <span>Abadikan kabar bahagia</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.12}>
                <span>
                  dalam undangan yang{" "}
                  <em className="font-normal whitespace-nowrap text-[#D1B996] italic">
                    tak terlupakan.
                  </em>
                </span>
              </TextMaskReveal>
            </h2>
            <StaggerSlide delay={0.22}>
              <p className="mt-6 max-w-[500px] font-editorial text-[15.5px] leading-[1.72] text-[#C9C0B5]">
                Mulai susun draft pertama secara gratis hari ini, atau sapa tim
                kami via WhatsApp untuk dibantu memilih desain yang paling sesuai
                dengan tema pernikahan kalian.
              </p>
            </StaggerSlide>

            <div className="mt-10 flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <MagneticButton>
                <Link
                  href="/dashboard"
                  className="editorial-burgundy-btn inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E7C882]/65 bg-[#7A283A] px-7 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] shadow-[0_18px_36px_-16px_rgba(122,40,58,0.85)] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1511] sm:w-auto"
                >
                  <span>Buat Draft Gratis</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </Link>
              </MagneticButton>

              <a
                href={consultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FAF3EA]/40 bg-[#1C1511]/60 px-6 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1C1511] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                <span>Hubungi via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      </ScrollApertureCurtain>

      <footer className="border-t border-[#F6F1E9]/10 bg-[#1F1B18] px-5 py-16 text-[13px] text-[#C9C0B5] sm:px-8 lg:px-12">
        <ScrollDepthReveal yFrom={24} scaleFrom={0.98} minOpacity={0.65}>
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMonogram inverted />
              <strong className="font-serif text-[24px] font-medium text-[#F6F1E9]">
                Adans Organizer
              </strong>
            </div>
            <p className="mt-4 max-w-[310px] font-editorial text-[13px] leading-[1.7] text-[#C9C0B5]/85">
              Studio undangan pernikahan digital dan alat bantu persiapan
              pernikahan untuk pasangan modern di Indonesia.
            </p>
          </div>

          <div>
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#D1B996] uppercase">
              Jelajahi
            </p>
            <ul className="mt-4 space-y-2.5 font-editorial">
              <li>
                <a href="#video-preview" className="hover:text-[#F6F1E9]">
                  Demo Interaktif 3D
                </a>
              </li>
              <li>
                <Link href="/katalog" className="hover:text-[#F6F1E9]">
                  Katalog Desain
                </Link>
              </li>
              <li>
                <a href="#fitur" className="hover:text-[#F6F1E9]">
                  Fitur &amp; Keunggulan
                </a>
              </li>
              <li>
                <a href="#cara-kerja" className="hover:text-[#F6F1E9]">
                  Cara Kerja
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#D1B996] uppercase">
              Layanan
            </p>
            <ul className="mt-4 space-y-2.5 font-editorial">
              <li>
                <a href="#harga" className="hover:text-[#F6F1E9]">
                  Harga &amp; Add-on
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#F6F1E9]">
                  Pertanyaan Umum
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F6F1E9]">
                  Masuk ke Akun
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#F6F1E9]">
                  Dasbor Pengguna
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#D1B996] uppercase">
              Konsultasi
            </p>
            <ul className="mt-4 space-y-2.5 font-editorial">
              <li>
                <a
                  href={consultUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#F6F1E9] hover:text-[#D1B996]"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>WhatsApp Admin</span>
                </a>
              </li>
              <li className="text-[12.5px] text-[#C9C0B5]/80">
                Pembayaran resmi via Midtrans (QRIS, Virtual Account,{" "}
                <span className="whitespace-nowrap">E-Wallet)</span>
              </li>
            </ul>
          </div>
        </div>
        </ScrollDepthReveal>

        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 border-t border-[#F6F1E9]/10 pt-6 font-editorial text-[12px] text-[#C9C0B5]/75">
          <span>&copy; 2026 Adans Organizer. Seluruh hak cipta dilindungi.</span>
          <span>Draft-first &middot; Aktif 1 tahun &middot; Subdomain pribadi</span>
        </div>
      </footer>
    </>
  );
}
