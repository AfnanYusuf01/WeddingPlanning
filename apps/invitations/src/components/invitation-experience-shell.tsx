"use client";

import type { InvitationData, SectionConfig } from "@adans/shared";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarHeart,
  DoorOpen,
  Gift,
  Images,
  MessageSquareHeart,
  Pause,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { formatIndonesianDate, getCoupleInitials } from "@/lib/template-helpers";

const InvitationGateContext = createContext<boolean>(false);

/** True while the full-bleed 3D opening gate is closed over the inner CoverSection. */
export function useIsGateClosed(): boolean {
  return useContext(InvitationGateContext);
}

export type GateMotif =
  | "minimal"
  | "vintage"
  | "botanical"
  | "javanese"
  | "porcelain"
  | "songket"
  | "gothic"
  | "pearl";

export interface TemplateShellTheme {
  motif: GateMotif;
  kicker: string;
  backdropBg: string;
  doorBg: string;
  doorBorder: string;
  accentBright: string;
  buttonBg: string;
  buttonText: string;
  dockBg: string;
  dockBorder: string;
  dockText: string;
  dockAccent: string;
  glow: string;
}

export interface InvitationExperienceShellProps {
  data: InvitationData;
  activeSections: SectionConfig;
  guestName?: string;
  theme: TemplateShellTheme;
  /** Skip the outer hinged gate (e.g. classic-paper already has a 3D wax-seal envelope). */
  skipGate?: boolean;
  children: ReactNode;
}

function GatePattern({ motif, color }: { motif: GateMotif; color: string }) {
  if (motif === "javanese" || motif === "porcelain") {
    return (
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
      >
        <defs>
          <pattern
            id={`kawung-${motif}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="14" cy="14" r="9" fill="none" stroke={color} strokeWidth="0.8" />
            <circle cx="0" cy="0" r="9" fill="none" stroke={color} strokeWidth="0.6" />
            <circle cx="28" cy="0" r="9" fill="none" stroke={color} strokeWidth="0.6" />
            <circle cx="0" cy="28" r="9" fill="none" stroke={color} strokeWidth="0.6" />
            <circle cx="28" cy="28" r="9" fill="none" stroke={color} strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#kawung-${motif})`} />
      </svg>
    );
  }
  if (motif === "songket") {
    return (
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.2]"
      >
        <defs>
          <pattern
            id="songket-diamond"
            width="26"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <path d="M13 2L24 13L13 24L2 13Z" fill="none" stroke={color} strokeWidth="0.8" />
            <path d="M13 7L19 13L13 19L7 13Z" fill="none" stroke={color} strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#songket-diamond)" />
      </svg>
    );
  }
  if (motif === "botanical" || motif === "pearl") {
    return (
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
      >
        <defs>
          <pattern
            id={`botanical-${motif}`}
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M22 4C14 14 14 30 22 40C30 30 30 14 22 4Z"
              fill="none"
              stroke={color}
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#botanical-${motif})`} />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
    >
      <defs>
        <pattern
          id={`arch-${motif}`}
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 36V18a18 18 0 0 1 36 0v18" fill="none" stroke={color} strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#arch-${motif})`} />
    </svg>
  );
}

