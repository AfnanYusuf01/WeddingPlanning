"use client";

import type { Product, SubdomainInvalidReason } from "@adans/shared";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Globe, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn, formatIdr } from "@/lib/utils";
import { buildWhatsAppConsultUrl, getSubdomainStatusLabel } from "./landing-data";
import {
  DepthTiltCard,
  EDITORIAL_EASE,
  MagneticButton,
  RuleDraw,
  ScrollScenePlane,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";
import { RichTemplateMockup } from "./rich-template-mockup";

export interface EditorialHeroProps {
  templates: Product[];
  whatsappNumber: string;
}

type CheckerStatus = SubdomainInvalidReason | "available" | "checking" | "error";

export function EditorialHero({
  templates,
  whatsappNumber,
}: EditorialHeroProps) {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [subdomainInput, setSubdomainInput] = useState("raka-nadia");
  const [normalizedDomain, setNormalizedDomain] = useState("raka-nadia");
  const [checkerStatus, setCheckerStatus] = useState<CheckerStatus>("available");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const subInputId = useId();

  useEffect(() => {
    setMounted(true);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.14]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 72]);
  const textExitY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const textExitOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.32]);
  const leftPartX = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const rightPartX = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const centerLiftY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const centerLiftScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  function handleSubdomainChange(value: string) {
    setSubdomainInput(value);

    if (debounceRef.current) clearTimeout(debounceRef.current);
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
        if ((error as { name?: string })?.name === "AbortError") return;
        setCheckerStatus("error");
      }
    }, 250);
  }

  const featured = templates[0] ?? null;
  const previewSlug = featured?.slug ?? "modern-minimal";

  const pickBySlug = (slug: string, fallbackIndex: number) =>
    templates.find((item) => item.slug === slug) ??
    templates[fallbackIndex % Math.max(1, templates.length)] ??
    featured;

  const leftFan = pickBySlug("classic-paper", 1);
  const centerFan = pickBySlug("traditional-java", 2);
  const rightFan = pickBySlug("floral-garden", 3);

  const statusBadge = getSubdomainStatusLabel(checkerStatus);
  const whatsappUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya ingin berkonsultasi mengenai pembuatan undangan pernikahan digital."
  );

  const animateOk = mounted && !reduceMotion;

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative overflow-hidden bg-[#16110E] text-[#FAF3EA]"
    >
      {/* Full-Bleed Cinematic Twilight Pendopo Opening Film Backdrop — strictly clipped */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={animateOk ? { scale: bgScale, y: bgY } : undefined}
          className="h-full w-full will-change-transform"
        >
          <img
            src="/images/landing/scene-04-main.jpg"
            width={1344}
            height={756}
            alt=""
            className="h-full w-full object-cover object-[72%_42%] opacity-60"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#140E0B]/95 via-[#18110D]/78 to-[#140E0B]/52" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#16110E] via-[#16110E]/15 to-[#140E0B]/60" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 56% at 72% 40%, rgba(226,193,122,0.22), transparent 72%)",
          }}
        />
      </div>

      {/* Main Opening Cinema Spread */}
      <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-5 pt-12 pb-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10 lg:px-12 lg:pt-20 lg:pb-16">
        {/* Left: Sequenced Editorial Typography Mask + Scroll-Linked Curtain Exit */}
        <motion.div
          style={animateOk ? { y: textExitY, opacity: textExitOpacity } : undefined}
          className="min-w-0 will-change-transform"
        >
          <div className="flex items-center gap-3">
            <RuleDraw color="#E2C17A" immediate className="w-10 shrink-0" />
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
              Undangan Pernikahan Digital 3D &middot; Indonesia
            </p>
          </div>

          <h1 className="mt-6 font-serif text-[46px] leading-[0.98] font-medium tracking-[-0.025em] text-[#FAF3EA] sm:text-[66px] lg:text-[74px] xl:text-[82px]">
            <TextMaskReveal immediate delay={0.08}>
              <span>Beri tamu alasan untuk</span>
            </TextMaskReveal>
            <TextMaskReveal immediate delay={0.18}>
              <span>
                <em className="font-normal whitespace-nowrap text-[#E7C882] italic">
                  terpukau
                </em>{" "}
                sejak dibuka.
              </span>
            </TextMaskReveal>
          </h1>

          <motion.p
            initial={animateOk ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.3, ease: EDITORIAL_EASE }}
            className="mt-6 max-w-[500px] font-editorial text-[15.5px] leading-[1.72] text-[#E1D7CA] sm:text-[16.5px]"
          >
            Ciptakan kesan pertama terbaik di hari pernikahan Anda. Pilih desain
            adat Jawa, Islami, Nusantara, taman tropis, hingga minimalis 3D —
            lengkap dengan nama tamu WhatsApp, RSVP, peta lokasi, dan amplop
            digital. Buat draft gratis sebelum bayar.
          </motion.p>

          <motion.div
            initial={animateOk ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.42, ease: EDITORIAL_EASE }}
            className="mt-9 flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <MagneticButton>
              <a
                href="#katalog"
                className="editorial-burgundy-btn inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#E2C17A]/70 bg-[#7A283A] px-7 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] shadow-[0_18px_36px_-16px_rgba(122,40,58,0.8)] transition-colors duration-200 hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E] sm:w-auto"
              >
                <span>Jelajahi Koleksi Desain</span>
                <ArrowDownRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </MagneticButton>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FAF3EA]/38 bg-[#1A130F]/55 px-6 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] transition-colors duration-200 hover:border-[#E2C17A] hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16110E] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#E7C882]" strokeWidth={1.6} aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
            </a>
          </motion.div>

          <ul className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#E2C17A]/22 pt-5 font-editorial text-[12.5px] font-medium text-[#DED4C6]">
            <li className="inline-flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Draft gratis sebelum bayar</span>
            </li>
            <li className="inline-flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Masa aktif 1 tahun penuh</span>
            </li>
            <li className="inline-flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Aktivasi instan via Midtrans</span>
            </li>
          </ul>
        </motion.div>

        {/* Right: Composed Luxury Dual Phone Showcase + Scroll Curtain Parting */}
        <div className="relative mx-auto flex w-full max-w-[540px] flex-col items-center lg:mx-0 lg:max-w-none">
          <div className="relative flex w-full items-center justify-center rounded-t-[260px] border-x border-t border-[#E2C17A]/26 bg-gradient-to-b from-[#261D17]/65 via-[#1A130F]/35 to-transparent px-4 pt-10 pb-8 sm:px-8">
            {/* Subtle companion theme preview positioned cleanly beside centerpiece */}
            {centerFan ? (
              <motion.div
                initial={animateOk ? { opacity: 0, x: -20 } : false}
                animate={{ opacity: 0.92, x: 0 }}
                style={animateOk ? { x: leftPartX } : undefined}
                transition={{ duration: 0.85, delay: 0.34, ease: EDITORIAL_EASE }}
                className="hidden shrink-0 -mr-5 mt-12 transition-transform duration-300 will-change-transform hover:z-30 hover:-translate-y-2 md:block"
              >
                <Link
                  href={`/preview/${encodeURIComponent(centerFan.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                >
                  <span className="sr-only">Preview {centerFan.name}</span>
                  <RichTemplateMockup product={centerFan} size="sm" rimLight />
                </Link>
              </motion.div>
            ) : null}

            {/* Centerpiece interactive 3D phone */}
            {featured ? (
              <motion.div
                initial={animateOk ? { opacity: 0, y: 28, scale: 0.96 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                style={animateOk ? { y: centerLiftY, scale: centerLiftScale } : undefined}
                transition={{ duration: 0.88, delay: 0.14, ease: EDITORIAL_EASE }}
                className="relative z-20 shrink-0 will-change-transform"
              >
                <DepthTiltCard intensity={9}>
                  <Link
                    href={`/preview/${encodeURIComponent(previewSlug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block transition-transform duration-500 ease-out hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                  >
                    <span className="sr-only">Preview {featured.name}</span>
                    <RichTemplateMockup product={featured} size="lg" rimLight />
                  </Link>
                </DepthTiltCard>
              </motion.div>
            ) : null}

            {/* Right companion floral garden preview */}
            {rightFan ? (
              <motion.div
                initial={animateOk ? { opacity: 0, x: 20 } : false}
                animate={{ opacity: 0.92, x: 0 }}
                style={animateOk ? { x: rightPartX } : undefined}
                transition={{ duration: 0.85, delay: 0.42, ease: EDITORIAL_EASE }}
                className="hidden shrink-0 -ml-5 mt-12 transition-transform duration-300 will-change-transform hover:z-30 hover:-translate-y-2 xl:block"
              >
                <Link
                  href={`/preview/${encodeURIComponent(rightFan.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                >
                  <span className="sr-only">Preview {rightFan.name}</span>
                  <RichTemplateMockup product={rightFan} size="sm" rimLight />
                </Link>
              </motion.div>
            ) : null}
          </div>

          {/* Crisp Gold-Trimmed Best-Seller Specification Plate */}
          <div className="relative z-30 -mt-2 flex w-full max-w-[520px] flex-col gap-3 rounded-xl border border-[#E2C17A]/45 bg-[#1D1612]/96 px-5 py-3.5 text-[#FAF3EA] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.78)] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              <img
                src="/images/invitations-3d/modern-minimal.jpg"
                alt=""
                width={44}
                height={58}
                className="h-12 w-9 shrink-0 rounded-md border border-[#E2C17A]/35 object-cover"
              />
              <div className="min-w-0">
                <p className="font-editorial text-[9.5px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
                  Paling Populer
                </p>
                <p className="truncate font-serif text-[21px] leading-tight font-medium">
                  {featured?.name ?? "Modern Minimal"}
                </p>
              </div>
            </div>
            <div className="font-lining flex shrink-0 items-center justify-between gap-4 border-t border-[#E2C17A]/22 pt-2.5 font-editorial text-[12px] text-[#DED4C6] tabular-nums sm:justify-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <span className="whitespace-nowrap font-medium text-[#FAF3EA]">
                {formatIdr(featured?.price ?? 99000)}
                <span className="font-normal text-[#C8BEB0]"> / thn</span>
              </span>
              <Link
                href={`/preview/${encodeURIComponent(previewSlug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-[#E7C882] underline decoration-[#E2C17A]/70 underline-offset-4 transition-colors hover:text-[#FAF3EA]"
              >
                <span>Coba Live Preview</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Subdomain Bar on Dark Wood → Curved into Emerald Exhibition */}
      {leftFan && centerFan && rightFan ? (
        <ScrollScenePlane
          yRange={[22, -6]}
          scaleRange={[0.985, 1]}
          className="relative z-10 px-5 pt-4 pb-10 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1080px] border border-[#E2C17A]/42 bg-[#231A15]/94 px-5 py-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.75)] sm:px-9 sm:py-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="font-editorial text-[10.5px] font-medium tracking-[0.24em] text-[#E7C882] uppercase">
                  Cek Alamat Pribadi Gratis
                </p>
                <p className="mt-1 text-balance font-serif text-[25px] leading-snug font-medium text-[#FAF3EA] sm:text-[29px]">
                  Pesan tautan pernikahan kalian sekarang
                </p>
                <p className="mt-1 font-editorial text-[13px] text-[#D8CEC0]">
                  {normalizedDomain && checkerStatus === "available" ? (
                    <>
                      Alamat{" "}
                      <strong className="font-medium text-[#FAF3EA]">
                        {normalizedDomain}.adansorganizer.id
                      </strong>{" "}
                      tersedia untuk diklaim saat aktivasi.
                    </>
                  ) : (
                    "Ketik nama pasangan untuk mengecek ketersediaan secara langsung."
                  )}
                </p>
              </div>

              <div className="flex w-full max-w-[500px] flex-col gap-3 sm:flex-row sm:items-center">
                <label
                  htmlFor={subInputId}
                  className="flex min-w-0 flex-1 items-center gap-2.5 border border-[#FAF3EA]/24 bg-[#17120F] px-3.5 py-3 text-sm text-[#DED4C6] focus-within:border-[#E2C17A]"
                >
                  <Globe
                    className="h-4 w-4 shrink-0 text-[#E7C882]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <input
                    id={subInputId}
                    type="text"
                    value={subdomainInput}
                    onChange={(event) => handleSubdomainChange(event.target.value)}
                    aria-label="Cek ketersediaan subdomain"
                    placeholder="nama-pasangan"
                    className="min-w-0 flex-1 bg-transparent text-left font-editorial text-[14px] font-medium text-[#FAF3EA] placeholder:text-[#A3988C] focus-visible:outline-none"
                  />
                  <span className="shrink-0 font-editorial text-[11.5px] text-[#E7C882] sm:text-[12px]">
                    .adansorganizer.id
                  </span>
                </label>

                <span
                  role="status"
                  aria-live="polite"
                  className={cn(
                    "inline-flex shrink-0 items-center justify-center rounded-full px-4 py-2.5 font-editorial text-[11.5px] font-medium tracking-[0.08em] uppercase",
                    statusBadge.tone === "sage" &&
                      "border border-[#7AC7A2]/60 bg-[#1B4A38] text-[#ECF8F2]",
                    statusBadge.tone === "destructive" &&
                      "border border-[#E697A6]/50 bg-[#7A283A] text-[#FAF3EA]",
                    statusBadge.tone === "neutral" &&
                      "border border-[#FAF3EA]/22 bg-[#1B1512] text-[#D8CEC0]"
                  )}
                >
                  {statusBadge.label}
                </span>
              </div>
            </div>
          </div>
        </ScrollScenePlane>
      ) : null}

      {/* Symmetrical Javanese Pendopo Crest Transition straight into Deep Emerald */}
      <SectionCurveDivider
        variant="javanese-crown"
        topColor="transparent"
        fillColor="#143328"
        strokeColor="rgba(226,193,122,0.52)"
        className="relative z-10"
      />
    </section>
  );
}
