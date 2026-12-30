"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/** Shared refined editorial expo-out curve — smooth, confident deceleration, zero bounce. */
export const EDITORIAL_EASE: [number, number, number, number] = [
  0.19, 1, 0.22, 1,
];

function canObserveIntersection(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.IntersectionObserver === "function"
  );
}

/**
 * Razor-thin champagne gold reading progress filament mounted under the sticky navbar.
 */
export function ScrollProgressRail() {
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || reduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#E2C17A]/60 via-[#F2DBA9] to-[#7A283A]"
    />
  );
}

/**
 * Mask-based typography entrance — text glides cleanly up from behind an overflow mask.
 */
function ScrollTextMask({
  children,
  delay,
  className,
}: {
  children: ReactNode;
  delay: number;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(outerRef, { once: true, amount: "some" });

  return (
    <div ref={outerRef} className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ y: "102%", opacity: 0.2 }}
        animate={inView ? { y: "0%", opacity: 1 } : { y: "102%", opacity: 0.2 }}
        transition={{ duration: 0.78, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function TextMaskReveal({
  children,
  delay = 0,
  immediate = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(!reduceMotion && (immediate || canObserveIntersection()));
  }, [immediate, reduceMotion]);

  if (!ready) {
    return <div className={className}>{children}</div>;
  }

  if (immediate) {
    return (
      <div className={cn("overflow-hidden", className)}>
        <motion.div
          initial={{ y: "102%", opacity: 0.2 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.78, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  return (
    <ScrollTextMask delay={delay} className={className}>
      {children}
    </ScrollTextMask>
  );
}

/**
 * Hairline divider rule that draws horizontally into place as the section enters view.
 */
export function RuleDraw({
  color = "#E2C17A",
  delay = 0,
  immediate = false,
  className,
}: {
  color?: string;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(!reduceMotion && (immediate || canObserveIntersection()));
  }, [immediate, reduceMotion]);

  if (!ready) {
    return (
      <span
        aria-hidden="true"
        className={cn("block h-px w-full", className)}
        style={{ backgroundColor: color }}
      />
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      {...(immediate
        ? { animate: { scaleX: 1 } }
        : {
            whileInView: { scaleX: 1 },
            viewport: { once: true, amount: 0.4 },
          })}
      transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
      className={cn("block h-px w-full origin-left", className)}
      style={{ backgroundColor: color }}
    />
  );
}

/**
 * Continuous scroll-driven 3D transform plane — ties position, scale, tilt, and opacity
 * directly to scroll progress instead of one-shot fade-ins. Strictly GPU-composited.
 */
export function ScrollScenePlane({
  children,
  yRange,
  xRange,
  scaleRange,
  rotateRange,
  rotateXRange,
  rotateYRange,
  opacityRange,
  offset = ["start end", "end start"],
  className,
}: {
  children: ReactNode;
  yRange?: [number, number];
  xRange?: [number, number];
  scaleRange?: [number, number];
  rotateRange?: [number, number];
  rotateXRange?: [number, number];
  rotateYRange?: [number, number];
  opacityRange?: [number, number];
  offset?: [
    `${"start" | "center" | "end"} ${"start" | "center" | "end" | `${number}%`}`,
    `${"start" | "center" | "end"} ${"start" | "center" | "end" | `${number}%`}`,
  ];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset,
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], yRange ?? [0, 0]);
  const x = useTransform(smooth, [0, 1], xRange ?? [0, 0]);
  const scale = useTransform(smooth, [0, 1], scaleRange ?? [1, 1]);
  const rotate = useTransform(smooth, [0, 1], rotateRange ?? [0, 0]);
  const rotateX = useTransform(smooth, [0, 1], rotateXRange ?? [0, 0]);
  const rotateY = useTransform(smooth, [0, 1], rotateYRange ?? [0, 0]);
  const opacity = useTransform(smooth, [0, 1], opacityRange ?? [1, 1]);

  const active = mounted && !reduceMotion;

  return (
    <div
      ref={ref}
      className={cn(
        (rotateXRange || rotateYRange) && "perspective-1400",
        className
      )}
    >
      <motion.div
        style={
          active
            ? {
                ...(yRange ? { y } : {}),
                ...(xRange ? { x } : {}),
                ...(scaleRange ? { scale } : {}),
                ...(rotateRange ? { rotate } : {}),
                ...(rotateXRange ? { rotateX } : {}),
                ...(rotateYRange ? { rotateY } : {}),
                ...(opacityRange ? { opacity } : {}),
              }
            : undefined
        }
        className={cn("h-full w-full will-change-transform")}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked perspective unfurl — smoothly lifts and flattens a showcase/studio
 * surface from an angled 3D vantage into crisp frontal alignment as it scrolls into view.
 */
export function ScrollPerspectiveUnfurl({
  children,
  fromRotateX = 9,
  fromRotateY = 0,
  fromScale = 0.94,
  fromY = 26,
  className,
}: {
  children: ReactNode;
  fromRotateX?: number;
  fromRotateY?: number;
  fromScale?: number;
  fromY?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 52%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    restDelta: 0.001,
  });

  const rotateX = useTransform(smooth, [0, 1], [fromRotateX, 0]);
  const rotateY = useTransform(smooth, [0, 1], [fromRotateY, 0]);
  const scale = useTransform(smooth, [0, 1], [fromScale, 1]);
  const y = useTransform(smooth, [0, 1], [fromY, 0]);

  const active = mounted && !reduceMotion;

  return (
    <div ref={ref} className={cn("perspective-1400", className)}>
      <motion.div
        style={active ? { rotateX, rotateY, scale, y } : undefined}
        className="w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked image morphing mask — expands a framed cameo crop smoothly into
 * the full composition while the inner photograph settles out of a gentle zoom.
 */
export function ScrollMaskMorph({
  children,
  fromClip = "inset(14% 12% 10% 12% round 160px 160px 14px 14px)",
  toClip = "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
  imageScale = [1.14, 1],
  className,
}: {
  children: ReactNode;
  fromClip?: string;
  toClip?: string;
  imageScale?: [number, number];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 46%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  const clipPath = useTransform(smooth, [0, 1], [fromClip, toClip]);
  const scale = useTransform(smooth, [0, 1], imageScale);

  const active = mounted && !reduceMotion;

  return (
    <div ref={ref} className={cn("overflow-hidden", className)}>
      <motion.div
        style={active ? { clipPath, scale } : undefined}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cinema-scope aperture curtain — smoothly opens a closing widescreen scene from
 * an inset framed window into full-bleed edge-to-edge photography as it scrolls in.
 */
export function ScrollApertureCurtain({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 96%", "start 32%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    restDelta: 0.001,
  });

  const clipPath = useTransform(
    smooth,
    [0, 1],
    ["inset(8% 7% 0% 7% round 28px 28px 0px 0px)", "inset(0% 0% 0% 0% round 0px 0px 0px 0px)"]
  );

  const active = mounted && !reduceMotion;

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        style={active ? { clipPath } : undefined}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Subtle scroll-linked GPU parallax/scale layer — adds depth without hijacking scroll.
 */
export function ScrollParallaxLayer({
  children,
  yRange = [22, -22],
  scaleRange,
  className,
}: {
  children: ReactNode;
  yRange?: [number, number];
  scaleRange?: [number, number];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], yRange);
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    scaleRange ?? [1, 1]
  );

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={
          mounted && !reduceMotion
            ? scaleRange
              ? { y, scale }
              : { y }
            : undefined
        }
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Seamless architectural divider transitioning cleanly between contrasting color bands.
 * Renders a matching bottom bleed strip so subpixel gaps never appear at any DPR/zoom.
 */
export function SectionCurveDivider({
  variant = "arch",
  topColor = "transparent",
  fillColor = "#FAF5EC",
  strokeColor,
  className,
}: {
  variant?: "wave" | "arch" | "dip" | "javanese-crown" | "hairline";
  topColor?: string;
  fillColor: string;
  strokeColor?: string;
  className?: string;
}) {
  if (variant === "hairline") {
    return (
      <div
        aria-hidden="true"
        className={cn("pointer-events-none relative w-full leading-none", className)}
        style={{ backgroundColor: fillColor }}
      >
        <div
          className="h-px w-full"
          style={{
            background: strokeColor
              ? `linear-gradient(90deg, transparent 0%, ${strokeColor} 22%, ${strokeColor} 78%, transparent 100%)`
              : "linear-gradient(90deg, transparent 0%, rgba(226,193,122,0.45) 22%, rgba(226,193,122,0.45) 78%, transparent 100%)",
          }}
        />
      </div>
    );
  }

  const d =
    variant === "dip"
      ? "M0,0 Q720,66 1440,0 L1440,68 L0,68 Z"
      : variant === "javanese-crown"
        ? "M0,68 L0,50 C320,50 540,42 660,20 C692,14 708,10 720,9 C732,10 748,14 780,20 C900,42 1120,50 1440,50 L1440,68 Z"
        : variant === "wave"
          ? "M0,42 Q360,64 720,38 Q1080,12 1440,38 L1440,68 L0,68 Z"
          : "M0,68 L0,46 Q720,2 1440,46 L1440,68 Z";

  const strokeD =
    variant === "dip"
      ? "M0,0 Q720,66 1440,0"
      : variant === "javanese-crown"
        ? "M0,50 C320,50 540,42 660,20 C692,14 708,10 720,9 C732,10 748,14 780,20 C900,42 1120,50 1440,50"
        : variant === "wave"
          ? "M0,42 Q360,64 720,38 Q1080,12 1440,38"
          : "M0,46 Q720,2 1440,46";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative w-full overflow-hidden leading-none",
        className
      )}
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 68"
        preserveAspectRatio="none"
        shapeRendering="geometricPrecision"
        className="block h-[26px] w-full sm:h-[36px] lg:h-[44px]"
      >
        <path d={d} fill={fillColor} />
        {strokeColor ? (
          <path
            d={strokeD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
      </svg>
      <div
        className="-mt-[1px] h-[2px] w-full"
        style={{ backgroundColor: fillColor }}
      />
    </div>
  );
}

/**
 * Scroll-scrubbed horizontal editorial ribbon — glides directly with vertical scroll
 * momentum in alternating directions so every transition band feels physically alive.
 */
export function ScrollVelocityDrift({
  items,
  direction = "left",
  bgColor = "#143328",
  textColor = "#E6C987",
  borderColor = "rgba(230,201,135,0.22)",
  className,
}: {
  items: readonly string[];
  direction?: "left" | "right";
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });
  const x = useTransform(
    smooth,
    [0, 1],
    direction === "left" ? [40, -180] : [-180, 40]
  );

  const repeated = [...items, ...items, ...items];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("relative overflow-hidden border-y py-3.5 select-none", className)}
      style={{
        backgroundColor: bgColor,
        borderColor,
        color: textColor,
      }}
    >
      <motion.div
        style={mounted && !reduceMotion ? { x } : undefined}
        className="flex w-max items-center gap-9 whitespace-nowrap will-change-transform"
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-9 font-editorial text-[11px] font-medium tracking-[0.26em] uppercase"
          >
            <span>{label}</span>
            <span
              className="h-1.5 w-1.5 rotate-45"
              style={{ backgroundColor: textColor, opacity: 0.72 }}
            />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked settling wrapper — smoothly brings cards and editorial blocks into
 * alignment as they cross the lower viewport, reversing fluidly when scrolling back up.
 */
export function ScrollDepthReveal({
  children,
  yFrom = 36,
  xFrom = 0,
  scaleFrom = 0.94,
  rotateXFrom = 0,
  minOpacity = 0.45,
  className,
}: {
  children: ReactNode;
  yFrom?: number;
  xFrom?: number;
  scaleFrom?: number;
  rotateXFrom?: number;
  minOpacity?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 96%", "start 58%"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], [yFrom, 0]);
  const x = useTransform(smooth, [0, 1], [xFrom, 0]);
  const scale = useTransform(smooth, [0, 1], [scaleFrom, 1]);
  const rotateX = useTransform(smooth, [0, 1], [rotateXFrom, 0]);
  const opacity = useTransform(smooth, [0, 1], [minOpacity, 1]);

  const active = mounted && !reduceMotion;

  return (
    <div
      ref={ref}
      className={cn(rotateXFrom !== 0 && "perspective-1200", className)}
    >
      <motion.div
        style={
          active
            ? {
                y,
                ...(xFrom !== 0 ? { x } : {}),
                scale,
                ...(rotateXFrom !== 0 ? { rotateX } : {}),
                opacity,
              }
            : undefined
        }
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked geometric hairline ornament — subtly rotates and drifts vertically
 * with page scroll inside dark or feature bands for quiet spatial depth.
 */
export function ScrollGeometricDial({
  color = "rgba(226,193,122,0.38)",
  size = 68,
  turns = 90,
  className,
}: {
  color?: string;
  size?: number;
  turns?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    restDelta: 0.001,
  });
  const rotate = useTransform(smooth, [0, 1], [0, turns]);
  const y = useTransform(smooth, [0, 1], [18, -22]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        style={mounted && !reduceMotion ? { rotate, y } : undefined}
        className="will-change-transform"
      >
        <rect
          x="18"
          y="18"
          width="44"
          height="44"
          stroke={color}
          strokeWidth="1"
          transform="rotate(45 40 40)"
        />
        <circle cx="40" cy="40" r="24" stroke={color} strokeWidth="0.75" strokeDasharray="3 4" />
        <circle cx="40" cy="40" r="3" fill={color} />
      </motion.svg>
    </div>
  );
}

/**
 * Pure-CSS infinite marquee ribbon showcasing Indonesian wedding themes & capabilities.
 */
export function OrnamentalMarquee({
  items,
  bgColor = "#143328",
  textColor = "#E6C987",
  borderColor = "rgba(230,201,135,0.22)",
}: {
  items: readonly string[];
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
}) {
  const repeated = [...items, ...items];
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y py-3.5 select-none"
      style={{
        backgroundColor: bgColor,
        borderColor,
        color: textColor,
      }}
    >
      <div className="animate-editorial-marquee flex w-max items-center gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-10 font-editorial text-[11px] font-medium tracking-[0.26em] uppercase"
          >
            <span>{label}</span>
            <span
              className="h-1.5 w-1.5 rotate-45"
              style={{ backgroundColor: textColor, opacity: 0.72 }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Directional clip-path reveal — varied entrance choreography instead of generic fade-ups.
 */
export function ClipReveal({
  children,
  mode = "up",
  delay = 0,
  className,
}: {
  children: ReactNode;
  mode?: "up" | "left" | "right" | "arch" | "curtain";
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(canObserveIntersection() && !reduceMotion);
  }, [reduceMotion]);

  const initialClip =
    mode === "left"
      ? "inset(0% 100% 0% 0%)"
      : mode === "right"
        ? "inset(0% 0% 0% 100%)"
        : mode === "arch"
          ? "inset(10% 6% 0% 6% round 120px 120px 0 0)"
          : mode === "curtain"
            ? "inset(0% 14% 0% 14%)"
            : "inset(14% 0% 0% 0%)";

  if (!ready) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: initialClip, opacity: 0.88 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.78, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle directional glide for supporting captions, plaques, and step cards.
 */
export function StaggerSlide({
  children,
  from = "up",
  delay = 0,
  className,
}: {
  children: ReactNode;
  from?: "up" | "left" | "right";
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(canObserveIntersection() && !reduceMotion);
  }, [reduceMotion]);

  if (!ready) {
    return <div className={className}>{children}</div>;
  }

  const offset =
    from === "left" ? { x: -22, y: 0 } : from === "right" ? { x: 22, y: 0 } : { x: 0, y: 18 };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle pointer-tracked magnetic wrapper for primary hero and closing CTAs.
 */
export function MagneticButton({
  children,
  strength = 0.2,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 20 });
  const y = useSpring(rawY, { stiffness: 240, damping: 20 });

  function handleMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    rawX.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    rawY.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  }

  function handleLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: reduceMotion ? 0 : x, y: reduceMotion ? 0 : y }}
      className={cn("inline-flex", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth 3D perspective tilt wrapper giving invitation mockups tactile gallery depth.
 */
export function DepthTiltCard({
  children,
  intensity = 10,
  className,
}: {
  children: ReactNode;
  intensity?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 200, damping: 22 });
  const rotateY = useSpring(rawRy, { stiffness: 200, damping: 22 });

  function handleMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    rawRy.set((px - 0.5) * intensity * 2);
    rawRx.set((0.5 - py) * intensity * 1.4);
  }

  function handleLeave() {
    rawRx.set(0);
    rawRy.set(0);
  }

  return (
    <div
      className={cn("perspective-1200", className)}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
