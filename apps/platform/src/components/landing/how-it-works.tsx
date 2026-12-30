"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Calendar,
  Check,
  Copy,
  Link2,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DEFAULT_WHATSAPP_NUMBER, buildWhatsAppConsultUrl } from "./landing-data";
import {
  EDITORIAL_EASE,
  ScrollDepthReveal,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";

export interface HowItWorksProps {
  whatsappNumber?: string;
}

interface JourneyTemplateOption {
  id: "jawa" | "tropis" | "klasik";
  label: string;
  title: string;
  couple: string;
  initials: string;
  date: string;
  venue: string;
  subdomain: string;
  coverSrc: string;
  couplePhoto: string;
  couplePhotoPos: string;
  accent: string;
  canvas: string;
}

const JOURNEY_DESIGNS: readonly JourneyTemplateOption[] = [
  {
    id: "jawa",
    label: "Adat Jawa",
    title: "Adat Jawa Keraton",
    couple: "Bagas & Sekar",
    initials: "B & S",
    date: "Sabtu, 24 Jan 2027",
    venue: "Pendopo Agung Yogyakarta",
    subdomain: "bagas-sekar",
    coverSrc: "/images/invitations-3d/javanese-royal.jpg",
    couplePhoto: "/images/landing/scene-03-main.jpg",
    couplePhotoPos: "object-[72%_25%]",
    accent: "#6B4226",
    canvas: "#EFE5D8",
  },
  {
    id: "tropis",
    label: "Taman Tropis",
    title: "Taman Tropis Ubud",
    couple: "Ilham & Aulia",
    initials: "I & A",
    date: "Minggu, 14 Feb 2027",
    venue: "Taman Sari Villa, Bali",
    subdomain: "ilham-aulia",
    coverSrc: "/images/invitations-3d/tropical-garden.jpg",
    couplePhoto: "/images/landing/scene-02-main.jpg",
    couplePhotoPos: "object-[72%_45%]",
    accent: "#1E4B39",
    canvas: "#E1ECE5",
  },
  {
    id: "klasik",
    label: "Klasik Putih",
    title: "Gebyok Putih Melati",
    couple: "Raka & Nadia",
    initials: "R & N",
    date: "Sabtu, 20 Feb 2027",
    venue: "Balai Kartini, Jakarta",
    subdomain: "raka-nadia",
    coverSrc: "/images/invitations-3d/classic-paper.jpg",
    couplePhoto: "/images/landing/scene-01-main.jpg",
    couplePhotoPos: "object-[72%_30%]",
    accent: "#7A283A",
    canvas: "#F6EFE6",
  },
];

interface JourneyStage {
  num: string;
  key: "design" | "personalize" | "preview" | "share";
  title: string;
  shortTitle: string;
  description: string;
  jumpAt: number;
}

const JOURNEY_STAGES: readonly JourneyStage[] = [
  {
    num: "01",
    key: "design",
    title: "Pilih desain yang paling terasa personal",
    shortTitle: "Pilih Desain",
    description:
      "Jelajahi kurasi tema adat Jawa, taman tropis, hingga klasik modern. Sentuh pilihan tema untuk langsung melihat alur personalisasinya.",
    jumpAt: 0.08,
  },
  {
    num: "02",
    key: "personalize",
    title: "Lengkapi nama, foto, dan detail acara",
    shortTitle: "Personalisasi",
    description:
      "Susun draft gratis tanpa bayar di muka. Nama pasangan, foto prewedding, tanggal, lokasi peta, dan sapaan tamu tersusun rapi seketika.",
    jumpAt: 0.42,
  },
  {
    num: "03",
    key: "preview",
    title: "Uji tampilan asli di layar ponsel",
    shortTitle: "Pratinjau",
    description:
      "Buka animasi pintu 3D, periksa kenyamanan baca, lalu aktifkan subdomain pribadi lewat Midtrans (QRIS, Virtual Account, E-Wallet).",
    jumpAt: 0.68,
  },
  {
    num: "04",
    key: "share",
    title: "Bagikan tautan khusus ke setiap tamu",
    shortTitle: "Bagikan",
    description:
      "Setiap nama tamu mendapat tautan personal otomatis siap kirim beserta format pesan rapi — pantau kunjungan dan RSVP langsung dari dasbor.",
    jumpAt: 1,
  },
];

const GUEST_SLIPS = [
  { name: "Keluarga Bpk. Hendra", slug: "keluarga-bpk-hendra", status: "Siap dikirim" },
  { name: "Siti Rahmawati & Partner", slug: "siti-rahmawati", status: "Tautan personal" },
  { name: "Rekan Divisi Desain", slug: "rekan-divisi-desain", status: "RSVP aktif" },
] as const;

/** Stage 01 Visual — 3D Fanned Indonesian Invitation Deck */
function StageDesignDeck({
  selectedId,
  onSelect,
  compact = false,
}: {
  selectedId: JourneyTemplateOption["id"];
  onSelect: (id: JourneyTemplateOption["id"]) => void;
  compact?: boolean;
}) {
  const selectedIndex = Math.max(
    0,
    JOURNEY_DESIGNS.findIndex((d) => d.id === selectedId)
  );

  return (
    <div
      className={cn(
        "perspective-1200 relative flex w-full items-center justify-center",
        compact ? "h-[208px]" : "h-[332px]"
      )}
    >
      {JOURNEY_DESIGNS.map((design, idx) => {
        const isSelected = design.id === selectedId;
        // Assign symmetric left/right fan slots relative to whichever card is selected
        const rel = (idx - selectedIndex + JOURNEY_DESIGNS.length) % JOURNEY_DESIGNS.length;
        const slot = rel === 0 ? 0 : rel === 1 ? 1 : -1;
        const offsetX = slot * (compact ? 74 : 138);
        const angleZ = slot * (compact ? 9 : 11);

        return (
          <motion.button
            key={design.id}
            type="button"
            onClick={() => onSelect(design.id)}
            aria-label={`Pilih pratinjau ${design.title}`}
            aria-pressed={isSelected}
            animate={{
              x: offsetX,
              y: isSelected ? (compact ? -6 : -10) : compact ? 10 : 18,
              rotateZ: angleZ,
              rotateY: slot * -10,
              scale: isSelected ? 1.05 : 0.86,
              opacity: isSelected ? 1 : 0.78,
            }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            style={{ zIndex: isSelected ? 20 : rel === 1 ? 11 : 10 }}
            className={cn(
              "group absolute cursor-pointer overflow-hidden rounded-2xl border bg-[#1C1410] p-1.5 text-left shadow-[0_26px_54px_-22px_rgba(32,18,12,0.52)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]",
              isSelected ? "border-[#C99B58]" : "border-[#8E3C2B]/25",
              compact ? "w-[116px]" : "w-[180px]"
            )}
          >
            <div className="relative aspect-[3/4.1] overflow-hidden rounded-xl">
              <img
                src={design.coverSrc}
                alt={design.title}
                width={360}
                height={480}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160F0B]/88 via-transparent to-transparent"
              />
              <div className="absolute inset-x-2 bottom-2 text-center text-[#FAF3EA]">
                <p className="font-editorial text-[8px] tracking-[0.18em] text-[#E7C882] uppercase">
                  {design.label}
                </p>
                <p
                  className={cn(
                    "font-serif leading-tight italic",
                    compact ? "text-[12px]" : "text-[16px]"
                  )}
                >
                  {design.couple}
                </p>
              </div>
              {isSelected ? (
                <span className="absolute top-2 right-2 grid h-5 w-5 place-items-center rounded-full bg-[#E7C882] text-[#1C1410] shadow-sm">
                  <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                </span>
              ) : null}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Stage 02 Visual — Progressive Template-to-Personalized Arch Composition */
function StagePersonalizeCanvas({
  design,
  compact = false,
}: {
  design: JourneyTemplateOption;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative mx-auto flex w-full items-center justify-center",
        compact ? "max-w-[290px]" : "mt-5 max-w-[356px]"
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-[20px] border border-[#8E3C2B]/28 bg-[#FFFDF9] shadow-[0_26px_52px_-26px_rgba(42,29,22,0.34)]",
          compact ? "p-4" : "p-5"
        )}
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-[#2A1D16]/10 pb-2">
          <span className="font-editorial text-[9px] font-semibold tracking-[0.2em] text-[#8E3C2B] uppercase">
            {design.title}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F4E4CE] px-2 py-0.5 font-editorial text-[9px] font-medium text-[#5C3A24]">
            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Draft Gratis</span>
          </span>
        </div>

        {/* Theme-Matched Arched Wedding Photograph Reveal */}
        <div
          className={cn(
            "relative mx-auto overflow-hidden rounded-t-[130px] rounded-b-lg border border-[#C99B58]/40 bg-[#EDE3D5]",
            compact ? "h-[124px] w-[176px]" : "h-[136px] w-[198px]"
          )}
        >
          <motion.img
            key={design.couplePhoto}
            src={design.couplePhoto}
            width={1344}
            height={756}
            alt={`Foto pasangan pengantin tema ${design.title}`}
            loading="lazy"
            initial={{
              clipPath: "inset(28% 22% 28% 22% round 130px 130px 8px 8px)",
              scale: 1.12,
              opacity: 0.4,
            }}
            animate={{
              clipPath: "inset(0% 0% 0% 0% round 130px 130px 8px 8px)",
              scale: 1,
              opacity: 1,
            }}
            transition={{ duration: 0.72, delay: 0.08, ease: EDITORIAL_EASE }}
            className={cn("h-full w-full object-cover", design.couplePhotoPos)}
          />
        </div>

        {/* Staggered Full-Opacity Couple Name + Event Info + Guest Salutation */}
        <div className="mt-3 text-center">
          <p className="font-editorial text-[8.5px] tracking-[0.22em] text-[#7C6858] uppercase">
            Undangan Pernikahan
          </p>

          <div className="mt-0.5 overflow-hidden">
            <motion.p
              initial={{ y: 16, opacity: 0.3 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.48, delay: 0.18, ease: EDITORIAL_EASE }}
              className={cn(
                "font-serif font-medium italic",
                compact ? "text-[23px]" : "text-[28px] leading-tight"
              )}
              style={{ color: design.accent }}
            >
              {design.couple}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.32, ease: EDITORIAL_EASE }}
            className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-[#2A1D16]/10 pt-2 font-editorial text-[10.5px] text-[#4B392E]"
          >
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#8E3C2B]" aria-hidden="true" />
              <span>{design.date}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#8E3C2B]" aria-hidden="true" />
              <span>{design.venue}</span>
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.46, ease: EDITORIAL_EASE }}
            className="mt-2.5 rounded-lg border border-[#C99B58]/40 bg-[#FAF2E6] px-3 py-1.5"
          >
            <p className="font-editorial text-[8px] tracking-[0.18em] text-[#7A624B] uppercase">
              Kepada Yth.
            </p>
            <p className="font-serif text-[13.5px] font-medium text-[#2A1D16]">
              Keluarga Bpk. Hendra
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Stage 03 Visual — 3D Smartphone Assembly with Hinged Gate Opening */
function StagePhonePreview({
  design,
  compact = false,
}: {
  design: JourneyTemplateOption;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "perspective-1200 relative mx-auto flex items-center justify-center",
        compact ? "" : "mt-5"
      )}
    >
      <motion.div
        initial={compact ? false : { rotateY: -12, rotateX: 5 }}
        animate={{ rotateY: 0, rotateX: 0 }}
        transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
        className={cn(
          "relative rounded-[32px] border-[6px] border-[#1D1815] bg-[#1D1815] p-[2px] shadow-[0_34px_64px_-24px_rgba(24,14,9,0.72),0_0_0_1px_rgba(226,193,122,0.42)]",
          compact ? "h-[310px] w-[158px]" : "h-[358px] w-[184px]"
        )}
      >
        {/* Notch / Dynamic Island */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 z-40 h-[10px] w-[46px] -translate-x-1/2 rounded-full bg-[#0A0807]"
        />

        <div
          className="perspective-1000 relative h-full w-full overflow-hidden rounded-[26px]"
          style={{ backgroundColor: design.canvas }}
        >
          {/* Assembled Live Invitation Inside */}
          <div className="flex h-full flex-col justify-between p-3.5 text-center">
            <div>
              <div className="relative mx-auto mt-3 h-[116px] w-full overflow-hidden rounded-t-[80px] rounded-b-lg border border-[#C99B58]/45 sm:h-[144px]">
                <img
                  src={design.coverSrc}
                  alt={design.title}
                  width={360}
                  height={480}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160F0B]/55 via-transparent to-transparent"
                />
              </div>

              <p className="mt-3 font-editorial text-[7.5px] tracking-[0.2em] text-[#7A624B] uppercase">
                The Wedding Of
              </p>
              <p
                className={cn(
                  "font-serif leading-tight font-medium italic",
                  compact ? "text-[18px]" : "text-[23px]"
                )}
                style={{ color: design.accent }}
              >
                {design.couple}
              </p>
              <p className="mt-1 font-editorial text-[9.5px] text-[#5C493D]">
                {design.date}
              </p>
              {!compact ? (
                <p className="mt-0.5 font-editorial text-[9px] text-[#7A624B]">
                  {design.venue}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 border-t border-[#2A1D16]/12 pt-2.5">
              <div className="rounded-md bg-[#FFFFFF]/80 px-2 py-1.5 font-editorial text-[8.5px] text-[#4A382C]">
                Akad &amp; Resepsi &middot; RSVP Aktif
              </div>
              <span
                className="block rounded-full px-3 py-1.5 font-editorial text-[8.5px] font-semibold tracking-[0.06em] text-[#FAF3EA] uppercase"
                style={{ backgroundColor: design.accent }}
              >
                Konfirmasi Hadir
              </span>
            </div>
          </div>

          {/* Twin Mini 3D Hinged Ornamental Doors parting open cleanly on reveal */}
          <motion.div
            aria-hidden="true"
            initial={compact ? false : { rotateY: 0 }}
            animate={{ rotateY: -115 }}
            transition={{ duration: 0.95, delay: 0.25, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: "left center", backfaceVisibility: "hidden" }}
            className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 border-r border-[#E7C882]/60 bg-[#2C1F19]"
          >
            <div className="flex h-full items-center justify-end pr-1.5">
              <span className="h-14 w-[2px] rounded-full bg-[#E7C882]/70" />
            </div>
          </motion.div>
          <motion.div
            aria-hidden="true"
            initial={compact ? false : { rotateY: 0 }}
            animate={{ rotateY: 115 }}
            transition={{ duration: 0.95, delay: 0.25, ease: EDITORIAL_EASE }}
            style={{ transformOrigin: "right center", backfaceVisibility: "hidden" }}
            className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1/2 border-l border-[#E7C882]/60 bg-[#2C1F19]"
          >
            <div className="flex h-full items-center justify-start pl-1.5">
              <span className="h-14 w-[2px] rounded-full bg-[#E7C882]/70" />
            </div>
          </motion.div>

          {/* Centered Seal fading as doors part */}
          <motion.div
            aria-hidden="true"
            initial={compact ? false : { opacity: 1, scale: 1 }}
            animate={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.35, delay: 0.22, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-35 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#E7C882] bg-[#FAF3EA] font-serif text-[13px] font-medium text-[#2C1F19] italic shadow-md"
          >
            {design.initials}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

/** Stage 04 Visual — Editorial Digital Link Plaque + Layered Guest Slips */
function StageShareShowcase({
  design,
  compact = false,
}: {
  design: JourneyTemplateOption;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const sampleUrl = `${design.subdomain}.adansorganizer.id/?to=keluarga-bpk-hendra`;

  function handleCopySample() {
    setCopied(true);
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(`https://${sampleUrl}`).catch(() => {});
    }
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      className={cn(
        "relative mx-auto flex w-full flex-col items-center justify-center gap-4",
        compact ? "max-w-[300px]" : "max-w-[490px] sm:flex-row sm:items-center"
      )}
    >
      {/* Compact receded smartphone anchor */}
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-[22px] border-[4px] border-[#1D1815] bg-[#1D1815] shadow-[0_24px_48px_-20px_rgba(24,14,9,0.58)]",
          compact ? "hidden" : "h-[248px] w-[128px] -rotate-3"
        )}
      >
        <img
          src={design.coverSrc}
          alt=""
          width={240}
          height={340}
          loading="lazy"
          className="h-full w-full object-cover opacity-92"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#160F0B]/85 via-transparent to-transparent"
        />
        <p className="absolute inset-x-2 bottom-3 text-center font-serif text-[14px] text-[#FAF3EA] italic">
          {design.couple}
        </p>
      </div>

      {/* Emerging Link Plaque + Fanned Guest Invitation Slips */}
      <div className="w-full min-w-0 flex-1 space-y-2.5">
        <div className="rounded-xl border border-[#C99B58]/55 bg-[#FFFDF9] p-3.5 shadow-[0_18px_38px_-20px_rgba(42,29,22,0.34)]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-editorial text-[9.5px] font-semibold tracking-[0.18em] text-[#7A283A] uppercase">
              <Link2 className="h-3 w-3" aria-hidden="true" />
              <span>Tautan Personal</span>
            </span>
            <button
              type="button"
              onClick={handleCopySample}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#8E3C2B]/25 bg-[#F4E4CE]/70 px-2.5 py-0.5 font-editorial text-[10px] font-medium text-[#2A1D16] transition-colors hover:bg-[#7A283A] hover:text-[#FAF3EA]"
            >
              {copied ? (
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              ) : (
                <Copy className="h-2.5 w-2.5" aria-hidden="true" />
              )}
              <span>{copied ? "Tersalin" : "Salin"}</span>
            </button>
          </div>
          <p className="mt-2 truncate font-editorial text-[11.5px] font-medium text-[#2A1D16]">
            {sampleUrl}
          </p>
        </div>

        <div className="space-y-2">
          {GUEST_SLIPS.map((guest, idx) => (
            <motion.div
              key={guest.slug}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.48,
                delay: idx * 0.08,
                ease: EDITORIAL_EASE,
              }}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#8E3C2B]/18 bg-[#FCF6EE] px-3.5 py-2.5 shadow-[0_10px_22px_-16px_rgba(42,29,22,0.3)]"
            >
              <div className="min-w-0">
                <p className="truncate font-serif text-[15px] leading-tight font-medium text-[#2A1D16]">
                  {guest.name}
                </p>
                <p className="truncate font-editorial text-[9.5px] text-[#7A624B]">
                  ?to={guest.slug}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#E9DFD2] px-2.5 py-1 font-editorial text-[9.5px] font-medium text-[#5C3A24]">
                <Send className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{guest.status}</span>
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HowItWorks({
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: HowItWorksProps) {
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileFlowRef = useRef<HTMLDivElement | null>(null);
  const reduceMotionPref = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [selectedDesignId, setSelectedDesignId] =
    useState<JourneyTemplateOption["id"]>("jawa");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const reduceMotion = mounted && Boolean(reduceMotionPref);

  const { scrollYProgress: desktopRaw } = useScroll({
    target: desktopTrackRef,
    offset: ["start start", "end end"],
  });
  const desktopSmooth = useSpring(desktopRaw, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: mobileRaw } = useScroll({
    target: mobileFlowRef,
    offset: ["start 72%", "end 42%"],
  });
  const mobileSmooth = useSpring(mobileRaw, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  const pathProgress = useTransform(desktopSmooth, [0, 1], [0.06, 1]);
  const stageDialRotate = useTransform(desktopSmooth, [0, 1], [0, 140]);
  const stageWatermarkY = useTransform(desktopSmooth, [0, 1], [38, -38]);

  useMotionValueEvent(desktopSmooth, "change", (latest) => {
    setProgress(latest);
  });

  const selectedDesign =
    JOURNEY_DESIGNS.find((d) => d.id === selectedDesignId) ??
    JOURNEY_DESIGNS[0]!;

  const activeStageIndex =
    progress < 0.25 ? 0 : progress < 0.52 ? 1 : progress < 0.78 ? 2 : 3;
  const activeStage = JOURNEY_STAGES[activeStageIndex]!;
  const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);

  function jumpToStage(index: number) {
    const targetStage = JOURNEY_STAGES[index];
    if (!targetStage) return;
    setProgress(targetStage.jumpAt);

    if (typeof window === "undefined" || !desktopTrackRef.current) return;
    const rect = desktopTrackRef.current.getBoundingClientRect();
    const absoluteTop = window.scrollY + rect.top;
    const scrollable = Math.max(
      1,
      desktopTrackRef.current.offsetHeight - window.innerHeight
    );
    window.scrollTo({
      top: absoluteTop + targetStage.jumpAt * scrollable,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  const whatsappUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya ingin bertanya tentang alur pemesanan undangan digital."
  );

  return (
    <section
      id="cara-kerja"
      aria-label="Cara Kerja Pemesanan"
      className="relative scroll-mt-[70px] bg-[#F4E4CE] text-[#2A1D16]"
    >
      {/* ================= DESKTOP PINNED STORYTELLING JOURNEY (lg+) ================= */}
      <div
        ref={desktopTrackRef}
        className={cn(
          "relative hidden lg:block",
          reduceMotion ? "h-auto py-16" : "h-[310vh]"
        )}
      >
        <div
          className={cn(
            "w-full",
            reduceMotion
              ? "relative"
              : "sticky top-[76px] h-[calc(100dvh-76px)] overflow-hidden"
          )}
        >
          {/* Ambient Atelier Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(46% 52% at 68% 48%, rgba(255,250,242,0.75), transparent 72%)",
            }}
          />

          <div className="relative z-10 mx-auto flex h-full max-w-[1320px] flex-col justify-between px-10 py-6 xl:px-12 xl:py-8">
            {/* Compact Header Row */}
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="font-editorial text-[11px] font-semibold tracking-[0.26em] text-[#8E3C2B] uppercase">
                  04 &mdash; Alur Pemesanan
                </p>
                <h2 className="mt-1.5 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] xl:text-[46px]">
                  <TextMaskReveal>
                    <span>
                      Empat tahap menuju undangan{" "}
                      <em className="font-normal text-[#7A283A] italic">
                        siap dibagikan.
                      </em>
                    </span>
                  </TextMaskReveal>
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-3 font-editorial text-[12px] font-semibold text-[#5C3A24] tabular-nums">
                <span className="font-lining">
                  {activeStage.num} / 04
                </span>
                <span className="h-px w-10 bg-[#8E3C2B]/30" aria-hidden="true" />
                <span className="text-[#8E3C2B]">{percent}%</span>
              </div>
            </div>

            {/* Pinned Split: Curved SVG Rail + Narrative | Living 3D Atelier Stage */}
            <div className="grid min-h-0 flex-1 grid-cols-[0.86fr_1.14fr] items-center gap-10 py-4 xl:gap-14">
              {/* Left: Continuous Curved SVG Path + Interactive Milestones */}
              <div className="relative flex gap-6">
                <div className="relative w-12 shrink-0 self-stretch">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 48 400"
                    fill="none"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    <path
                      d="M 24 22 C 42 74, 6 122, 24 176 C 42 230, 6 278, 24 330 C 34 358, 26 376, 24 388"
                      stroke="rgba(142,60,43,0.2)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <motion.path
                      d="M 24 22 C 42 74, 6 122, 24 176 C 42 230, 6 278, 24 330 C 34 358, 26 376, 24 388"
                      stroke="#7A283A"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      style={
                        mounted && !reduceMotion
                          ? { pathLength: pathProgress }
                          : undefined
                      }
                    />
                  </svg>
                </div>

                <ol className="flex flex-1 flex-col justify-between gap-2.5">
                  {JOURNEY_STAGES.map((stage, idx) => {
                    const isActive = idx === activeStageIndex;
                    const isPast = idx < activeStageIndex;
                    return (
                      <li
                        key={stage.key}
                        className={cn(
                          "rounded-2xl border px-5 py-3.5 transition-all duration-300",
                          isActive
                            ? "border-[#8E3C2B]/45 bg-[#FCF6EE] shadow-[0_18px_36px_-24px_rgba(42,29,22,0.42)]"
                            : isPast
                              ? "border-[#8E3C2B]/18 bg-[#FCF6EE]/55 hover:bg-[#FCF6EE]/80"
                              : "border-transparent bg-transparent hover:border-[#8E3C2B]/16 hover:bg-[#FCF6EE]/40"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => jumpToStage(idx)}
                          aria-current={isActive ? "step" : undefined}
                          className="group w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={cn(
                                "font-lining grid h-7 w-7 shrink-0 place-items-center rounded-full font-editorial text-[10.5px] font-semibold tabular-nums transition-colors",
                                isActive
                                  ? "bg-[#7A283A] text-[#FAF3EA]"
                                  : isPast
                                    ? "bg-[#8E3C2B]/20 text-[#7A283A]"
                                    : "border border-[#8E3C2B]/30 text-[#7A624B]"
                              )}
                            >
                              {isPast ? (
                                <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                              ) : (
                                stage.num
                              )}
                            </span>
                            <span
                              className={cn(
                                "font-serif leading-tight font-medium transition-colors",
                                isActive
                                  ? "text-[21px] text-[#2A1D16]"
                                  : "text-[18px] text-[#5C493D] group-hover:text-[#2A1D16]"
                              )}
                            >
                              {stage.title}
                            </span>
                          </div>
                        </button>

                        {isActive ? (
                          <motion.div
                            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                            className="mt-2 pl-10"
                          >
                            <p className="font-editorial text-[12.5px] leading-[1.62] text-[#5C493D]">
                              {stage.description}
                            </p>
                            {stage.key === "design" ? (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {JOURNEY_DESIGNS.map((option) => (
                                  <button
                                    key={option.id}
                                    type="button"
                                    aria-pressed={option.id === selectedDesignId}
                                    onClick={() => setSelectedDesignId(option.id)}
                                    className={cn(
                                      "cursor-pointer rounded-full border px-2.5 py-0.5 font-editorial text-[10.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]",
                                      option.id === selectedDesignId
                                        ? "border-[#7A283A] bg-[#7A283A] text-[#FAF3EA]"
                                        : "border-[#8E3C2B]/25 bg-[#F4E4CE]/70 text-[#5C3A24] hover:border-[#7A283A]"
                                    )}
                                  >
                                    {option.label}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </motion.div>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Right: Single Evolving 3D Atelier Stage */}
              <div className="relative flex h-full max-h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-[28px] border border-[#C99B58]/42 bg-[#EAD7BE]/72 p-8 shadow-[0_34px_70px_-38px_rgba(42,29,22,0.42)]">
                {/* Delicate architectural hairline frame + scroll-linked geometric ornaments */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-[20px] border border-[#8E3C2B]/14"
                />
                <motion.svg
                  aria-hidden="true"
                  width="96"
                  height="96"
                  viewBox="0 0 80 80"
                  fill="none"
                  style={mounted && !reduceMotion ? { rotate: stageDialRotate } : undefined}
                  className="pointer-events-none absolute -right-5 -bottom-5 opacity-45 will-change-transform"
                >
                  <rect
                    x="18"
                    y="18"
                    width="44"
                    height="44"
                    stroke="rgba(142,60,43,0.48)"
                    strokeWidth="0.9"
                    transform="rotate(45 40 40)"
                  />
                  <circle cx="40" cy="40" r="28" stroke="rgba(142,60,43,0.34)" strokeWidth="0.75" strokeDasharray="3 4" />
                </motion.svg>
                <motion.span
                  aria-hidden="true"
                  style={mounted && !reduceMotion ? { y: stageWatermarkY } : undefined}
                  className="font-lining pointer-events-none absolute bottom-4 left-7 font-serif text-[132px] leading-none font-medium text-[#8E3C2B]/[0.065] italic select-none will-change-transform"
                >
                  {activeStage.num}
                </motion.span>
                <span className="font-lining pointer-events-none absolute top-6 left-8 font-editorial text-[10px] font-semibold tracking-[0.22em] text-[#8E3C2B] uppercase">
                  Tahap {activeStage.num} &mdash; {activeStage.shortTitle}
                </span>
                <span className="pointer-events-none absolute top-6 right-8 font-serif text-[12px] text-[#7A624B] italic">
                  {selectedDesign.title}
                </span>

                <div className="relative z-10 w-full">
                  <AnimatePresence mode="wait">
                    {activeStage.key === "design" ? (
                      <motion.div
                        key="stage-design"
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.95, y: -14 }}
                        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      >
                        <StageDesignDeck
                          selectedId={selectedDesignId}
                          onSelect={setSelectedDesignId}
                        />
                      </motion.div>
                    ) : activeStage.key === "personalize" ? (
                      <motion.div
                        key="stage-personalize"
                        initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.95 }}
                        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      >
                        <StagePersonalizeCanvas design={selectedDesign} />
                      </motion.div>
                    ) : activeStage.key === "preview" ? (
                      <motion.div
                        key="stage-preview"
                        initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -16, scale: 0.94 }}
                        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      >
                        <StagePhonePreview design={selectedDesign} />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="stage-share"
                        initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -16 }}
                        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      >
                        <StageShareShowcase design={selectedDesign} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Bottom Transparency & Support Strip */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#8E3C2B]/20 bg-[#FCF6EE]/85 px-6 py-3.5">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 font-editorial text-[12px] text-[#3F2E24]">
                <span className="inline-flex items-center gap-2 font-medium text-[#2A1D16]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[#8E3C2B]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>Draft gratis sebelum bayar</span>
                </span>
                <span>Verifikasi resmi Midtrans Snap</span>
                <span>Revisi mandiri 1 tahun penuh</span>
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 font-editorial text-[12px] font-semibold text-[#7A283A] underline underline-offset-4 transition-colors hover:text-[#2A1D16]"
              >
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                <span>Tanya admin via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MOBILE VERTICAL FLOWING JOURNEY (< lg) ================= */}
      <div
        ref={mobileFlowRef}
        className="px-5 pt-16 pb-16 sm:px-8 sm:pt-20 sm:pb-20 lg:hidden"
      >
        <p className="font-editorial text-[11px] font-semibold tracking-[0.26em] text-[#8E3C2B] uppercase">
          04 &mdash; Alur Pemesanan
        </p>
        <h2 className="mt-3 font-serif text-[36px] leading-[1.05] font-medium tracking-[-0.02em] sm:text-[44px]">
          Empat tahap menuju undangan{" "}
          <em className="font-normal text-[#7A283A] italic">siap dibagikan.</em>
        </h2>
        <p className="mt-3 max-w-[460px] font-editorial text-[14px] leading-[1.68] text-[#5C493D]">
          Gulir ke bawah untuk melihat proses dari pemilihan tema hingga
          tautan personal siap dikirim ke tamu.
        </p>

        {/* Continuous Vertical Curved SVG Rail + 4 Flowing Stages */}
        <div className="relative mt-10 pl-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 28 1000"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-2 bottom-2 left-0 h-[calc(100%-16px)] w-7"
          >
            <path
              d="M 14 0 C 26 125, 2 250, 14 375 C 26 500, 2 625, 14 750 C 26 875, 14 950, 14 1000"
              stroke="rgba(142,60,43,0.2)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <motion.path
              d="M 14 0 C 26 125, 2 250, 14 375 C 26 500, 2 625, 14 750 C 26 875, 14 950, 14 1000"
              stroke="#7A283A"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={
                mounted && !reduceMotion
                  ? { pathLength: mobileSmooth }
                  : undefined
              }
            />
          </svg>

          <ol className="space-y-9">
            {JOURNEY_STAGES.map((stage, idx) => (
              <li key={`m-${stage.key}`} className="relative">
                <span className="font-lining absolute top-1 -left-10 grid h-7 w-7 place-items-center rounded-full border-2 border-[#F4E4CE] bg-[#7A283A] font-editorial text-[10px] font-semibold text-[#FAF3EA] tabular-nums shadow-sm">
                  {stage.num}
                </span>

                <h3 className="font-serif text-[25px] leading-tight font-medium text-[#2A1D16]">
                  {stage.title}
                </h3>
                <p className="mt-2 font-editorial text-[13.5px] leading-[1.65] text-[#5C493D]">
                  {stage.description}
                </p>

                <ScrollDepthReveal yFrom={30} scaleFrom={0.94} minOpacity={0.55}>
                <div className="mt-4 overflow-hidden rounded-2xl border border-[#C99B58]/36 bg-[#EAD7BE]/70 p-4">
                  {idx === 0 ? (
                    <div className="space-y-3">
                      <StageDesignDeck
                        selectedId={selectedDesignId}
                        onSelect={setSelectedDesignId}
                        compact
                      />
                      <div className="flex flex-wrap justify-center gap-1.5">
                        {JOURNEY_DESIGNS.map((option) => (
                          <button
                            key={`m-pill-${option.id}`}
                            type="button"
                            aria-pressed={option.id === selectedDesignId}
                            onClick={() => setSelectedDesignId(option.id)}
                            className={cn(
                              "cursor-pointer rounded-full border px-2.5 py-1 font-editorial text-[10.5px] font-medium transition-colors",
                              option.id === selectedDesignId
                                ? "border-[#7A283A] bg-[#7A283A] text-[#FAF3EA]"
                                : "border-[#8E3C2B]/25 bg-[#FCF6EE] text-[#5C3A24]"
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : idx === 1 ? (
                    <StagePersonalizeCanvas
                      design={selectedDesign}
                      compact
                    />
                  ) : idx === 2 ? (
                    <StagePhonePreview
                      design={selectedDesign}
                      compact
                    />
                  ) : (
                    <StageShareShowcase design={selectedDesign} compact />
                  )}
                </div>
                </ScrollDepthReveal>
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile Transparency Strip */}
        <div className="mt-10 flex flex-col gap-3 rounded-xl border border-[#8E3C2B]/20 bg-[#FCF6EE]/88 p-5 font-editorial text-[12.5px] text-[#3F2E24]">
          <span className="inline-flex items-center gap-2 font-medium text-[#2A1D16]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#8E3C2B]" aria-hidden="true" />
            <span>Draft gratis sebelum bayar</span>
          </span>
          <span>Verifikasi resmi Midtrans Snap</span>
          <span>Revisi mandiri 1 tahun penuh</span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex w-fit items-center gap-1.5 font-semibold text-[#7A283A] underline underline-offset-4"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tanya admin via WhatsApp</span>
          </a>
        </div>
      </div>

      <SectionCurveDivider
        variant="hairline"
        topColor="#F4E4CE"
        fillColor="#FCF9F4"
        strokeColor="rgba(182,154,114,0.38)"
      />
    </section>
  );
}
