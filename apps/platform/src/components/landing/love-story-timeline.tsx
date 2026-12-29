"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SectionCurveDivider } from "./motion-primitives";

interface CinemaChapter {
  id: string;
  num: string;
  label: string;
  title: string;
  dateLabel: string;
  location: string;
  quote: string;
  story: string;
  mainSrc: string;
  mainAlt: string;
  insetSrc?: string;
  insetAlt?: string;
  tone: "dark" | "light";
  scrollStop: number;
}

const CINEMA_CHAPTERS: readonly CinemaChapter[] = [
  {
    id: "pertemuan-pertama",
    num: "01",
    label: "Pertemuan Pertama",
    title: "Pertemuan Pertama",
    dateLabel: "14 Mei 2021",
    location: "Jakarta",
    quote: "Dua langkah asing yang berhenti pada sore yang sama.",
    story:
      "Dari obrolan singkat menjelang senja, tumbuh rasa nyaman yang pelan-pelan menjadi alasan kami ingin berjalan bersama.",
    mainSrc: "/images/landing/scene-01-main.jpg",
    mainAlt:
      "Pasangan muda Indonesia mengenakan batik sogan dan linen bertukar senyum di beranda arkade bersejarah Kota Tua saat senja",
    insetSrc: "/images/landing/editorial-story.jpg",
    insetAlt:
      "Buket melati dan anggrek bulan di atas kursi kayu jati ukir berbalut kain songket emas",
    tone: "dark",
    scrollStop: 0.04,
  },
  {
    id: "tumbuh-bersama",
    num: "02",
    label: "Tumbuh Bersama",
    title: "Tumbuh Bersama",
    dateLabel: "09 Oktober 2022",
    location: "Bandung",
    quote: "Tumbuh bersama di antara sore tenang dan perjalanan panjang.",
    story:
      "Mengenal keluarga masing-masing, belajar saling memahami, hingga yakin bahwa rumah terbaik adalah bersama satu sama lain.",
    mainSrc: "/images/landing/scene-02-main.jpg",
    mainAlt:
      "Pasangan duduk tenang di bangku teras batu menghadap perbukitan berkabut saat golden hour",
    insetSrc: "/images/landing/scene-02-inset.jpg",
    insetAlt:
      "Pasangan berjalan bergandengan tangan melintasi punggung bukit padang rumput keemasan",
    tone: "light",
    scrollStop: 0.38,
  },
  {
    id: "janji-lamaran",
    num: "03",
    label: "Janji & Lamaran",
    title: "Janji & Lamaran",
    dateLabel: "22 Juni 2025",
    location: "Yogyakarta",
    quote: "Di bawah restu kedua keluarga, satu niat baik menemukan rumahnya.",
    story:
      "Dengan hati mantap dan doa orang tua, kami mengikat janji untuk saling menjaga dalam setiap musim kehidupan.",
    mainSrc: "/images/landing/scene-03-main.jpg",
    mainAlt:
      "Pasangan Indonesia berkebaya gading dan kemeja batik sogan berpelukan hangat di depan pintu ukir kayu jati Joglo saat golden hour",
    tone: "dark",
    scrollStop: 0.66,
  },
  {
    id: "selamanya-dimulai",
    num: "04",
    label: "Selamanya Dimulai",
    title: "Selamanya Dimulai",
    dateLabel: "24 Januari 2027",
    location: "Yogyakarta",
    quote: "Awal baru dimulai di hadapan orang-orang yang kami cintai.",
    story:
      "Cahaya lilin, doa restu keluarga besar, dan langkah pertama sebagai suami istri — babak hangat yang ingin kami bagi bersama Anda.",
    mainSrc: "/images/landing/scene-04-main.jpg",
    mainAlt:
      "Pengantin Indonesia berkebaya putih sanggul melati dan beskap batik berjalan bergandengan tangan di lorong Pendopo Joglo bercahaya lilin saat senja",
    insetSrc: "/images/invitations-3d/classic-paper.jpg",
    insetAlt:
      "Pintu gebyok putih ukir berhias roncean melati segar dan lampu kuningan",
    tone: "dark",
    scrollStop: 0.96,
  },
];

