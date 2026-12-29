"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  DoorOpen,
  Eye,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils";
import {
  INDONESIAN_3D_CONCEPTS,
  INVITATION_SECTION_NAV,
  type ConceptId,
  type InvitationSectionKey,
} from "./indonesian-3d-data";
import {
  ConceptCrestOrnament,
  ConceptDivider,
  DoorPatternOverlay,
  FloatingDepthSprig,
} from "./indonesian-3d-ornaments";
import { Invitation3DSections } from "./invitation-3d-sections";
import { ScrollPerspectiveUnfurl } from "./motion-primitives";

export interface Invitation3DExperienceProps {
  onSelectTemplate: (slug: string) => void;
}

const FLOATING_PARTICLES = [
  { left: "14%", top: "18%", size: 5, delay: 0, dur: 5.4 },
  { left: "82%", top: "24%", size: 6, delay: 1.1, dur: 6.2 },
  { left: "26%", top: "68%", size: 4, delay: 2.0, dur: 5.8 },
  { left: "74%", top: "76%", size: 5, delay: 0.6, dur: 6.5 },
  { left: "50%", top: "12%", size: 3.5, delay: 1.6, dur: 5.0 },
] as const;

export function Invitation3DExperience({
  onSelectTemplate,
}: Invitation3DExperienceProps) {
  const reduceMotionPref = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const tabIdPrefix = useId();
  const [activeConceptId, setActiveConceptId] =
    useState<ConceptId>("javanese-royal");
  const [isOpened, setIsOpened] = useState(false);
  const [activeSection, setActiveSection] =
    useState<InvitationSectionKey>("opening");

  useEffect(() => {
    setMounted(true);
  }, []);

  const reduceMotion = mounted && Boolean(reduceMotionPref);

  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const sectionNodesRef = useRef<Partial<Record<InvitationSectionKey, HTMLElement | null>>>({});

  const activeConcept =
    INDONESIAN_3D_CONCEPTS.find((c) => c.id === activeConceptId) ??
    INDONESIAN_3D_CONCEPTS[0]!;

  // GPU-accelerated pointer tilt springs for real 3D perspective stage illusion
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(28);
  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 24 });
  const glare = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,248,232,0.22), transparent 62%)`;

  function handleStagePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rawRy.set((px - 0.5) * 14);
    rawRx.set((0.5 - py) * 10);
    sheenX.set(px * 100);
    sheenY.set(py * 100);
  }

  function handleStagePointerLeave() {
    rawRx.set(0);
    rawRy.set(0);
    sheenX.set(50);
    sheenY.set(28);
  }

  function scrollPhoneTo(top: number, behavior: ScrollBehavior = "auto") {
    const scroller = scrollBoxRef.current;
    if (!scroller) return;
    if (typeof scroller.scrollTo === "function") {
      scroller.scrollTo({ top, behavior });
    } else {
      scroller.scrollTop = top;
    }
  }

  function switchConcept(nextId: ConceptId) {
    setActiveConceptId(nextId);
    setIsOpened(false);
    setActiveSection("opening");
    scrollPhoneTo(0, "auto");
  }

  function handleOpenInvitation() {
    setIsOpened(true);
    setActiveSection("cover");
    scrollPhoneTo(0, "auto");
  }

  function handleReplayOpening() {
    scrollPhoneTo(0, "auto");
    setIsOpened(false);
    setActiveSection("opening");
  }

  function jumpToSection(key: InvitationSectionKey) {
    if (key === "opening") {
      handleReplayOpening();
      return;
    }
    setActiveSection(key);
    if (!isOpened) {
      setIsOpened(true);
    }
    window.setTimeout(() => {
      const target = sectionNodesRef.current[key];
      if (target) {
        scrollPhoneTo(target.offsetTop, reduceMotion ? "auto" : "smooth");
      }
    }, isOpened ? 0 : 280);
  }

  function setSectionRef(key: InvitationSectionKey, node: HTMLElement | null) {
    sectionNodesRef.current[key] = node;
  }

  function handlePhoneScroll() {
    if (!isOpened) return;
    const scroller = scrollBoxRef.current;
    if (!scroller) return;
    // Detect bottom reliably so short Closing section always activates in scroll-spy
    if (
      scroller.scrollHeight > scroller.clientHeight &&
      scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 24
    ) {
      if (activeSection !== "closing") {
        setActiveSection("closing");
      }
      return;
    }
    const probe = scroller.scrollTop + 140;
    let current: InvitationSectionKey = "cover";
    for (const item of INVITATION_SECTION_NAV) {
      if (item.key === "opening") continue;
      const el = sectionNodesRef.current[item.key];
      if (el && el.offsetTop <= probe) {
        current = item.key;
      }
    }
    if (current !== activeSection) {
      setActiveSection(current);
    }
  }

  function handleTabKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (index + delta + INDONESIAN_3D_CONCEPTS.length) %
      INDONESIAN_3D_CONCEPTS.length;
    const nextConcept = INDONESIAN_3D_CONCEPTS[nextIndex];
    if (!nextConcept) return;
    switchConcept(nextConcept.id);
    const nextBtn = document.getElementById(`${tabIdPrefix}-${nextConcept.id}`);
    nextBtn?.focus();
  }

  return (
    <div
      id="pengalaman-3d"
      role="region"
      aria-label="Pengalaman Preview 3D Indonesian Wedding"
      className="scroll-mt-24 px-5 py-16 text-[#FAF3EA] sm:px-8 sm:py-22 lg:px-12 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px]">
      {/* Header + 5 Visual Swatch Concept Switcher Cards */}
      <div className="flex flex-col gap-6">
        <div className="max-w-[680px]">
          <p className="inline-flex items-center gap-2 font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview Interaktif &mdash; 5 Konsep Undangan 3D</span>
          </p>
          <h3 className="mt-2.5 font-serif text-[32px] leading-[1.06] font-medium tracking-[-0.02em] text-[#FAF3EA] sm:text-[44px]">
            Coba langsung{" "}
            <em className="font-normal text-[#E7C882] italic">
              undangan 3D siap pakai
            </em>{" "}
            untuk hari spesial.
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Pilih konsep undangan 3D Indonesia"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {INDONESIAN_3D_CONCEPTS.map((concept, idx) => {
            const active = concept.id === activeConcept.id;
            return (
              <button
                key={concept.id}
                id={`${tabIdPrefix}-${concept.id}`}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                aria-label={concept.tabLabel}
                onClick={() => switchConcept(concept.id)}
                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]",
                  active
                    ? "border-[#E7C882] bg-[#FAF3EA] text-[#2A1119] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.55)]"
                    : "border-[#FAF3EA]/18 bg-[#240E16]/80 text-[#F2E7EB] hover:border-[#E7C882]/75 hover:bg-[#2F131D]"
                )}
              >
                <img
                  src={concept.stageImage}
                  alt=""
                  width={40}
                  height={54}
                  loading="lazy"
                  className="h-12 w-9 shrink-0 rounded-md border border-[#E7C882]/25 object-cover"
                />
                <span aria-hidden="true" className="min-w-0">
                  <span className="block truncate font-editorial text-[12.5px] font-semibold">
                    {concept.tabLabel}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block truncate font-editorial text-[10.5px]",
                      active ? "text-[#5C2E3D]" : "text-[#E7C882]/88"
                    )}
                  >
                    {concept.regionTag}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Asymmetric Stage: Editorial Narrative & 11-Section Jump Rail + 3D Smartphone Stage */}
      <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:mt-9 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        {/* Left: Concept Details, Craft Notes, & 11-Section Quick Jump */}
        <motion.div
          key={activeConcept.id}
          initial={reduceMotion ? false : { opacity: 0.88, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0"
        >
          <p className="font-editorial text-[11px] font-medium tracking-[0.22em] text-balance text-[#D1B996] uppercase">
            {activeConcept.regionTag} &middot; {activeConcept.subtitle}
          </p>
            <h4 className="mt-2 font-serif text-[36px] leading-[1.06] font-medium text-[#F6F1E9] sm:text-[44px]">
              {activeConcept.title}
            </h4>
            <p className="mt-4 max-w-[490px] font-editorial text-[14.5px] leading-[1.74] text-[#C9C0B5]">
              {activeConcept.description}
            </p>

            <ul className="mt-5 space-y-2 border-l border-[#D1B996]/45 pl-4">
              {activeConcept.craftHighlights.map((note) => (
                <li
                  key={note}
                  className="font-editorial text-[13px] text-[#E6DDD1]"
                >
                  {note}
                </li>
              ))}
            </ul>

            {/* Interactive 11-Section Navigator — Uniform Neat Grid */}
            <div className="mt-7">
              <p className="font-editorial text-[10.5px] font-medium tracking-[0.2em] text-[#D1B996] uppercase">
                Langsung Lompat ke 11 Bagian Isi Undangan
              </p>
              <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
                {INVITATION_SECTION_NAV.map((sec, idx) => {
                  const selected = activeSection === sec.key;
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => jumpToSection(sec.key)}
                      className={cn(
                        "font-lining cursor-pointer rounded-lg border px-2.5 py-2 text-left font-editorial text-[11px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1B996]",
                        selected
                          ? "border-[#E7C882] bg-[#E7C882] font-semibold text-[#2A1119]"
                          : "border-[#FAF3EA]/18 bg-[#240E16]/70 text-[#E6DCE0] hover:border-[#E7C882]/65 hover:text-[#FAF3EA]"
                      )}
                    >
                      {String(idx + 1).padStart(2, "0")}. {sec.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage Controls & Commercial CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  isOpened ? handleReplayOpening() : handleOpenInvitation()
                }
                className="editorial-burgundy-btn inline-flex min-w-[186px] cursor-pointer items-center justify-center gap-2 border border-[#743C49] bg-[#743C49] px-5 py-3.5 font-editorial text-[13px] font-medium tracking-[0.03em] text-[#F6F1E9] transition-colors hover:bg-[#5E2F3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1B996]"
              >
                {isOpened ? (
                  <>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Putar Ulang Pembuka 3D</span>
                  </>
                ) : (
                  <>
                    <DoorOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Buka Undangan 3D</span>
                  </>
                )}
              </button>

              <Link
                href={`/preview/${encodeURIComponent(activeConcept.targetSlug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-[#F6F1E9]/32 px-5 py-3.5 font-editorial text-[13px] font-medium text-[#F6F1E9] transition-colors hover:border-[#D1B996] hover:text-[#D1B996] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D1B996]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Contoh Asli</span>
              </Link>

              <a
                href="#harga"
                onClick={() => onSelectTemplate(activeConcept.targetSlug)}
                className="inline-flex items-center gap-1.5 border-b border-[#D1B996] pb-1 font-editorial text-[12.5px] font-medium text-[#D1B996] transition-colors hover:text-[#F6F1E9]"
              >
                <span>Pesan Desain Ini</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {activeConcept.previewNote ? (
              <p className="mt-3 font-editorial text-[12px] text-[#E4DBD0]">
                {activeConcept.previewNote}
              </p>
            ) : null}
        </motion.div>

        {/* Right: Interactive 3D Perspective Smartphone Stage with scroll-linked emergence */}
        <ScrollPerspectiveUnfurl
          fromRotateX={7}
          fromRotateY={-6}
          fromScale={0.93}
          fromY={24}
          className="w-full"
        >
        <div
          className="perspective-1400 relative flex w-full flex-col items-center justify-center overflow-x-clip py-3 sm:py-6"
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
        >
          {/* Soft radial-gradient aura (zero GPU Gaussian blur cost or edge clipping) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(closest-side at 50% 48%, ${activeConcept.palette.glow}, transparent 78%)`,
            }}
          />

          <motion.div
            style={{
              rotateX: reduceMotion ? 0 : rotateX,
              rotateY: reduceMotion ? 0 : rotateY,
              transformStyle: "preserve-3d",
            }}
            className="relative flex flex-col items-center"
          >
            {/* Floating Depth Layer Sprigs breaking outside phone bevel — clear of caption below */}
            <FloatingDepthSprig
              conceptId={activeConcept.id}
              color={activeConcept.palette.accentBright}
              className="pointer-events-none absolute -top-8 -left-11 z-0 hidden h-28 w-24 opacity-90 sm:block"
            />
            <FloatingDepthSprig
              conceptId={activeConcept.id}
              color={activeConcept.palette.accentBright}
              className="pointer-events-none absolute -right-10 bottom-8 z-0 hidden h-28 w-24 rotate-180 opacity-85 sm:block"
            />

            {/* Soft grounded shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 -bottom-4 h-10 rounded-full"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(0,0,0,0.52), transparent 80%)",
              }}
            />

            {/* Smartphone Bezel Hardware Shell */}
            <div
              className="relative z-10 mx-auto w-[288px] rounded-[38px] border-[7px] border-[#1A1614] bg-[#1A1614] p-[2px] shadow-[0_32px_70px_-28px_rgba(0,0,0,0.82),0_0_0_1px_rgba(216,184,114,0.34)] sm:w-[310px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Notch / Dynamic Island */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-1/2 z-40 h-[13px] w-[62px] -translate-x-1/2 rounded-full bg-[#0C0A09]"
              />

              {/* Viewport Screen */}
              <div
                className="perspective-1200 relative h-[516px] overflow-hidden rounded-[30px] sm:h-[552px]"
                style={{ backgroundColor: activeConcept.palette.canvas }}
              >
                {/* Top fade mask under notch so scrolled copy never cuts harshly */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-25 h-7"
                  style={{
                    background: `linear-gradient(180deg, ${activeConcept.palette.canvas}CC 0%, transparent 100%)`,
                  }}
                />

                {/* Lightweight pointer specular sheen (client-only after mount, zero blend-mode readback) */}
                {mounted && !reduceMotion ? (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 opacity-45"
                    style={{ background: glare }}
                  />
                ) : null}

                {/* Lightweight CSS-only floating particles (zero JS/box-shadow compositor thrash) */}
                {mounted && !reduceMotion ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                  >
                    {FLOATING_PARTICLES.map((pt, idx) => (
                      <span
                        key={idx}
                        className="animate-float-mote absolute rounded-full"
                        style={
                          {
                            left: pt.left,
                            top: pt.top,
                            width: pt.size,
                            height: pt.size,
                            backgroundColor: activeConcept.palette.particle,
                            "--mote-dur": `${pt.dur}s`,
                            "--mote-delay": `${pt.delay}s`,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </div>
                ) : null}

                {/* Scrollable Complete 11-Section Wedding Invitation */}
                <div
                  ref={scrollBoxRef}
                  onScroll={handlePhoneScroll}
                  aria-label={`Isi undangan ${activeConcept.title}`}
                  className={cn(
                    "relative z-10 h-full overflow-x-hidden",
                    isOpened ? "overflow-y-auto" : "overflow-hidden"
                  )}
                >
                  <Invitation3DSections
                    key={activeConcept.id}
                    concept={activeConcept}
                    onReplayOpening={handleReplayOpening}
                    setSectionRef={setSectionRef}
                  />
                </div>

                {/* === 01. FULL-BLEED UNOBSTRUCTED 3D OPENING GATE (ZERO BOXY STICKERS) === */}
                <AnimatePresence initial={false}>
                  {!isOpened ? (
                    <motion.div
                      key={`gate-${activeConcept.id}`}
                      data-testid="opening-3d-gate"
                      initial={{ opacity: 1 }}
                      exit={{
                        opacity: 0,
                        transition: {
                          duration: reduceMotion ? 0.15 : 0.4,
                          delay: reduceMotion ? 0 : 0.55,
                        },
                      }}
                      className="perspective-1200 absolute inset-0 z-30 flex flex-col items-center justify-between overflow-hidden"
                    >
                      {/* Unobstructed full-bleed luminous 3D venue backdrop */}
                      <img
                        src={activeConcept.stageImage}
                        width={756}
                        height={1344}
                        alt={activeConcept.stageAlt}
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />

                      {/* Left Semi-Translucent Gilded 3D Shutter (preserves center glow & carved pillars) */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ rotateY: 0 }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { rotateY: -108, opacity: 0.9 }
                        }
                        transition={{
                          duration: reduceMotion ? 0.1 : 0.88,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformOrigin: "left center",
                          background: `linear-gradient(90deg, ${activeConcept.palette.doorBg}C8 0%, ${activeConcept.palette.doorBg}45 55%, ${activeConcept.palette.doorBg}12 100%)`,
                          borderColor: `${activeConcept.palette.doorBorder}66`,
                        }}
                        className="backface-hidden pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r"
                      >
                        <DoorPatternOverlay
                          conceptId={activeConcept.id}
                          color={activeConcept.palette.doorBorder}
                        />
                        <div
                          className="absolute inset-y-3 left-3 right-0 border-y border-l"
                          style={{ borderColor: `${activeConcept.palette.doorBorder}55` }}
                        />
                      </motion.div>

                      {/* Right Semi-Translucent Gilded 3D Shutter */}
                      <motion.div
                        aria-hidden="true"
                        initial={{ rotateY: 0 }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { rotateY: 108, opacity: 0.9 }
                        }
                        transition={{
                          duration: reduceMotion ? 0.1 : 0.88,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          transformOrigin: "right center",
                          background: `linear-gradient(270deg, ${activeConcept.palette.doorBg}C8 0%, ${activeConcept.palette.doorBg}45 55%, ${activeConcept.palette.doorBg}12 100%)`,
                          borderColor: `${activeConcept.palette.doorBorder}66`,
                        }}
                        className="backface-hidden pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l"
                      >
                        <DoorPatternOverlay
                          conceptId={activeConcept.id}
                          color={activeConcept.palette.doorBorder}
                        />
                        <div
                          className="absolute inset-y-3 left-0 right-3 border-y border-r"
                          style={{ borderColor: `${activeConcept.palette.doorBorder}55` }}
                        />
                      </motion.div>

                      {/* Whisper top & bottom readability scrims — center artwork stays wide open */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
                        style={{
                          background: `linear-gradient(180deg, ${activeConcept.palette.doorBg}DC 0%, ${activeConcept.palette.doorBg}84 58%, transparent 100%)`,
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%]"
                        style={{
                          background: `linear-gradient(0deg, ${activeConcept.palette.doorBg}DC 0%, ${activeConcept.palette.doorBg}8A 55%, transparent 100%)`,
                        }}
                      />

                      {/* Floating Borderless Editorial Typography — zero heavy stickers */}
                      <motion.div
                        initial={{ opacity: 1, y: 0 }}
                        exit={
                          reduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -14, scale: 0.96 }
                        }
                        transition={{ duration: 0.35 }}
                        className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 pt-9 pb-6 text-center text-[#FBF7F0]"
                      >
                        <div className="w-full">
                          <ConceptCrestOrnament
                            conceptId={activeConcept.id}
                            color={activeConcept.palette.accentBright}
                            className="mx-auto h-9 w-11 drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
                          />
                          <p
                            className="mt-1.5 font-editorial text-[8px] font-semibold tracking-[0.26em] uppercase"
                            style={{
                              color: activeConcept.palette.accentBright,
                              textShadow: "0 1px 10px rgba(0,0,0,0.7)",
                            }}
                          >
                            {activeConcept.kicker}
                          </p>
                          <p
                            className="mt-1 font-serif text-[32px] leading-[1.03] font-medium italic"
                            style={{
                              textShadow: "0 3px 16px rgba(0,0,0,0.68)",
                            }}
                          >
                            {activeConcept.groom.nick} &amp;{" "}
                            {activeConcept.bride.nick}
                          </p>
                          <ConceptDivider
                            color={activeConcept.palette.accentBright}
                            className="my-2"
                          />
                          <p
                            className="font-lining font-editorial text-[8.5px] font-medium tracking-[0.2em] uppercase tabular-nums text-[#F4EADF]"
                            style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
                          >
                            {activeConcept.dateDisplay} &middot; {activeConcept.city}
                          </p>
                        </div>

                        {/* Center left open so 3D Pendopo / Floral Arch / Rumah Gadang / Altar shines unobstructed */}

                        {/* Minimal hairline guest line + sleek gold-rimmed pill CTA */}
                        <div className="w-full space-y-3">
                          <div
                            className="border-y py-2.5"
                            style={{
                              borderColor: `${activeConcept.palette.accentBright}55`,
                            }}
                          >
                            <p
                              className="font-editorial text-[7.5px] font-medium tracking-[0.22em] uppercase"
                              style={{
                                color: activeConcept.palette.accentBright,
                                textShadow: "0 1px 8px rgba(0,0,0,0.65)",
                              }}
                            >
                              Kepada Yth.
                            </p>
                            <p
                              className="mt-0.5 font-serif text-[17px] font-medium text-[#FBF7F0]"
                              style={{ textShadow: "0 2px 12px rgba(0,0,0,0.72)" }}
                            >
                              Keluarga Bpk. Hendra
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={handleOpenInvitation}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2.5 font-editorial text-[10px] font-semibold tracking-[0.2em] uppercase shadow-[0_14px_28px_-10px_rgba(0,0,0,0.75)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3C27A]"
                            style={{
                              backgroundColor: activeConcept.palette.primary,
                              borderColor: activeConcept.palette.accentBright,
                              color: "#FBF7F0",
                            }}
                          >
                            <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Buka Undangan</span>
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

          </motion.div>

          {/* Adaptive interaction hint cleanly OUTSIDE tilted phone & sprigs */}
          <p className="relative z-10 mt-6 max-w-[320px] text-center font-editorial text-[11px] text-[#E4DBD0]/85">
            <span className="hidden sm:inline">
              Gerakkan kursor untuk efek 3D &middot; klik{" "}
            </span>
            <span className="sm:hidden">Ketuk </span>
            <span className="font-medium text-[#F6F1E9]">Buka Undangan</span>{" "}
            lalu scroll di dalam layar
          </p>
        </div>
        </ScrollPerspectiveUnfurl>
      </div>
      </div>
    </div>
  );
}
