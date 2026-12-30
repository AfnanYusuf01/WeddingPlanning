"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Eye,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  INDONESIAN_3D_CONCEPTS,
  type ConceptId,
  type InvitationSectionKey,
} from "./indonesian-3d-data";
import {
  ConceptCrestOrnament,
  ConceptDivider,
  DoorPatternOverlay,
} from "./indonesian-3d-ornaments";
import { Invitation3DSections } from "./invitation-3d-sections";
import { buildWhatsAppConsultUrl } from "./landing-data";
import { EDITORIAL_EASE, SectionCurveDivider } from "./motion-primitives";

export interface InvitationScrollCinemaProps {
  onSelectTemplate: (slug: string) => void;
  whatsappNumber: string;
}

interface CinemaChapter {
  id: string;
  label: string;
  shortLabel: string;
  start: number;
  end: number;
  jumpAt: number;
  eyebrow: string;
  headline: string;
  copy: string;
  benefitPoint: string;
}

const GATE_OPEN_END = 0.16;

const CINEMA_CHAPTERS: readonly CinemaChapter[] = [
  {
    id: "gate",
    label: "Pembuka 3D",
    shortLabel: "Pintu 3D",
    start: 0,
    end: 0.17,
    jumpAt: 0.02,
    eyebrow: "Tahap 01 · Kesan Pertama",
    headline: "Bikin tamu langsung terpukau sejak gerbang dibuka.",
    copy: "Tamu disambut nama mereka sendiri dari link WhatsApp, lalu pintu ukir 3D terbuka halus seiring guliran layar menampilkan suasana adat pilihan kalian.",
    benefitPoint: "Nama tamu personal otomatis via ?to=",
  },
  {
    id: "couple",
    label: "Sampul & Mempelai",
    shortLabel: "Mempelai",
    start: 0.17,
    end: 0.35,
    jumpAt: 0.25,
    eyebrow: "Tahap 02 · Salam & Profil",
    headline: "Sopan & nyaman dibaca di semua layar HP keluarga besar.",
    copy: "Salam pembuka, ayat atau doa pilihan, serta nama lengkap kedua mempelai dan orang tua tersusun rapi dengan ukuran huruf yang jelas.",
    benefitPoint: "Tampilan ringan tanpa perlu install aplikasi",
  },
  {
    id: "story",
    label: "Cerita & Acara",
    shortLabel: "Acara",
    start: 0.35,
    end: 0.56,
    jumpAt: 0.45,
    eyebrow: "Tahap 03 · Kisah & Jadwal",
    headline: "Tamu tak akan salah hari, jam, atau dress code acara.",
    copy: "Kisah perjalanan cinta, hitung mundur otomatis hari H, jadwal Akad & Resepsi terpisah, plus panduan warna busana dalam satu alur.",
    benefitPoint: "Revisi jadwal kapan saja tanpa cetak ulang",
  },
  {
    id: "location",
    label: "Peta & Galeri",
    shortLabel: "Peta",
    start: 0.56,
    end: 0.74,
    jumpAt: 0.65,
    eyebrow: "Tahap 04 · Navigasi & Foto",
    headline: "Sekali klik menuju lokasi acara & galeri foto cepat dimuat.",
    copy: "Tamu luar kota tinggal menekan tombol Google Maps. Foto prewedding terkompresi rapi — atau matikan galeri jika belum sempat foto.",
    benefitPoint: "Hingga 12 foto hemat kuota & opsi tanpa foto",
  },
  {
    id: "rsvp",
    label: "RSVP & Amplop",
    shortLabel: "RSVP",
    start: 0.74,
    end: 0.9,
    jumpAt: 0.82,
    eyebrow: "Tahap 05 · Konfirmasi & Hadiah",
    headline: "Kehadiran, doa restu & amplop digital tercatat otomatis.",
    copy: "Nomor rekening tinggal disalin satu klik. Konfirmasi hadir dan ucapan tamu langsung masuk rapi ke dasbor tanpa rekap manual.",
    benefitPoint: "Moderasi ucapan spam langsung dari dasbor",
  },
  {
    id: "closing",
    label: "Penutup",
    shortLabel: "Penutup",
    start: 0.9,
    end: 1.01,
    jumpAt: 0.98,
    eyebrow: "Tahap 06 · Siap Dibagikan",
    headline: "Satu tautan untuk ratusan tamu, aktif 1 tahun penuh.",
    copy: "Kirim ke seluruh keluarga dan sahabat lewat WhatsApp dalam hitungan menit. Tersedia Jasa Terima Beres jika Anda sedang sibuk.",
    benefitPoint: "Tanpa batas kuota tamu & tanpa biaya bulanan",
  },
];