// Subtle organic S-wave across the cinema horizon sitting cleanly ABOVE the label text
const HORIZON_CURVE_PATH =
  "M 110 24 C 270 8, 350 40, 530 24 C 710 8, 790 40, 950 24 C 1100 10, 1210 38, 1330 24";

const HORIZON_STATIONS = [
  { x: "7.64%", y: "26.5%" },
  { x: "36.8%", y: "26.5%" },
  { x: "66%", y: "26.5%" },
  { x: "92.36%", y: "26.5%" },
] as const;

const MOBILE_FILAMENT_PATH =
  "M 18 0 C 28 110, 8 220, 18 330 C 28 440, 8 550, 18 660 C 28 770, 8 880, 18 1000";

function ChapterFilmMarker({
  active,
  completed,
  lightSurface,
  label,
  num,
  onClick,
}: {
  active: boolean;
  completed: boolean;
  lightSurface: boolean;
  label: string;
  num: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ke babak ${num}: ${label}`}
      aria-current={active ? "step" : undefined}
      className="group relative flex min-h-[36px] cursor-pointer flex-col items-center gap-1.5 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A72]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-500",
          active &&
            "scale-110 border-[#B69A72] bg-[#743C49] text-[#F6F1E9] shadow-[0_0_0_5px_rgba(182,154,114,0.28)]",
          !active &&
            completed &&
            (lightSurface
              ? "border-[#743C49] bg-[#292421] text-[#F6F1E9]"
              : "border-[#B69A72] bg-[#B69A72] text-[#292421]"),
          !active &&
            !completed &&
            (lightSurface
              ? "border-[#292421]/35 bg-[#F6F1E9] text-[#743C49]"
              : "border-[#F6F1E9]/40 bg-[#292421]/85 text-[#D1B996]")
        )}
      >
        <Heart
          className="h-3.5 w-3.5"
          strokeWidth={1.6}
          fill={active || completed ? "currentColor" : "none"}
        />
      </span>
      <span
        className={cn(
          "font-lining hidden whitespace-nowrap font-editorial text-[10px] font-medium tracking-[0.18em] uppercase transition-colors xl:inline",
          lightSurface
            ? active
              ? "text-[#743C49]"
              : "text-[#3B322C] group-hover:text-[#1D1714]"
            : active
              ? "text-[#F6F1E9]"
              : "text-[#E2D8CB] group-hover:text-[#F6F1E9]"
        )}
      >
        {num} &middot; {label}
      </span>
    </button>
  );
}

/**
 * Desktop pinned full-bleed cinematic exhibition — each chapter executes a distinct
 * reveal mask (Ken Burns fade, vertical daylight curtain, horizontal shutter, grand aperture).
 */
function DesktopPinnedExhibition() {
  const cinemaRef = useRef<HTMLDivElement | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [percent, setPercent] = useState(0);

  const { scrollYProgress } = useScroll({
    target: cinemaRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 92,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const v = Math.max(0, Math.min(1, latest));
    setPercent(Math.round(v * 100));
    if (v >= 0.78) {
      setActiveChapterIdx(3);
    } else if (v >= 0.52) {
      setActiveChapterIdx(2);
    } else if (v >= 0.24) {
      setActiveChapterIdx(1);
    } else {
      setActiveChapterIdx(0);
    }
  });

  const jumpToChapter = (stopRatio: number) => {
    const el = cinemaRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = Math.max(0, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: top + scrollable * stopRatio,
      behavior: "smooth",
    });
  };

  // --- Scene 01: The First Encounter (dusk colonnade + floating window portrait) ---
  const s1Opacity = useTransform(smooth, [0, 0.24, 0.34], [1, 1, 0]);
  const s1Scale = useTransform(smooth, [0, 0.34], [1.1, 1.0]);
  const s1X = useTransform(smooth, [0, 0.34], [0, -24]);
  const s1InsetY = useTransform(smooth, [0, 0.32], [72, -56]);
  const s1InsetRotate = useTransform(smooth, [0, 0.32], [2.2, -1.2]);
  const s1TextY = useTransform(smooth, [0, 0.26], [0, -40]);
  const s1NumY = useTransform(smooth, [0, 0.3], [16, -64]);

  // --- Scene 02: Growing Together (vertical curtain wipe to sunlit ivory editorial) ---
  const s2Clip = useTransform(
    smooth,
    [0.2, 0.34],
    ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]
  );
  const s2Opacity = useTransform(smooth, [0.19, 0.23, 0.54, 0.62], [0, 1, 1, 0]);
  const s2MainScale = useTransform(smooth, [0.22, 0.58], [1.12, 1.0]);
  const s2MainY = useTransform(smooth, [0.22, 0.58], [26, -18]);
  const s2InsetY = useTransform(smooth, [0.24, 0.58], [90, -44]);
  const s2TextY = useTransform(smooth, [0.24, 0.36, 0.54], [38, 0, -22]);
  const s2TextOpacity = useTransform(smooth, [0.26, 0.35], [0, 1]);

  // --- Scene 03: The Promise (dramatic horizontal split-shutter reveal onto chiaroscuro arch) ---
  const s3Clip = useTransform(
    smooth,
    [0.48, 0.62],
    ["inset(0% 50% 0% 50%)", "inset(0% 0% 0% 0%)"]
  );
  const s3Opacity = useTransform(smooth, [0.47, 0.51, 0.8, 0.88], [0, 1, 1, 0]);
  const s3Scale = useTransform(smooth, [0.48, 0.84], [1.16, 1.02]);
  const s3X = useTransform(smooth, [0.48, 0.84], [24, -12]);
  const s3TextY = useTransform(smooth, [0.54, 0.66], [42, 0]);
  const s3TextOpacity = useTransform(smooth, [0.55, 0.64], [0, 1]);
  const s3NumScale = useTransform(smooth, [0.48, 0.78], [0.92, 1.06]);

  // --- Scene 04: Forever Begins (grand cinema-scope aperture expansion climax) ---
  const s4Clip = useTransform(
    smooth,
    [0.72, 0.86],
    ["inset(16% 18% 16% 18%)", "inset(0% 0% 0% 0%)"]
  );
  const s4Opacity = useTransform(smooth, [0.71, 0.75, 1], [0, 1, 1]);
  const s4MainScale = useTransform(smooth, [0.72, 1], [1.14, 1.0]);
  const s4VeilY = useTransform(smooth, [0.76, 1], [96, -16]);
  const s4VeilOpacity = useTransform(smooth, [0.8, 0.9], [0, 1]);
  const s4TextY = useTransform(smooth, [0.8, 0.92], [36, 0]);
  const s4TextOpacity = useTransform(smooth, [0.81, 0.9], [0, 1]);

  const activeChapter = CINEMA_CHAPTERS[activeChapterIdx] ?? CINEMA_CHAPTERS[0]!;
  const isLightChrome = activeChapterIdx === 1;

  return (
    <div ref={cinemaRef} className="relative hidden h-[480vh] lg:block">
      <div className="sticky top-[76px] h-[calc(100dvh-76px)] w-full overflow-hidden bg-[#292421]">
        {/* ================= SCENE 01: THE FIRST ENCOUNTER ================= */}
        <motion.article
          data-scene="01"
          style={{
            opacity: s1Opacity,
            pointerEvents: activeChapterIdx === 0 ? "auto" : "none",
          }}
          className="absolute inset-0 z-10 overflow-hidden bg-[#292421] text-[#F6F1E9]"
        >
          <motion.img
            src={CINEMA_CHAPTERS[0]!.mainSrc}
            width={1344}
            height={756}
            alt={CINEMA_CHAPTERS[0]!.mainAlt}
            style={{ scale: s1Scale, x: s1X }}
            className="absolute inset-0 h-full w-full object-cover object-[68%_55%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1E1A17]/90 via-[#1E1A17]/48 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1E1A17]/82 to-transparent"
          />

          {/* Floating Window Vignette Portrait with opposing depth parallax */}
          <motion.div
            style={{ y: s1InsetY, rotate: s1InsetRotate }}
            className="pointer-events-none absolute right-[5%] bottom-[17%] z-20 hidden w-[210px] border border-[#B69A72]/55 bg-[#292421]/88 p-2 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.72)] xl:block xl:w-[242px]"
          >
            <img
              src={CINEMA_CHAPTERS[0]!.insetSrc}
              width={864}
              height={1152}
              alt={CINEMA_CHAPTERS[0]!.insetAlt}
              className="aspect-[3/4] w-full object-cover object-center"
            />
          </motion.div>

          {/* Giant translucent chapter watermark */}
          <motion.span
            aria-hidden="true"
            style={{ y: s1NumY }}
            className="font-lining pointer-events-none absolute top-[12%] left-[5%] font-serif text-[210px] leading-none font-normal text-[#F6F1E9]/[0.07] italic select-none"
          >
            01
          </motion.span>

          <motion.div
            style={{ y: s1TextY }}
            className="relative z-30 flex h-full max-w-[1320px] flex-col justify-center px-12 pb-24 mx-auto"
          >
            <div className="max-w-[560px]">
              <p className="font-lining font-editorial text-[11px] font-medium tracking-[0.28em] text-[#D1B996] uppercase tabular-nums">
                Bab 01 &mdash; {CINEMA_CHAPTERS[0]!.dateLabel} &middot;{" "}
                {CINEMA_CHAPTERS[0]!.location}
              </p>
              <h2 className="mt-4 font-serif text-[68px] leading-[0.95] font-medium tracking-[-0.025em] text-[#F6F1E9] xl:text-[82px]">
                Pertemuan{" "}
                <em className="font-normal text-[#D1B996] italic">Pertama</em>
              </h2>
              <p className="mt-5 font-serif text-[23px] leading-snug text-[#F6F1E9]/92 italic">
                &ldquo;{CINEMA_CHAPTERS[0]!.quote}&rdquo;
              </p>
              <p className="mt-4 max-w-[440px] font-editorial text-[14.5px] leading-[1.75] text-[#D8CFC3]">
                {CINEMA_CHAPTERS[0]!.story}
              </p>
            </div>
          </motion.div>
        </motion.article>

        {/* ================= SCENE 02: GROWING TOGETHER (DAYLIGHT IVORY WIPE) ================= */}
        <motion.article
          data-scene="02"
          style={{
            clipPath: s2Clip,
            opacity: s2Opacity,
            pointerEvents: activeChapterIdx === 1 ? "auto" : "none",
          }}
          className="absolute inset-0 z-20 overflow-hidden bg-[#F6F1E9] text-[#292421]"
        >
          <div className="mx-auto grid h-full max-w-[1320px] grid-cols-[0.82fr_1.18fr] items-center gap-10 px-12 pt-14 pb-28">
            <motion.div
              style={{ y: s2TextY, opacity: s2TextOpacity }}
              className="relative z-30"
            >
              <p className="font-lining font-editorial text-[11px] font-medium tracking-[0.28em] text-[#743C49] uppercase tabular-nums">
                Bab 02 &mdash; {CINEMA_CHAPTERS[1]!.dateLabel} &middot;{" "}
                {CINEMA_CHAPTERS[1]!.location}
              </p>
              <h2 className="mt-4 font-serif text-[64px] leading-[0.96] font-medium tracking-[-0.025em] text-[#292421] xl:text-[78px]">
                Tumbuh{" "}
                <em className="font-normal text-[#743C49] italic">Bersama</em>
              </h2>
              <p className="mt-5 font-serif text-[23px] leading-snug text-[#292421] italic">
                &ldquo;{CINEMA_CHAPTERS[1]!.quote}&rdquo;
              </p>
              <p className="mt-4 max-w-[420px] font-editorial text-[14.5px] leading-[1.75] text-[#655C54]">
                {CINEMA_CHAPTERS[1]!.story}
              </p>
            </motion.div>

            {/* Asymmetric Overlapping Dual Cinema Collage */}
            <div className="relative h-[68vh] max-h-[590px] w-full">
              <motion.div
                style={{ y: s2MainY }}
                className="absolute right-0 bottom-2 w-[84%] overflow-hidden border border-[#292421]/12 bg-[#E9DFD2] shadow-[0_34px_70px_-38px_rgba(41,36,33,0.42)]"
              >
                <motion.img
                  src={CINEMA_CHAPTERS[1]!.mainSrc}
                  width={1344}
                  height={756}
                  alt={CINEMA_CHAPTERS[1]!.mainAlt}
                  style={{ scale: s2MainScale }}
                  className="aspect-[16/10] w-full object-cover object-center"
                />
              </motion.div>

              <motion.div
                style={{ y: s2InsetY }}
                className="absolute top-0 left-0 z-20 w-[34%] max-w-[235px] border border-[#B69A72]/60 bg-[#F6F1E9] p-2 shadow-[0_28px_56px_-26px_rgba(41,36,33,0.48)]"
              >
                <img
                  src={CINEMA_CHAPTERS[1]!.insetSrc}
                  width={864}
                  height={1152}
                  alt={CINEMA_CHAPTERS[1]!.insetAlt}
                  className="aspect-[3/4] w-full object-cover object-center"
                />
              </motion.div>
            </div>
          </div>
        </motion.article>

        {/* ================= SCENE 03: THE PROMISE (SPLIT SHUTTER CHIAROSCURO) ================= */}
        <motion.article
          data-scene="03"
          style={{
            clipPath: s3Clip,
            opacity: s3Opacity,
            pointerEvents: activeChapterIdx === 2 ? "auto" : "none",
          }}
          className="absolute inset-0 z-30 overflow-hidden bg-[#292421] text-[#F6F1E9]"
        >
          <motion.img
            src={CINEMA_CHAPTERS[2]!.mainSrc}
            width={1344}
            height={756}
            alt={CINEMA_CHAPTERS[2]!.mainAlt}
            style={{ scale: s3Scale, x: s3X }}
            className="absolute inset-0 h-full w-full object-cover object-[64%_50%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1C1816]/90 via-[#1C1816]/44 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#1C1816]/85 to-transparent"
          />

          <motion.span
            aria-hidden="true"
            style={{ scale: s3NumScale }}
            className="font-lining pointer-events-none absolute top-[10%] left-[5%] font-serif text-[220px] leading-none font-normal text-[#B69A72]/[0.14] italic select-none"
          >
            03
          </motion.span>

          <motion.div
            style={{ y: s3TextY, opacity: s3TextOpacity }}
            className="relative z-20 mx-auto flex h-full max-w-[1320px] flex-col justify-center px-12 pb-24"
          >
            <div className="max-w-[520px]">
              <p className="font-lining font-editorial text-[11px] font-medium tracking-[0.28em] text-[#D1B996] uppercase tabular-nums">
                Bab 03 &mdash; {CINEMA_CHAPTERS[2]!.dateLabel} &middot;{" "}
                {CINEMA_CHAPTERS[2]!.location}
              </p>
              <h2 className="mt-4 font-serif text-[72px] leading-[0.94] font-medium tracking-[-0.025em] text-[#F6F1E9] xl:text-[86px]">
                Janji &amp;{" "}
                <em className="font-normal text-[#D1B996] italic">Lamaran</em>
              </h2>
              <p className="mt-5 font-serif text-[24px] leading-snug text-[#F6F1E9]/94 italic">
                &ldquo;{CINEMA_CHAPTERS[2]!.quote}&rdquo;
              </p>
              <p className="mt-4 max-w-[420px] font-editorial text-[14.5px] leading-[1.75] text-[#D8CFC3]">
                {CINEMA_CHAPTERS[2]!.story}
              </p>
            </div>
          </motion.div>
        </motion.article>

        {/* ================= SCENE 04: FOREVER BEGINS (APERTURE GRAND FINALE) ================= */}
        <motion.article
          data-scene="04"
          style={{
            clipPath: s4Clip,
            opacity: s4Opacity,
            pointerEvents: activeChapterIdx === 3 ? "auto" : "none",
          }}
          className="absolute inset-0 z-40 overflow-hidden bg-[#292421] text-[#F6F1E9]"
        >
          <motion.img
            src={CINEMA_CHAPTERS[3]!.mainSrc}
            width={1344}
            height={756}
            alt={CINEMA_CHAPTERS[3]!.mainAlt}
            style={{ scale: s4MainScale }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B1714]/92 via-[#1B1714]/38 to-[#1B1714]/35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1B1714]/82 via-[#1B1714]/25 to-transparent"
          />

          {/* Floating Backlit Silk Cathedral Veil Inset */}
          <motion.div
            style={{ y: s4VeilY, opacity: s4VeilOpacity }}
            className="pointer-events-none absolute right-[5%] bottom-[16%] z-20 hidden w-[198px] border border-[#B69A72]/65 bg-[#292421]/65 p-2 shadow-[0_32px_68px_-22px_rgba(0,0,0,0.78)] xl:block xl:w-[228px]"
          >
            <img
              src={CINEMA_CHAPTERS[3]!.insetSrc}
              width={864}
              height={1152}
              alt={CINEMA_CHAPTERS[3]!.insetAlt}
              className="aspect-[3/4] w-full object-cover object-center"
            />
          </motion.div>

          <motion.div
            style={{ y: s4TextY, opacity: s4TextOpacity }}
            className="relative z-30 mx-auto flex h-full max-w-[1320px] flex-col justify-end px-12 pb-32"
          >
            <div className="max-w-[600px]">
              <p className="font-lining font-editorial text-[11px] font-medium tracking-[0.28em] text-[#D1B996] uppercase tabular-nums">
                Bab 04 &mdash; {CINEMA_CHAPTERS[3]!.dateLabel} &middot;{" "}
                {CINEMA_CHAPTERS[3]!.location}
              </p>
              <h2 className="mt-3 font-serif text-[72px] leading-[0.94] font-medium tracking-[-0.025em] text-[#F6F1E9] xl:text-[88px]">
                Selamanya{" "}
                <em className="font-normal text-[#D1B996] italic">Dimulai</em>
              </h2>
              <p className="mt-4 max-w-[490px] font-editorial text-[15px] leading-[1.72] text-[#E4DDD2]">
                {CINEMA_CHAPTERS[3]!.story}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <a
                  href="#katalog"
                  className="editorial-burgundy-btn inline-flex items-center gap-2.5 border border-[#743C49] bg-[#743C49] px-7 py-3.5 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#F6F1E9] transition-colors hover:bg-[#5E2F3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1B996]"
                >
                  <span>Wujudkan Kisah Kalian</span>
                  <ArrowUpRight
                    className="h-4 w-4"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </a>
                <span className="font-editorial text-[11.5px] text-[#C9C0B5]/85">
                  Contoh fitur kisah cinta di undangan &mdash; bab &amp; foto bebas diganti
                </span>
              </div>
            </div>
          </motion.div>
        </motion.article>

        {/* ================= PERSISTENT EXHIBITION TOP CHROME ================= */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between px-12 pt-7 transition-colors duration-500",
            isLightChrome ? "text-[#292421]" : "text-[#F6F1E9]"
          )}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "h-px w-8 transition-colors duration-500",
                isLightChrome ? "bg-[#743C49]" : "bg-[#B69A72]"
              )}
            />
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] uppercase">
              03 &mdash; Kisah Cinta Interaktif
            </p>
          </div>

          <p className="font-lining font-editorial text-[11px] font-medium tracking-[0.2em] uppercase tabular-nums">
            {activeChapter.num} / 04 &middot; {percent}%
          </p>
        </div>

        {/* ================= CONTINUOUS SVG JOURNEY PATH & MARKERS ================= */}
        <div className="absolute inset-x-0 bottom-0 z-50 px-12 pb-6">
          <div className="relative mx-auto h-[88px] max-w-[1320px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 90"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d={HORIZON_CURVE_PATH}
                fill="none"
                stroke={isLightChrome ? "#292421" : "#B69A72"}
                strokeOpacity={isLightChrome ? "0.26" : "0.42"}
                strokeWidth="1.4"
                strokeDasharray="6 8"
                vectorEffect="non-scaling-stroke"
              />
              <motion.path
                d={HORIZON_CURVE_PATH}
                fill="none"
                stroke={isLightChrome ? "#743C49" : "#D1B996"}
                strokeWidth="2.4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ pathLength: smooth }}
              />
            </svg>

            <div className="pointer-events-none absolute inset-0">
              {CINEMA_CHAPTERS.map((chapter, index) => (
                <div
                  key={chapter.id}
                  style={{
                    left: HORIZON_STATIONS[index]!.x,
                    top: HORIZON_STATIONS[index]!.y,
                  }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-[14px]"
                >
                  <ChapterFilmMarker
                    active={activeChapterIdx === index}
                    completed={index < activeChapterIdx}
                    lightSurface={isLightChrome}
                    label={chapter.label}
                    num={chapter.num}
                    onClick={() => jumpToChapter(chapter.scrollStop)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Tailored Mobile & Reduced-Motion Editorial Exhibition — 4 distinct full-bleed
 * chapters with scroll-linked parallax photography and continuous SVG journey rail.
 */
function MobileAndAccessibleExhibition({
  forceReduced,
}: {
  forceReduced: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasObserver, setHasObserver] = useState(false);

  useEffect(() => {
    setHasObserver(
      typeof window !== "undefined" &&
        typeof window.IntersectionObserver === "function"
    );
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 85%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const canAnimate = !forceReduced && hasObserver;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative",
        forceReduced ? "block" : "lg:hidden"
      )}
    >
      {/* Continuous subtle vertical filament on mobile */}
      <svg
        aria-hidden="true"
        viewBox="0 0 36 1000"
        preserveAspectRatio="none"
        className="pointer-events-none absolute top-0 left-3 z-20 h-full w-9 opacity-85"
      >
        <path
          d={MOBILE_FILAMENT_PATH}
          fill="none"
          stroke="#B69A72"
          strokeOpacity="0.45"
          strokeWidth="1.4"
          strokeDasharray="5 7"
          vectorEffect="non-scaling-stroke"
        />
        <motion.path
          d={MOBILE_FILAMENT_PATH}
          fill="none"
          stroke="#743C49"
          strokeWidth="2.2"
          vectorEffect="non-scaling-stroke"
          pathLength={forceReduced ? 1 : undefined}
          style={forceReduced ? undefined : { pathLength: smooth }}
        />
      </svg>

      {CINEMA_CHAPTERS.map((chapter, index) => (
        <MobileCinemaScene
          key={chapter.id}
          chapter={chapter}
          index={index}
          canAnimate={canAnimate}
          scrollProgress={smooth}
        />
      ))}
    </div>
  );
}

function MobileCinemaScene({
  chapter,
  index,
  canAnimate,
  scrollProgress,
}: {
  chapter: CinemaChapter;
  index: number;
  canAnimate: boolean;
  scrollProgress: MotionValue<number>;
}) {
  const isLight = chapter.tone === "light";
  const isFinale = index === 3;
  const bandStart = index * 0.25;
  const activeHint = useTransform(
    scrollProgress,
    [Math.max(0, bandStart - 0.06), bandStart + 0.08],
    [0.72, 1]
  );

  return (
    <article
      className={cn(
        "relative overflow-x-clip py-16 pr-5 pl-14 sm:py-20 sm:pr-8 sm:pl-16",
        isLight
          ? "bg-[#F6F1E9] text-[#292421]"
          : "bg-[#292421] text-[#F6F1E9]"
      )}
    >
      {/* Left rail heart indicator */}
      <motion.span
        aria-hidden="true"
        style={canAnimate ? { opacity: activeHint } : undefined}
        className={cn(
          "absolute top-16 left-4 z-30 grid h-7 w-7 place-items-center rounded-full border sm:top-20",
          isLight
            ? "border-[#743C49] bg-[#F6F1E9] text-[#743C49]"
            : "border-[#B69A72] bg-[#743C49] text-[#F6F1E9]"
        )}
      >
        <Heart className="h-3.5 w-3.5" strokeWidth={1.6} fill="currentColor" />
      </motion.span>

      <div className="mx-auto max-w-[720px]">
        <p
          className={cn(
            "font-lining font-editorial text-[10.5px] font-medium tracking-[0.24em] uppercase tabular-nums",
            isLight ? "text-[#743C49]" : "text-[#D1B996]"
          )}
        >
          {chapter.num} &mdash; {chapter.dateLabel} &middot; {chapter.location}
        </p>

        <h2 className="mt-3 font-serif text-[40px] leading-[1.0] font-medium tracking-[-0.02em] sm:text-[52px]">
          {chapter.title}
        </h2>

        <motion.div
          initial={
            canAnimate
              ? { opacity: 0.9, y: 20, clipPath: "inset(8% 0% 0% 0%)" }
              : false
          }
          whileInView={
            canAnimate
              ? { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }
              : undefined
          }
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-6"
        >
          <div
            className={cn(
              "overflow-hidden border",
              isLight ? "border-[#292421]/15" : "border-[#B69A72]/45"
            )}
          >
            <img
              src={chapter.mainSrc}
              width={1344}
              height={756}
              alt={chapter.mainAlt}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover object-center"
            />
          </div>

          {chapter.insetSrc ? (
            <div
              className={cn(
                "mt-4 ml-auto w-[46%] max-w-[190px] border p-1.5 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.55)]",
                isLight
                  ? "border-[#B69A72]/60 bg-[#F6F1E9]"
                  : "border-[#B69A72]/55 bg-[#292421]"
              )}
            >
              <img
                src={chapter.insetSrc}
                width={864}
                height={1152}
                alt={chapter.insetAlt}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover object-center"
              />
            </div>
          ) : null}
        </motion.div>

        <p
          className={cn(
            "mt-6 font-serif text-[21px] leading-snug italic",
            isLight ? "text-[#292421]" : "text-[#F6F1E9]"
          )}
        >
          &ldquo;{chapter.quote}&rdquo;
        </p>

        <p
          className={cn(
            "mt-3 font-editorial text-[14px] leading-[1.72]",
            isLight ? "text-[#655C54]" : "text-[#D8CFC3]"
          )}
        >
          {chapter.story}
        </p>

        {isFinale ? (
          <div className="mt-7 space-y-3">
            <a
              href="#katalog"
              className="editorial-burgundy-btn inline-flex w-full items-center justify-center gap-2 border border-[#743C49] bg-[#743C49] px-6 py-3.5 font-editorial text-[13px] font-medium tracking-[0.04em] text-[#F6F1E9] transition-colors hover:bg-[#5E2F3A] sm:w-auto"
            >
              <span>Wujudkan Kisah Kalian</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </a>
            <p className="font-editorial text-[11.5px] text-[#C9C0B5]/85">
              Contoh fitur kisah cinta di undangan &mdash; bab &amp; foto bebas diganti.
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function LoveStoryTimeline() {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const shouldReduce = mounted && Boolean(reduceMotion);

  return (
    <section
      id="cerita-cinta"
      aria-label="Perjalanan Kisah Cinta"
      className="relative bg-[#292421] text-[#F6F1E9]"
    >
      <SectionCurveDivider
        variant="hairline"
        fillColor="#292421"
        strokeColor="rgba(226,193,122,0.45)"
      />
      {shouldReduce ? (
        <MobileAndAccessibleExhibition forceReduced />
      ) : (
        <>
          <DesktopPinnedExhibition />
          <MobileAndAccessibleExhibition forceReduced={false} />
        </>
      )}
      <SectionCurveDivider
        variant="arch"
        topColor="#292421"
        fillColor="#6E3224"
        strokeColor="rgba(226,193,122,0.38)"
      />
    </section>
  );
}