function GateCrest({ motif, color }: { motif: GateMotif; color: string }) {
  if (motif === "javanese" || motif === "porcelain") {
    return (
      <svg viewBox="0 0 48 42" fill="none" aria-hidden="true" className="mx-auto h-10 w-12">
        <path
          d="M24 3C28 11 36 20 40 31C35 34 30 36 24 37C18 36 13 34 8 31C12 20 20 11 24 3Z"
          stroke={color}
          strokeWidth="1.25"
        />
        <path d="M24 9V35M17 24L24 18L31 24" stroke={color} strokeWidth="0.9" strokeOpacity="0.8" />
      </svg>
    );
  }
  if (motif === "songket") {
    return (
      <svg viewBox="0 0 56 34" fill="none" aria-hidden="true" className="mx-auto h-8 w-14">
        <path d="M6 28Q18 20 28 4Q38 20 50 28" stroke={color} strokeWidth="1.25" />
        <path d="M16 28L28 12L40 28" stroke={color} strokeWidth="0.9" strokeOpacity="0.8" />
        <circle cx="28" cy="24" r="2.2" fill={color} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 56 30" fill="none" aria-hidden="true" className="mx-auto h-7 w-14">
      <path d="M6 24H20M36 24H50" stroke={color} strokeWidth="0.9" strokeOpacity="0.7" />
      <path d="M28 5L34 15L28 25L22 15Z" stroke={color} strokeWidth="1.2" />
      <circle cx="28" cy="15" r="2" fill={color} />
    </svg>
  );
}

/**
 * Shared consumer-facing wrapper for all 8 real invitation templates.
 * Adds:
 * 1) Full-bleed atmospheric backdrop on tablet/desktop (never flat empty gray).
 * 2) Full-bleed 3D hinged door opening sequence using real coverImageUrl.
 * 3) Sleek bottom navigation & audio dock with zero overlap on invitation content.
 * Keeps all inner sections mounted in DOM so SectionConfig tests stay 100% green.
 */
export function InvitationExperienceShell({
  data,
  activeSections,
  guestName,
  theme,
  skipGate = false,
  children,
}: InvitationExperienceShellProps) {
  const reduceMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isOpened, setIsOpened] = useState(skipGate);
  const [isPlaying, setIsPlaying] = useState(false);

  const showGate = !skipGate && Boolean(activeSections.cover) && !isOpened;
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";
  const initials = getCoupleInitials(data.groom.nickName, data.bride.nickName);
  const firstEvent = data.events[0];

  // Lock parent document scroll gently while the 3D opening gate is closed
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!showGate) {
      document.body.style.overflow = "";
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showGate]);

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  function handleOpenInvitation() {
    setIsOpened(true);
    if (data.musicUrl && audioRef.current && !isPlaying) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Autoplay blocked by browser policy — user can toggle via music button
        });
    }
  }

  function handleReplayGate() {
    setIsOpened(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const quickNav = [
    activeSections.events
      ? { href: "#events-section", label: "Acara", icon: CalendarHeart }
      : null,
    activeSections.gallery
      ? { href: "#gallery-section", label: "Galeri", icon: Images }
      : null,
    activeSections.gifts
      ? { href: "#gifts-section", label: "Amplop", icon: Gift }
      : null,
    activeSections.rsvp
      ? { href: "#rsvp-section", label: "RSVP", icon: MessageSquareHeart }
      : null,
  ].filter(Boolean) as Array<{
    href: string;
    label: string;
    icon: typeof CalendarHeart;
  }>;

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-clip"
      style={{ backgroundColor: theme.backdropBg }}
    >
      {/* Full-bleed atmospheric backdrop on tablet/desktop viewports (lightweight radial, no heavy blur-2xl) */}
      {data.coverImageUrl ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 hidden overflow-hidden sm:block"
        >
          <img
            src={data.coverImageUrl}
            alt=""
            className="h-full w-full scale-105 object-cover opacity-22"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(60% 60% at 50% 42%, ${theme.glow}, transparent 75%), linear-gradient(180deg, ${theme.backdropBg}D9 0%, ${theme.backdropBg}F2 100%)`,
            }}
          />
        </div>
      ) : null}

      {/* Main invitation content (always mounted so SEO, deep links & toggle contracts work) */}
      <InvitationGateContext.Provider value={showGate}>
        <div className="relative z-10 pb-20 sm:pb-24">{children}</div>
      </InvitationGateContext.Provider>

      {/* Hidden shared HTML5 audio element */}
      {data.musicUrl ? (
        <audio ref={audioRef} src={data.musicUrl} loop preload="none" />
      ) : null}

      {/* Sleek Floating Navigation & Music Dock — fits cleanly inside 320px–390px without clipping */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-2">
        <div
          className="pointer-events-auto inline-flex max-w-[calc(100%-16px)] items-center gap-0.5 rounded-full border px-1.5 py-1 shadow-[0_14px_32px_-12px_rgba(0,0,0,0.52)] backdrop-blur-md"
          style={{
            backgroundColor: theme.dockBg,
            borderColor: theme.dockBorder,
            color: theme.dockText,
          }}
        >
          {activeSections.cover && !skipGate ? (
            <button
              type="button"
              onClick={handleReplayGate}
              aria-label="Tampilkan ulang sampul pembuka"
              title="Buka ulang pintu pembuka 3D"
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
              style={{ color: theme.dockAccent }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}

          {quickNav.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2 text-[10.5px] font-medium whitespace-nowrap transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 sm:px-2.5"
                style={{ color: theme.dockText }}
              >
                <Icon
                  className="h-3 w-3 shrink-0"
                  style={{ color: theme.dockAccent }}
                  aria-hidden="true"
                />
                <span className="hidden min-[340px]:inline">{item.label}</span>
              </a>
            );
          })}

          {data.musicUrl ? (
            <button
              type="button"
              onClick={toggleAudio}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? "Jeda musik latar" : "Putar musik latar"}
              className="ml-0.5 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2"
              style={{
                backgroundColor: isPlaying ? theme.dockAccent : "transparent",
                borderColor: theme.dockAccent,
                color: isPlaying ? theme.doorBg : theme.dockAccent,
              }}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>
      </div>

      {/* === FULL-BLEED 3D HINGED OPENING GATE (covers entire viewport on Mobile, Tablet & Desktop) === */}
      <AnimatePresence initial={false}>
        {showGate ? (
          <motion.div
            key="invitation-3d-opening-gate"
            data-testid="invitation-opening-gate"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: {
                duration: reduceMotion ? 0.15 : 0.45,
                delay: reduceMotion ? 0 : 0.5,
              },
            }}
            className="perspective-1200 fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden"
            style={{ backgroundColor: theme.doorBg }}
          >
            {data.coverImageUrl ? (
              <img
                src={data.coverImageUrl}
                alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            ) : null}

            {/* Left Semi-Translucent Gilded 3D Shutter */}
            <motion.div
              aria-hidden="true"
              initial={{ rotateY: 0 }}
              exit={
                reduceMotion ? { opacity: 0 } : { rotateY: -108, opacity: 0.9 }
              }
              transition={{
                duration: reduceMotion ? 0.1 : 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: "left center",
                background: `linear-gradient(90deg, ${theme.doorBg}D8 0%, ${theme.doorBg}54 62%, ${theme.doorBg}18 100%)`,
                borderColor: `${theme.doorBorder}66`,
              }}
              className="backface-hidden pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r"
            >
              <GatePattern motif={theme.motif} color={theme.doorBorder} />
            </motion.div>

            {/* Right Semi-Translucent Gilded 3D Shutter */}
            <motion.div
              aria-hidden="true"
              initial={{ rotateY: 0 }}
              exit={
                reduceMotion ? { opacity: 0 } : { rotateY: 108, opacity: 0.9 }
              }
              transition={{
                duration: reduceMotion ? 0.1 : 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: "right center",
                background: `linear-gradient(270deg, ${theme.doorBg}D8 0%, ${theme.doorBg}54 62%, ${theme.doorBg}18 100%)`,
                borderColor: `${theme.doorBorder}66`,
              }}
              className="backface-hidden pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l"
            >
              <GatePattern motif={theme.motif} color={theme.doorBorder} />
            </motion.div>

            {/* Top & bottom whisper readability scrims — center 3D artwork stays wide open */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
              style={{
                background: `linear-gradient(180deg, ${theme.doorBg}E2 0%, ${theme.doorBg}8A 58%, transparent 100%)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%]"
              style={{
                background: `linear-gradient(0deg, ${theme.doorBg}E6 0%, ${theme.doorBg}92 58%, transparent 100%)`,
              }}
            />

            {/* Floating Editorial Gate Typography & Controls */}
            <motion.div
              initial={{ opacity: 1, y: 0 }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -16, scale: 0.97 }
              }
              transition={{ duration: 0.36 }}
              className="relative z-10 mx-auto flex h-full w-full max-w-[520px] flex-col items-center justify-between px-6 py-10 text-center text-[#FBF7F0] sm:py-12"
            >
              <div>
                <GateCrest motif={theme.motif} color={theme.accentBright} />
                <p
                  className="mt-2.5 text-[10.5px] font-semibold tracking-[0.26em] uppercase"
                  style={{
                    color: theme.accentBright,
                    textShadow: "0 1px 10px rgba(0,0,0,0.7)",
                  }}
                >
                  {theme.kicker}
                </p>
                <p
                  className="mt-2 font-serif text-[42px] leading-[1.03] font-medium italic sm:text-[54px]"
                  style={{ textShadow: "0 4px 18px rgba(0,0,0,0.68)" }}
                >
                  {data.groom.nickName} &amp; {data.bride.nickName}
                </p>
                <p
                  className="mt-1.5 flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase text-[#F2E9DB]"
                  style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
                >
                  <span>{initials}</span>
                  {firstEvent?.date ? (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span>{formatIndonesianDate(firstEvent.date)}</span>
                    </>
                  ) : null}
                </p>
              </div>

              <div className="w-full max-w-[340px] space-y-4">
                <div
                  className="border-y py-3"
                  style={{ borderColor: `${theme.accentBright}55` }}
                >
                  <p
                    className="text-[9.5px] font-medium tracking-[0.24em] uppercase"
                    style={{
                      color: theme.accentBright,
                      textShadow: "0 1px 8px rgba(0,0,0,0.65)",
                    }}
                  >
                    Kepada Yth.
                  </p>
                  <p
                    className="mt-1 font-serif text-[22px] font-medium text-[#FBF7F0]"
                    style={{ textShadow: "0 2px 12px rgba(0,0,0,0.72)" }}
                  >
                    {displayGuest}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInvitation}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border px-6 py-3.5 text-[12px] font-semibold tracking-[0.18em] uppercase shadow-[0_18px_36px_-14px_rgba(0,0,0,0.78)] transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                  style={{
                    backgroundColor: theme.buttonBg,
                    borderColor: theme.accentBright,
                    color: theme.buttonText,
                  }}
                >
                  <DoorOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Undangan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpened(true)}
                  className="cursor-pointer text-[11px] font-medium tracking-[0.08em] text-[#EDE4D8]/85 underline underline-offset-4 transition-colors hover:text-[#FBF7F0]"
                >
                  Lewati animasi pembuka
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
