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
  ScrollPerspectiveUnfurl,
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

  // Continuous scroll-linked choreography transforming the opening composition into Demo 3D
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.15]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 92]);
  const archY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const floralInsetY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const floralInsetRotate = useTransform(scrollYProgress, [0, 1], [-4, -1]);
  const textExitY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const textExitOpacity = useTransform(scrollYProgress, [0, 0.82], [1, 0.25]);
  const rightMockX = useTransform(scrollYProgress, [0, 1], [0, 34]);
  const rightMockRotate = useTransform(scrollYProgress, [0, 1], [8, 14]);
  const centerPhoneY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const centerPhoneScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const orbitRotate = useTransform(scrollYProgress, [0, 1], [0, 12]);
  const plateY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const haloOpacity = useTransform(scrollYProgress, [0, 0.9], [0.95, 0.25]);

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
      className="relative overflow-hidden bg-[#140F0C] text-[#FAF3EA]"
    >
      {/* Layer 0: Atmospheric Twilight Pendopo Film Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          initial={animateOk ? { scale: 1.08, opacity: 0.4 } : false}
          animate={{ scale: 1.02, opacity: 1 }}
          transition={{ duration: 1.25, ease: EDITORIAL_EASE }}
          style={animateOk ? { scale: bgScale, y: bgY } : undefined}
          className="h-full w-full will-change-transform"
        >
          <img
            src="/images/landing/scene-04-main.jpg"
            width={1344}
            height={756}
            alt=""
            className="h-full w-full object-cover object-[70%_40%] opacity-42"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#120D0A]/97 via-[#150F0B]/82 to-[#120D0A]/58" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#140F0C] via-transparent to-[#120D0A]/62" />
        <motion.div
          style={animateOk ? { opacity: haloOpacity } : undefined}
          className="absolute inset-0"
          aria-hidden="true"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(52% 54% at 68% 42%, rgba(226,193,122,0.24), transparent 72%)",
            }}
          />
        </motion.div>
      </div>

      {/* Main Asymmetric Editorial Opening Composition */}
      <div className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-5 pt-10 pb-8 sm:px-8 sm:pt-14 lg:min-h-[calc(100dvh-160px)] lg:grid-cols-[0.94fr_1.06fr] lg:gap-6 lg:px-12 lg:pt-12 lg:pb-12">
        {/* Layer 5: Oversized Editorial Typography + Coordinated Entrance Choreography */}
        <motion.div
          style={animateOk ? { y: textExitY, opacity: textExitOpacity } : undefined}
          className="relative z-30 min-w-0 will-change-transform"
        >
          <div className="flex items-center gap-3">
            <RuleDraw
              color="#E2C17A"
              immediate
              delay={0.14}
              className="w-10 shrink-0"
            />
            <motion.p
              initial={animateOk ? { opacity: 0, x: -8 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EDITORIAL_EASE }}
              className="font-editorial text-[10.5px] font-medium tracking-[0.26em] text-[#E7C882] uppercase sm:text-[11px]"
            >
              Undangan Pernikahan Digital 3D &middot; Indonesia
            </motion.p>
          </div>

          <h1 className="mt-5 font-serif text-[46px] leading-[0.96] font-medium tracking-[-0.025em] text-[#FAF3EA] sm:text-[66px] lg:text-[72px] xl:text-[84px]">
            <TextMaskReveal immediate delay={0.18}>
              <span>Beri tamu </span>
            </TextMaskReveal>
            <TextMaskReveal immediate delay={0.28}>
              <span>alasan untuk </span>
            </TextMaskReveal>
            <TextMaskReveal immediate delay={0.38}>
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
            transition={{ duration: 0.68, delay: 0.52, ease: EDITORIAL_EASE }}
            className="mt-6 max-w-[475px] font-editorial text-[15px] leading-[1.72] text-[#E1D7CA] sm:text-[16px]"
          >
            Pilih desain adat Jawa, Islami, Nusantara, taman tropis, hingga
            minimalis 3D — lengkap dengan nama tamu WhatsApp, RSVP, peta lokasi,
            dan amplop digital. Susun draft gratis sebelum bayar.
          </motion.p>

          <motion.div
            initial={animateOk ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.62, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
          >
            <MagneticButton>
              <a
                href="#katalog"
                className="editorial-burgundy-btn inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#E2C17A]/70 bg-[#7A283A] px-7 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] shadow-[0_18px_36px_-16px_rgba(122,40,58,0.85)] transition-colors duration-200 hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140F0C] sm:w-auto"
              >
                <span>Jelajahi Koleksi Desain</span>
                <ArrowDownRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
            </MagneticButton>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FAF3EA]/38 bg-[#1A130F]/65 px-6 py-4 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#FAF3EA] transition-colors duration-200 hover:border-[#E2C17A] hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#140F0C] sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 text-[#E7C882]" strokeWidth={1.6} aria-hidden="true" />
              <span>Hubungi via WhatsApp</span>
            </a>
          </motion.div>

          <motion.ul
            initial={animateOk ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.72, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E2C17A]/22 pt-5 font-editorial text-[12px] font-medium text-[#DED4C6]"
          >
            <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Draft gratis</span>
            </li>
            <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Aktif 1 tahun penuh</span>
            </li>
            <li className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E2C17A]" />
              <span>Aktivasi instan Midtrans</span>
            </li>
          </motion.ul>
        </motion.div>

        {/* Right: Breathable Asymmetric Composition — Couple Arch + Floral Inset + Unobstructed 3D Phone */}
        <div className="relative mx-auto flex w-full max-w-[600px] flex-col items-center lg:mx-0 lg:max-w-none">
          {/* Desktop / Tablet Layered Art-Directed Stage */}
          <div className="perspective-1200 relative hidden h-[520px] w-full sm:block lg:h-[540px]">
            {/* Layer 3: Hairline Champagne Gold Architectural Orbit & Botanical Sprig SVG */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 600 540"
              fill="none"
              style={animateOk ? { rotate: orbitRotate, transformOrigin: "38% 50%" } : undefined}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible will-change-transform"
            >
              <motion.path
                d="M 32 496 L 32 214 C 32 92 118 20 232 20 C 346 20 432 92 432 214 L 432 496"
                stroke="rgba(226,193,122,0.34)"
                strokeWidth="1"
                initial={animateOk ? { pathLength: 0, opacity: 0 } : false}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.3, delay: 0.25, ease: EDITORIAL_EASE }}
              />
              <motion.path
                d="M 392 98 C 424 78 446 46 452 20 M 422 72 C 442 76 456 68 466 56 M 408 88 C 398 70 400 54 410 42"
                stroke="rgba(226,193,122,0.52)"
                strokeWidth="1.15"
                strokeLinecap="round"
                initial={animateOk ? { pathLength: 0, opacity: 0 } : false}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, delay: 0.72, ease: EDITORIAL_EASE }}
              />
              <motion.circle
                cx="232"
                cy="20"
                r="3.5"
                fill="#E2C17A"
                initial={animateOk ? { scale: 0, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 0.9 }}
                transition={{ duration: 0.45, delay: 0.9, ease: EDITORIAL_EASE }}
              />
            </motion.svg>

            {/* Layer 1: Clipped Editorial Indonesian Couple Arch Portal — COMPLETELY UNOBSTRUCTED */}
            <motion.div
              style={animateOk ? { y: archY, scale: archScale } : undefined}
              initial={
                animateOk
                  ? {
                      clipPath:
                        "inset(16% 12% 14% 12% round 210px 210px 18px 18px)",
                      opacity: 0.35,
                    }
                  : false
              }
              animate={{
                clipPath: "inset(0% 0% 0% 0% round 210px 210px 18px 18px)",
                opacity: 1,
              }}
              transition={{ duration: 1.05, delay: 0.24, ease: EDITORIAL_EASE }}
              className="absolute top-7 right-[190px] bottom-12 left-11 overflow-hidden rounded-t-[210px] rounded-b-[18px] border border-[#E2C17A]/40 bg-[#241A15] shadow-[0_38px_80px_-34px_rgba(0,0,0,0.85)] will-change-transform lg:right-[210px]"
            >
              <motion.img
                src="/images/landing/scene-03-main.jpg"
                width={1344}
                height={756}
                alt="Pasangan pengantin Indonesia mengenakan kebaya gading dan batik sogan di depan pintu ukir kayu jati Jawa saat cahaya senja"
                initial={animateOk ? { scale: 1.12 } : false}
                animate={{ scale: 1.02 }}
                transition={{ duration: 1.35, delay: 0.24, ease: EDITORIAL_EASE }}
                className="h-full w-full object-cover object-[74%_24%] brightness-[0.9]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0C]/70 via-transparent to-[#140F0C]/20"
              />
            </motion.div>

            {/* Layer 2: Floating Floral & Songket Inset — Lower-Left Open Lane */}
            <motion.figure
              style={
                animateOk
                  ? { y: floralInsetY, rotate: floralInsetRotate }
                  : { rotate: -4 }
              }
              initial={animateOk ? { opacity: 0, x: -20, y: 24 } : false}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.9, delay: 0.54, ease: EDITORIAL_EASE }}
              className="absolute bottom-3 left-0 z-20 w-[134px] overflow-hidden rounded-xl border border-[#E2C17A]/55 bg-[#1C1511] p-1.5 shadow-[0_26px_54px_-22px_rgba(0,0,0,0.85)] will-change-transform lg:w-[144px]"
            >
              <motion.div
                animate={animateOk ? { y: [0, -5, 0] } : undefined}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <img
                  src="/images/landing/editorial-story.jpg"
                  width={864}
                  height={1152}
                  alt="Roncean melati segar, anggrek bulan, dan kain songket emas di atas kursi jati ukir"
                  className="aspect-[3/4] w-full rounded-lg object-cover object-center"
                />
              </motion.div>
              <figcaption className="px-1 pt-1.5 pb-0.5 text-center font-editorial text-[8.5px] font-medium tracking-[0.16em] text-[#E7C882] uppercase">
                Detail Nusantara
              </figcaption>
            </motion.figure>

            {/* Layer 4a: Subtle Angled Companion 3D Card (Adat Jawa Keraton) peeking behind right edge */}
            {centerFan ? (
              <motion.div
                initial={animateOk ? { opacity: 0, x: 26, y: 24, rotateY: -18 } : false}
                animate={{ opacity: 0.92, x: 0, y: 0, rotateY: -10 }}
                style={
                  animateOk
                    ? { x: rightMockX, rotate: rightMockRotate }
                    : { rotate: 8 }
                }
                transition={{ duration: 0.95, delay: 0.46, ease: EDITORIAL_EASE }}
                className="absolute top-20 right-0 z-15 origin-bottom-left will-change-transform transition-opacity duration-300 hover:z-35 hover:opacity-100"
              >
                <Link
                  href={`/preview/${encodeURIComponent(centerFan.slug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                >
                  <span className="sr-only">Preview {centerFan.name}</span>
                  <div className="scale-[0.76] lg:scale-[0.82]">
                    <RichTemplateMockup product={centerFan} size="sm" rimLight />
                  </div>
                </Link>
              </motion.div>
            ) : null}

            {/* Layer 4b: Centerpiece Interactive 3D Phone — Lower-Right Overlap Leaving Couple Faces 100% Clear */}
            {featured ? (
              <motion.div
                initial={animateOk ? { opacity: 0, y: 36, scale: 0.93 } : false}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                style={
                  animateOk
                    ? { y: centerPhoneY, scale: centerPhoneScale }
                    : undefined
                }
                transition={{ duration: 0.92, delay: 0.36, ease: EDITORIAL_EASE }}
                className="absolute right-8 bottom-2 z-25 will-change-transform lg:right-12"
              >
                <DepthTiltCard intensity={9}>
                  <Link
                    href={`/preview/${encodeURIComponent(previewSlug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block transition-transform duration-500 ease-out hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                  >
                    <span className="sr-only">Preview {featured.name}</span>
                    <div className="origin-bottom-right scale-[0.86] drop-shadow-[0_32px_48px_rgba(0,0,0,0.68)] lg:scale-[0.9]">
                      <RichTemplateMockup product={featured} size="lg" rimLight />
                    </div>
                  </Link>
                </DepthTiltCard>
              </motion.div>
            ) : null}
          </div>

          {/* Mobile Stacked Hero Composition — Clear Couple Portrait + Crisp Phone Preview */}
          <div className="relative w-full space-y-4 sm:hidden">
            <div className="relative mx-auto w-full max-w-[330px] overflow-hidden rounded-t-[165px] rounded-b-2xl border border-[#E2C17A]/38 bg-[#241A15] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.8)]">
              <img
                src="/images/landing/scene-03-main.jpg"
                width={1344}
                height={756}
                alt="Pasangan pengantin Indonesia mengenakan kebaya gading dan batik sogan di depan pintu ukir kayu jati Jawa"
                className="aspect-[4/3] w-full object-cover object-[72%_24%]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140F0C]/60 via-transparent to-transparent"
              />
            </div>

            {featured ? (
              <div className="relative z-10 -mt-12 flex justify-center">
                <Link
                  href={`/preview/${encodeURIComponent(previewSlug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C17A]"
                >
                  <span className="sr-only">Preview {featured.name}</span>
                  <div className="scale-[0.9] drop-shadow-[0_24px_38px_rgba(0,0,0,0.68)]">
                    <RichTemplateMockup product={featured} size="sm" rimLight />
                  </div>
                </Link>
              </div>
            ) : null}
          </div>

          {/* Crisp Gold-Trimmed Best-Seller Specification Plate */}
          <motion.div
            initial={animateOk ? { opacity: 0, y: 16 } : false}
            animate={{ opacity: 1, y: 0 }}
            style={animateOk ? { y: plateY } : undefined}
            transition={{ duration: 0.72, delay: 0.68, ease: EDITORIAL_EASE }}
            className="relative z-30 mt-3 flex w-full max-w-[520px] flex-col gap-3 rounded-xl border border-[#E2C17A]/45 bg-[#1D1612]/96 px-5 py-3.5 text-[#FAF3EA] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.78)] will-change-transform sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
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
          </motion.div>
        </div>
      </div>

      {/* Compact Live Subdomain Checker Bar */}
      {leftFan && centerFan && rightFan ? (
        <ScrollPerspectiveUnfurl
          fromRotateX={10}
          fromScale={0.96}
          fromY={28}
          className="relative z-10 px-5 pt-2 pb-10 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1080px] border border-[#E2C17A]/40 bg-[#231A15]/94 px-5 py-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.75)] sm:px-9 sm:py-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="font-editorial text-[10.5px] font-medium tracking-[0.24em] text-[#E7C882] uppercase">
                  Cek Alamat Pribadi Gratis
                </p>
                <p className="mt-1 text-balance font-serif text-[25px] leading-snug font-medium text-[#FAF3EA] sm:text-[28px]">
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
        </ScrollPerspectiveUnfurl>
      ) : null}

      {/* Symmetrical Javanese Pendopo Crest Transition straight into 3D Scroll Cinema */}
      <SectionCurveDivider
        variant="javanese-crown"
        topColor="transparent"
        fillColor="#111618"
        strokeColor="rgba(226,193,122,0.48)"
        className="relative z-10"
      />
    </section>
  );
}
