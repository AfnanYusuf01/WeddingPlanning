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
import { cn } from "@/lib/utils";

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
    setIsCoarse(mq.matches);
    const handler = (event: MediaQueryListEvent) => setIsCoarse(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isCoarse;
}

export interface WiseTilt3DCardProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  intensity?: number;
  ambientFloat?: boolean;
}

/**
 * Interactive 3D perspective card inspired by Wise.com 3D hardware showcases.
 * Tracks desktop pointer for spring rotateX/Y tilt + glare, and switches cleanly to
 * ambient 3D floating oscillation on mobile touch devices.
 */
export function WiseTilt3DCard({
  children,
  className,
  innerClassName,
  intensity = 10,
  ambientFloat = true,
}: WiseTilt3DCardProps) {
  const reduceMotion = useReducedMotion();
  const isCoarsePointer = useIsCoarsePointer();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const rotateX = useSpring(rawRotateX, { stiffness: 210, damping: 20 });
  const rotateY = useSpring(rawRotateY, { stiffness: 210, damping: 20 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.34), rgba(244,114,182,0.14) 42%, transparent 72%)`;

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion || isCoarsePointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rawRotateY.set((px - 0.5) * intensity * 2);
    rawRotateX.set((0.5 - py) * intensity * 1.6);
    glareX.set(px * 100);
    glareY.set(py * 100);
  }

  function handlePointerLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    glareX.set(50);
    glareY.set(30);
  }

  return (
    <div
      className={cn("perspective-1200", className)}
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
          !reduceMotion && (isCoarsePointer || ambientFloat)
            ? {
                y: [0, -5, 0],
                rotateZ: isCoarsePointer ? [-0.6, 0.6, -0.6] : 0,
              }
            : undefined
        }
        transition={
          !reduceMotion && (isCoarsePointer || ambientFloat)
            ? {
                duration: 5.2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }
            : undefined
        }
        className={cn("relative preserve-3d", innerClassName)}
      >
        {children}
        {!reduceMotion ? (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground, transform: "translateZ(18px)" }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-65 mix-blend-overlay"
          />
        ) : null}
      </motion.div>
    </div>
  );
}

export interface WiseScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Scroll-driven 3D entrance wrapper safe in SSR and JSDOM unit tests without IntersectionObserver.
 */
export function WiseScrollReveal({
  children,
  className,
  delay = 0,
}: WiseScrollRevealProps) {
  const reduceMotion = useReducedMotion();
  const [hasObserver, setHasObserver] = useState(false);

  useEffect(() => {
    setHasObserver(canUseIntersectionObserver());
  }, []);

  if (reduceMotion || !hasObserver) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.96, y: 18, rotateX: 4 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: "spring",
        stiffness: 180,
        damping: 24,
        delay,
      }}
      style={{ transformPerspective: 1100 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const CITY_ORBIT_NODES = [
  { city: "Jakarta", top: "18%", left: "20%", delay: 0 },
  { city: "Bandung", top: "42%", left: "72%", delay: 0.5 },
  { city: "Yogyakarta", top: "68%", left: "26%", delay: 1 },
  { city: "Bali", top: "56%", left: "78%", delay: 1.5 },
] as const;

/**
 * Wise-inspired 3D rotating distribution globe illustrating nationwide guest link sharing.
 */
export function WiseGlobe3DBadge({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "perspective-1200 relative flex h-28 w-28 shrink-0 items-center justify-center sm:h-32 sm:w-32",
        className
      )}
    >
      <div className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#8EE8B6]/35 to-[#F472B6]/30 blur-xl" />

      <div className="preserve-3d relative h-24 w-24 rounded-full border-2 border-[#133A27]/25 bg-gradient-to-br from-[#133A27] via-[#1B4D35] to-[#101C15] shadow-[0_14px_30px_-10px_rgba(19,58,39,0.45),inset_0_-8px_16px_rgba(0,0,0,0.4)] sm:h-28 sm:w-28">
        <motion.div
          animate={reduceMotion ? undefined : { rotateY: 360 }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 14,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="absolute inset-2 rounded-full border border-[#F9A8D4]/45"
        >
          <div
            style={{ transform: "rotateY(60deg)" }}
            className="absolute inset-0 rounded-full border border-dashed border-[#8EE8B6]/45"
          />
          <div
            style={{ transform: "rotateY(120deg)" }}
            className="absolute inset-0 rounded-full border border-[#F9A8D4]/30"
          />
        </motion.div>

        <motion.div
          animate={reduceMotion ? undefined : { rotateZ: [0, 360] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 20,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }
          }
          className="absolute inset-0 rounded-full border-t-2 border-r border-[#F9A8D4]"
        />

        <div className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-[#8EE8B6]/40" />

        {CITY_ORBIT_NODES.map((node) => (
          <motion.span
            key={node.city}
            style={{ top: node.top, left: node.left }}
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.45, 1], opacity: [0.75, 1, 0.75] }
            }
            transition={
              reduceMotion
                ? undefined
                : {
                    duration: 2.6,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: node.delay,
                  }
            }
            className="absolute h-2 w-2 rounded-full bg-[#F9A8D4] shadow-[0_0_8px_#F472B6]"
          />
        ))}

        <div className="absolute right-0 -bottom-2 left-0 mx-auto w-fit rounded-full border border-[#133A27] bg-[#FCE7F0] px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-[#9D174D] uppercase shadow-sm">
          3D Live
        </div>
      </div>
    </div>
  );
}
