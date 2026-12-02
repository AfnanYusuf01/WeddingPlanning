"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useState } from "react";

function canUseIntersectionObserver(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.IntersectionObserver === "function"
  );
}

function useIsCoarsePointer(): boolean {
  const [isCoarse, setIsCoarse] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mq = window.matchMedia("(pointer: coarse)");
    if (!mq) return;
    setIsCoarse(Boolean(mq.matches));
    const handler = (event: MediaQueryListEvent) => setIsCoarse(event.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  return isCoarse;
}

export interface Tilt3DFrameProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  intensity?: number;
  sheenColor?: string;
}

/**
 * Interactive 3D perspective card for invitation portraits, covers, and digital gift cards.
 * Responds to pointer movement on desktop and uses gentle 3D ambient tilt on mobile touch devices.
 */
export function Tilt3DFrame({
  children,
  className,
  innerClassName,
  intensity = 10,
  sheenColor = "rgba(255,255,255,0.28)",
}: Tilt3DFrameProps) {
  const reduceMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(25);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22 });
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, ${sheenColor}, transparent 68%)`;

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion || isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * intensity * 2);
    rawRotateX.set((0.5 - py) * intensity * 1.5);
    glareX.set(px * 100);
    glareY.set(py * 100);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareX.set(50);
    glareY.set(25);
  }

  return (
    <div
      className={`perspective-1200 ${className ?? ""}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        style={{
          transformStyle: "preserve-3d",
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
        }}
        animate={
          !reduceMotion && isCoarsePointer
            ? { rotateY: [-2.5, 2.5, -2.5], y: [0, -3, 0] }
            : undefined
        }
        transition={
          !reduceMotion && isCoarsePointer
            ? {
                duration: 5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }
            : undefined
        }
        className={`relative preserve-3d ${innerClassName ?? ""}`}
      >
        {children}
        {!reduceMotion ? (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground, transform: "translateZ(14px)" }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-60"
          />
        ) : null}
      </motion.div>
    </div>
  );
}

/**
 * 3D depth scroll-reveal container compatible with SSR and JSDOM test runners.
 */
export function Section3DReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [hasObserver, setHasObserver] = useState(false);

  useEffect(() => {
    setHasObserver(canUseIntersectionObserver());
  }, []);

  const shouldAnimate = !reduceMotion && hasObserver;

  return (
    <motion.div
      initial={shouldAnimate ? { opacity: 0.94, y: 20, rotateX: 5 } : false}
      whileInView={shouldAnimate ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ type: "spring", stiffness: 170, damping: 24 }}
      style={shouldAnimate ? { transformPerspective: 1100 } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PARTICLE_SEEDS = [
  { left: "10%", delay: 0, duration: 9, driftX: 16, size: 10 },
  { left: "26%", delay: 1.8, duration: 11, driftX: -14, size: 8 },
  { left: "48%", delay: 0.9, duration: 10, driftX: 20, size: 11 },
  { left: "70%", delay: 2.4, duration: 12, driftX: -18, size: 9 },
  { left: "86%", delay: 1.1, duration: 9.5, driftX: 12, size: 10 },
] as const;

export function AmbientParticles({
  variant,
}: {
  variant: "minimal" | "vintage" | "botanical";
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {PARTICLE_SEEDS.map((particle, idx) => (
        <motion.span
          key={`${variant}-${idx}`}
          style={{ left: particle.left, top: "-6%" }}
          animate={{
            y: ["0%", "112%"],
            x: [0, particle.driftX, -particle.driftX * 0.5, 0],
            rotateZ: [0, 140, 280],
            rotateX: [0, 180, 360],
            opacity: [0, 0.72, 0.72, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
          className="absolute will-change-transform"
        >
          {variant === "botanical" ? (
            <svg
              width={particle.size + 4}
              height={particle.size + 4}
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M8 1C4.2 3.4 2.6 7.4 4.2 12.2C8.8 11.4 11.8 8 11.8 3.6C10.5 2.4 9.3 1.6 8 1Z"
                fill={idx % 2 === 0 ? "#8BB49A" : "#E5B4BF"}
                fillOpacity="0.65"
              />
            </svg>
          ) : variant === "vintage" ? (
            <span
              style={{ width: particle.size - 2, height: particle.size - 2 }}
              className="block rounded-full bg-[#B88642]/45 shadow-[0_0_8px_rgba(184,134,66,0.45)]"
            />
          ) : (
            <span
              style={{ width: particle.size - 3, height: particle.size - 3 }}
              className="block rotate-45 border border-zinc-400/50 bg-white/70"
            />
          )}
        </motion.span>
      ))}
    </div>
  );
}