/**
 * Pure scroll-locked pinned walkthrough of the real 11-section 3D Indonesian invitation.
 * Scrolling the page first opens the 3D hinged doors, then scrolls through the entire
 * invitation inside the smartphone frame before releasing smoothly to the catalog grid.
 */
export function InvitationScrollCinema({
  onSelectTemplate,
  whatsappNumber,
}: InvitationScrollCinemaProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const desktopScrollRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const sectionNodesRef = useRef<
    Partial<Record<InvitationSectionKey, HTMLElement | null>>
  >({});

  const reduceMotionPref = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeConceptId, setActiveConceptId] =
    useState<ConceptId>("tropical-garden");
  const [progress, setProgress] = useState(0);

  const activeConcept =
    INDONESIAN_3D_CONCEPTS.find((c) => c.id === activeConceptId) ??
    INDONESIAN_3D_CONCEPTS[0]!;

  useEffect(() => {
    setMounted(true);
  }, []);

  const reduceMotion = mounted && Boolean(reduceMotionPref);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  const applyPhoneScroll = useCallback((p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    const scrollRatio =
      clamped <= GATE_OPEN_END
        ? 0
        : Math.min(1, (clamped - GATE_OPEN_END) / (1 - GATE_OPEN_END));

    for (const scroller of [desktopScrollRef.current, mobileScrollRef.current]) {
      if (!scroller) continue;
      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      scroller.scrollTop = scrollRatio * maxScroll;
    }
  }, []);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (reduceMotion) return;
    const clamped = Math.max(0, Math.min(1, latest));
    setProgress(clamped);
    applyPhoneScroll(clamped);
  });

  // Reset phone internal scroll cleanly when user swaps invitation concept
  useEffect(() => {
    applyPhoneScroll(progress);
  }, [activeConceptId, applyPhoneScroll, progress]);

  function handleJumpToChapter(chapter: CinemaChapter) {
    setProgress(chapter.jumpAt);
    applyPhoneScroll(chapter.jumpAt);
    if (reduceMotion) {
      return;
    }
    const el = trackRef.current;
    if (
      !el ||
      typeof window === "undefined" ||
      typeof window.scrollTo !== "function"
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    if (scrollable > 0) {
      window.scrollTo({
        top: trackTop + scrollable * chapter.jumpAt,
        behavior: "smooth",
      });
    }
  }

  function handleSwitchConcept(nextId: ConceptId) {
    setActiveConceptId(nextId);
  }

  function setSectionRef(key: InvitationSectionKey, node: HTMLElement | null) {
    sectionNodesRef.current[key] = node;
  }

  const gateRatio = Math.max(0, Math.min(1, progress / GATE_OPEN_END));
  const doorOpenAngle = gateRatio * 108;
  const doorTextOpacity = Math.max(0, 1 - progress / 0.055);
  const gateOpacity =
    progress < 0.07
      ? 1
      : progress < GATE_OPEN_END
        ? Math.max(0, 1 - (progress - 0.07) / (GATE_OPEN_END - 0.07))
        : 0;

  const activeChapter =
    CINEMA_CHAPTERS.find((ch) => progress >= ch.start && progress < ch.end) ??
    CINEMA_CHAPTERS[CINEMA_CHAPTERS.length - 1]!;
  const activeChapterIndex = CINEMA_CHAPTERS.findIndex(
    (ch) => ch.id === activeChapter.id
  );
  const percent = Math.round(progress * 100);

  // Subtle 3D showroom sweep tightly bound to scroll position
  const phoneRotateY = reduceMotion ? 0 : -4.5 + progress * 9;
  const phoneRotateX = reduceMotion ? 0 : 3 - Math.sin(progress * Math.PI) * 3;

  const consultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    `Halo Adans Organizer, saya baru mencoba pratinjau scroll undangan ${activeConcept.title} dan ingin konsultasi.`
  );

  // Shared 3D Hinged Gate overlay bound strictly to scroll progress (opaque until opening so cover never doubles)
  const gateOverlay =
    gateOpacity > 0.01 ? (
      <div
        aria-hidden="true"
        style={{
          opacity: gateOpacity,
          backgroundColor: activeConcept.palette.doorBg,
        }}
        className="perspective-1200 pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-between overflow-hidden"
      >
        <img
          src={activeConcept.stageImage}
          width={756}
          height={1344}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div
          style={{
            transformOrigin: "left center",
            transform: `rotateY(-${doorOpenAngle}deg)`,
            background: `linear-gradient(90deg, ${activeConcept.palette.doorBg}D4 0%, ${activeConcept.palette.doorBg}4A 58%, transparent 100%)`,
            borderColor: `${activeConcept.palette.doorBorder}66`,
          }}
          className="backface-hidden absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r"
        >
          <DoorPatternOverlay
            conceptId={activeConcept.id}
            color={activeConcept.palette.doorBorder}
          />
        </div>

        <div
          style={{
            transformOrigin: "right center",
            transform: `rotateY(${doorOpenAngle}deg)`,
            background: `linear-gradient(270deg, ${activeConcept.palette.doorBg}D4 0%, ${activeConcept.palette.doorBg}4A 58%, transparent 100%)`,
            borderColor: `${activeConcept.palette.doorBorder}66`,
          }}
          className="backface-hidden absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l"
        >
          <DoorPatternOverlay
            conceptId={activeConcept.id}
            color={activeConcept.palette.doorBorder}
          />
        </div>

        <div
          className="relative z-10 flex h-full w-full flex-col items-center justify-between px-5 pt-11 pb-6 text-center text-[#FBF7F0]"
          style={{
            opacity: doorTextOpacity,
            background: `linear-gradient(180deg, ${activeConcept.palette.doorBg}BA 0%, transparent 45%, ${activeConcept.palette.doorBg}CE 100%)`,
          }}
        >
          <div>
            <ConceptCrestOrnament
              conceptId={activeConcept.id}
              color={activeConcept.palette.accentBright}
              className="mx-auto h-7 w-9 sm:h-8 sm:w-10"
            />
            <p
              className="mt-1 font-editorial text-[7px] font-semibold tracking-[0.22em] uppercase sm:text-[7.5px]"
              style={{ color: activeConcept.palette.accentBright }}
            >
              {activeConcept.kicker}
            </p>
            <p className="mt-1 font-serif text-[25px] leading-[1.04] font-medium italic sm:text-[28px]">
              {activeConcept.groom.nick} &amp; {activeConcept.bride.nick}
            </p>
            <ConceptDivider
              color={activeConcept.palette.accentBright}
              className="my-1.5"
            />
            <p className="font-lining font-editorial text-[7.5px] tracking-[0.18em] uppercase text-[#F2E9DB] sm:text-[8px]">
              {activeConcept.dateDisplay} &middot; {activeConcept.city}
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E7C882]/80 bg-[#1A1411]/82 px-4 py-1.5 font-editorial text-[8.5px] font-semibold tracking-[0.16em] uppercase text-[#FAF4EB]">
            <ArrowDown className="h-3 w-3 text-[#E7C882]" aria-hidden="true" />
            <span>Gulir untuk Membuka 3D</span>
          </div>
        </div>
      </div>
    ) : null;

  return (
    <section
      id="video-preview"
      aria-label="Pratinjau Scroll Undangan 3D"
      className="relative scroll-mt-[70px] bg-[#111618] text-[#FAF4EB]"
    >
      {/* Scroll-pinned track: keeps phone locked in viewport while scrolling through 11 sections */}
      <div
        ref={trackRef}
        className={cn(
          "relative",
          reduceMotion ? "h-auto py-12" : "h-[260vh] lg:h-[300vh]"
        )}
      >
        <div
          className={cn(
            "w-full",
            reduceMotion
              ? "relative"
              : "sticky top-[70px] h-[calc(100dvh-70px)] overflow-hidden lg:top-[76px] lg:h-[calc(100dvh-76px)]"
          )}
        >
          {/* Ambient radial theater glow tracking scroll progress */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-transform duration-150 ease-out"
            style={{
              background: `radial-gradient(50% 54% at ${28 + progress * 14}% ${48 + Math.sin(progress * Math.PI) * 10}%, ${activeConcept.palette.glow}, transparent 75%)`,
              transform: `scale(${1 + progress * 0.14})`,
            }}
          />
          <span
            aria-hidden="true"
            className="font-lining pointer-events-none absolute right-10 bottom-14 hidden font-serif text-[220px] leading-none font-medium text-[#E7C882]/[0.045] italic select-none transition-transform duration-150 ease-out lg:block"
            style={{
              transform: `translate3d(0, ${(0.5 - progress) * 70}px, 0)`,
            }}
          >
            {String(activeChapterIndex + 1).padStart(2, "0")}
          </span>

          {/* ================= DESKTOP LAYOUT (lg+) ================= */}
          <div className="relative z-10 mx-auto hidden h-full max-w-[1320px] flex-col justify-between px-10 py-6 lg:flex xl:px-12 xl:py-8">
            {/* Compact top bar: title + 5 theme pills + live scroll percentage */}
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="inline-flex items-center gap-2 font-editorial text-[10.5px] font-medium tracking-[0.24em] text-[#E7C882] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>01 &mdash; Demo Interaktif 3D</span>
                </p>
                <h2 className="mt-1.5 font-serif text-[36px] leading-[1.04] font-medium tracking-[-0.02em] xl:text-[44px]">
                  Jelajahi isi undangan 3D cukup dengan{" "}
                  <em className="font-normal text-[#E7C882] italic">
                    menggulir layar.
                  </em>
                </h2>
              </div>

              <div
                role="group"
                aria-label="Pilih tema pratinjau scroll 3D"
                className="flex shrink-0 flex-wrap justify-end gap-1.5"
              >
                {INDONESIAN_3D_CONCEPTS.map((concept) => {
                  const selected = concept.id === activeConcept.id;
                  return (
                    <button
                      key={concept.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSwitchConcept(concept.id)}
                      className={cn(
                        "flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 font-editorial text-[11.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]",
                        selected
                          ? "border-[#E7C882] bg-[#E7C882] font-semibold text-[#111618]"
                          : "border-[#FAF4EB]/22 bg-[#1B2225]/82 text-[#DDE4E6] hover:border-[#E7C882]/75 hover:text-[#FAF4EB]"
                      )}
                    >
                      <img
                        src={concept.stageImage}
                        alt=""
                        width={18}
                        height={18}
                        loading="lazy"
                        className="h-4.5 w-4.5 rounded-full object-cover"
                      />
                      <span>{concept.tabLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Middle split: 3D Phone driven strictly by scroll + Synced Marketing Storyboard */}
            <div className="my-auto grid min-h-0 flex-1 grid-cols-[0.88fr_1.12fr] items-center gap-12 py-4">
              {/* Left: 3D Phone Hardware */}
              <div className="perspective-1400 relative flex h-full flex-col items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-16 bottom-6 h-10 rounded-full"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(0,0,0,0.62), transparent 80%)",
                  }}
                />
                <div
                  style={{
                    transformStyle: "preserve-3d",
                    transform: `rotateY(${phoneRotateY}deg) rotateX(${phoneRotateX}deg)`,
                  }}
                  className="relative z-10 h-full max-h-[550px] aspect-[9/17] rounded-[36px] border-[7px] border-[#1D2224] bg-[#1D2224] p-[2px] shadow-[0_36px_76px_-26px_rgba(0,0,0,0.86),0_0_0_1px_rgba(231,200,130,0.34)] transition-transform duration-100 ease-out"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-1/2 z-40 h-[11px] w-[54px] -translate-x-1/2 rounded-full bg-[#0A0D0E]"
                  />
                  <div
                    className="perspective-1200 relative h-full w-full overflow-hidden rounded-[28px]"
                    style={{ backgroundColor: activeConcept.palette.canvas }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 z-25 h-8"
                      style={{
                        background: `linear-gradient(180deg, ${activeConcept.palette.canvas}E6 0%, transparent 100%)`,
                      }}
                    />
                    <div
                      ref={desktopScrollRef}
                      aria-label={`Isi undangan scroll ${activeConcept.title}`}
                      className="no-scrollbar relative z-10 h-full overflow-hidden"
                    >
                      <Invitation3DSections
                        key={`scroll-d-${activeConcept.id}`}
                        concept={activeConcept}
                        onReplayOpening={() =>
                          handleJumpToChapter(CINEMA_CHAPTERS[0]!)
                        }
                        setSectionRef={setSectionRef}
                      />
                    </div>
                    {gateOverlay}
                  </div>
                </div>
              </div>

              {/* Right: Synced Marketing Copy + 6 Scroll Stops + Conversion CTAs */}
              <div className="flex flex-col gap-5">
                <motion.div
                  key={activeChapter.id}
                  initial={reduceMotion ? false : { opacity: 0.72, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="rounded-2xl border border-[#E7C882]/34 bg-[#182023] p-7 shadow-[0_24px_52px_-28px_rgba(0,0,0,0.65)]"
                >
                  <p className="font-lining font-editorial text-[11px] font-semibold tracking-[0.2em] text-[#E7C882] uppercase">
                    Bab {activeChapterIndex + 1} / {CINEMA_CHAPTERS.length}{" "}
                    &mdash; {activeChapter.eyebrow}
                  </p>
                  <h3 className="mt-2.5 font-serif text-[34px] leading-[1.08] font-medium text-[#FAF4EB]">
                    {activeChapter.headline}
                  </h3>
                  <p className="mt-3 font-editorial text-[14px] leading-[1.7] text-[#D3DCE0]">
                    {activeChapter.copy}
                  </p>
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#7AE0A8]/40 bg-[#153129] px-3.5 py-1.5 font-editorial text-[12px] font-medium text-[#D8F6E5]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#7AE0A8]"
                    />
                    <span>{activeChapter.benefitPoint}</span>
                  </p>
                </motion.div>

                <div
                  role="group"
                  aria-label="Lompat ke bagian pratinjau scroll"
                  className="grid grid-cols-3 gap-2.5"
                >
                  {CINEMA_CHAPTERS.map((chapter, idx) => {
                    const isActive = chapter.id === activeChapter.id;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleJumpToChapter(chapter)}
                        className={cn(
                          "cursor-pointer rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]",
                          isActive
                            ? "border-[#E7C882] bg-[#E7C882]/16 text-[#FAF4EB]"
                            : "border-[#FAF4EB]/14 bg-[#151B1E] text-[#C9D3D7] hover:border-[#E7C882]/55 hover:text-[#FAF4EB]"
                        )}
                      >
                        <span className="font-lining block font-editorial text-[10px] font-medium tabular-nums text-[#E7C882]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="mt-0.5 block truncate font-editorial text-[12px] font-semibold">
                          {chapter.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[#FAF4EB]/14 pt-4">
                  <a
                    href="#harga"
                    onClick={() => onSelectTemplate(activeConcept.targetSlug)}
                    className="editorial-burgundy-btn inline-flex items-center justify-center gap-2 rounded-full border border-[#E7C882]/70 bg-[#7A283A] px-6 py-3 font-editorial text-[13px] font-semibold text-[#FAF4EB] transition-colors hover:bg-[#611E2D]"
                  >
                    <span>Pesan Tema Ini</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <Link
                    href={`/preview/${encodeURIComponent(activeConcept.targetSlug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#FAF4EB]/32 bg-[#1B2326] px-5 py-3 font-editorial text-[13px] font-medium text-[#FAF4EB] transition-colors hover:border-[#E7C882] hover:text-[#E7C882]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Coba Demo Penuh</span>
                  </Link>

                  <a
                    href={consultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2 py-2 font-editorial text-[12.5px] font-medium text-[#E7C882] underline underline-offset-4 hover:text-[#FAF4EB]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tanya Admin via WA</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Scroll Progress Filament */}
            <div className="flex items-center gap-5">
              <span className="font-lining shrink-0 font-editorial text-[11px] font-semibold tracking-[0.16em] text-[#E7C882] uppercase tabular-nums">
                {percent}% &middot; {activeChapter.label}
              </span>
              <div className="h-[2px] flex-1 overflow-hidden bg-[#FAF4EB]/16">
                <div
                  className="h-full bg-[#E7C882] transition-[width] duration-75"
                  style={{ width: `${Math.max(3, percent)}%` }}
                />
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-editorial text-[11px] font-medium tracking-[0.1em] text-[#C4CFD3] uppercase">
                <ArrowDown className="h-3 w-3 text-[#E7C882]" aria-hidden="true" />
                <span>
                  {percent >= 96
                    ? "Lanjut ke katalog"
                    : "Terus scroll sampai penutup"}
                </span>
              </span>
            </div>
          </div>

          {/* ================= MOBILE LAYOUT (< lg) — FIRST-CLASS FIT ================= */}
          <div className="relative z-10 flex h-full flex-col justify-between gap-2.5 px-4 py-3.5 sm:px-6 sm:py-5 lg:hidden">
            {/* Header + swipeable theme pills */}
            <div className="shrink-0">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 font-editorial text-[9.5px] font-semibold tracking-[0.2em] text-[#E7C882] uppercase">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>01 &mdash; Demo 3D</span>
                </p>
                <span className="font-lining font-editorial text-[10px] font-semibold text-[#E7C882] tabular-nums">
                  {activeChapterIndex + 1}/{CINEMA_CHAPTERS.length} &middot;{" "}
                  {percent}%
                </span>
              </div>

              <div className="relative mt-2">
                <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pr-10 pb-0.5 sm:-mx-6 sm:px-6 sm:pr-10">
                  {INDONESIAN_3D_CONCEPTS.map((concept) => {
                    const selected = concept.id === activeConcept.id;
                    return (
                      <button
                        key={`m-${concept.id}`}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleSwitchConcept(concept.id)}
                        className={cn(
                          "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-editorial text-[11px] font-medium whitespace-nowrap transition-colors",
                          selected
                            ? "border-[#E7C882] bg-[#E7C882] font-semibold text-[#111618]"
                            : "border-[#FAF4EB]/22 bg-[#1B2225]/82 text-[#DDE4E6]"
                        )}
                      >
                        <img
                          src={concept.stageImage}
                          alt=""
                          width={16}
                          height={16}
                          loading="lazy"
                          className="h-4 w-4 rounded-full object-cover"
                        />
                        <span>{concept.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -right-4 w-10 bg-gradient-to-l from-[#111618] via-[#111618]/80 to-transparent sm:-right-6"
                />
              </div>
            </div>

            {/* Centered fluid 3D phone viewport driven by page scroll */}
            <div className="flex min-h-0 flex-1 items-center justify-center py-0.5">
              <div className="relative h-full max-h-[452px] aspect-[9/17] rounded-[30px] border-[5px] border-[#1D2224] bg-[#1D2224] p-[1px] shadow-[0_24px_52px_-20px_rgba(0,0,0,0.82),0_0_0_1px_rgba(231,200,130,0.34)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-1/2 z-40 h-[9px] w-[44px] -translate-x-1/2 rounded-full bg-[#0A0D0E]"
                />
                <div
                  className="perspective-1200 relative h-full w-full overflow-hidden rounded-[24px]"
                  style={{ backgroundColor: activeConcept.palette.canvas }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-25 h-7"
                    style={{
                      background: `linear-gradient(180deg, ${activeConcept.palette.canvas}E6 0%, transparent 100%)`,
                    }}
                  />
                  <div
                    ref={mobileScrollRef}
                    aria-label={`Isi undangan mobile ${activeConcept.title}`}
                    className="no-scrollbar relative z-10 h-full overflow-hidden"
                  >
                    <Invitation3DSections
                      key={`scroll-m-${activeConcept.id}`}
                      concept={activeConcept}
                      onReplayOpening={() =>
                        handleJumpToChapter(CINEMA_CHAPTERS[0]!)
                      }
                      setSectionRef={() => {}}
                    />
                  </div>
                  {gateOverlay}
                </div>
              </div>
            </div>

            {/* Compact mobile caption + progress filament + thumb-sized CTAs */}
            <div className="shrink-0 rounded-2xl border border-[#E7C882]/28 bg-[#182023]/95 p-3">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#FAF4EB]/16">
                <div
                  className="h-full bg-[#E7C882] transition-[width] duration-75"
                  style={{ width: `${Math.max(4, percent)}%` }}
                />
              </div>

              <div className="mt-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-editorial text-[9.5px] font-semibold tracking-[0.14em] text-[#E7C882] uppercase">
                    {activeChapter.label}
                  </p>
                  <p className="mt-0.5 line-clamp-2 font-serif text-[17px] leading-[1.18] font-medium text-[#FAF4EB]">
                    {activeChapter.headline}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <a
                  href="#harga"
                  onClick={() => onSelectTemplate(activeConcept.targetSlug)}
                  className="editorial-burgundy-btn inline-flex items-center justify-center gap-1 rounded-full border border-[#E7C882]/65 bg-[#7A283A] px-3 py-2 font-editorial text-[11.5px] font-semibold text-[#FAF4EB]"
                >
                  <span>Pesan Tema</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href={`/preview/${encodeURIComponent(activeConcept.targetSlug)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-[#FAF4EB]/28 bg-[#1B2326] px-3 py-2 font-editorial text-[11.5px] font-medium text-[#FAF4EB]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Demo Penuh</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SectionCurveDivider
        variant="arch"
        topColor="#111618"
        fillColor="#FAF5EC"
        strokeColor="rgba(231,200,130,0.45)"
      />
    </section>
  );
}
