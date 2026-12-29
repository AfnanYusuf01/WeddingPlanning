"use client";

import type { ConceptId } from "./indonesian-3d-data";

/**
 * Architectural crest & geometric divider motifs tailored to each Indonesian 3D concept.
 * Pure vector geometry — zero text, zero emojis, razor sharp on retina displays.
 */
export function ConceptCrestOrnament({
  conceptId,
  color = "#C59A4D",
  className = "h-10 w-12",
}: {
  conceptId: ConceptId;
  color?: string;
  className?: string;
}) {
  switch (conceptId) {
    case "javanese-royal":
      return (
        <svg aria-hidden="true" viewBox="0 0 80 68" className={className} fill="none">
          <path
            d="M40 4 C34 16 20 29 14 43 C9 55 18 62 40 64 C62 62 71 55 66 43 C60 29 46 16 40 4 Z"
            stroke={color}
            strokeWidth="1.4"
            fill={color}
            fillOpacity="0.1"
          />
          <path
            d="M40 16 C35 26 26 35 22 45 C19 53 26 57 40 58 C54 57 61 53 58 45 C54 35 45 26 40 16 Z"
            stroke={color}
            strokeWidth="1"
            opacity="0.85"
          />
          <line x1="40" y1="16" x2="40" y2="58" stroke={color} strokeWidth="0.9" />
          <path
            d="M40 28 L29 38 M40 28 L51 38 M40 40 L26 49 M40 40 L54 49"
            stroke={color}
            strokeWidth="0.8"
            opacity="0.7"
          />
        </svg>
      );

    case "luxury-muslim":
      return (
        <svg aria-hidden="true" viewBox="0 0 64 64" className={className} fill="none">
          <rect
            x="14"
            y="14"
            width="36"
            height="36"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.08"
          />
          <rect
            x="14"
            y="14"
            width="36"
            height="36"
            transform="rotate(45 32 32)"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.06"
          />
          <circle cx="32" cy="32" r="9" stroke={color} strokeWidth="1" />
          <circle cx="32" cy="32" r="2.5" fill={color} />
        </svg>
      );

    case "nusantara-heritage":
      return (
        <svg aria-hidden="true" viewBox="0 0 96 56" className={className} fill="none">
          <path
            d="M8 38 Q26 32 34 10 Q42 30 48 16 Q54 30 62 10 Q70 32 88 38 L78 46 H18 Z"
            stroke={color}
            strokeWidth="1.4"
            fill={color}
            fillOpacity="0.12"
          />
          <polygon
            points="48,26 60,36 48,46 36,36"
            stroke={color}
            strokeWidth="1"
            fill={color}
            fillOpacity="0.18"
          />
          <line x1="16" y1="50" x2="80" y2="50" stroke={color} strokeWidth="1" opacity="0.7" />
        </svg>
      );

    case "tropical-garden":
      return (
        <svg aria-hidden="true" viewBox="0 0 88 52" className={className} fill="none">
          <path
            d="M44 46 C44 30 34 18 16 14 C24 28 32 36 44 46 Z"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M44 46 C44 30 54 18 72 14 C64 28 56 36 44 46 Z"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M44 46 C40 30 40 16 44 6 C48 16 48 30 44 46 Z"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.18"
          />
          <circle cx="44" cy="46" r="2.2" fill={color} />
        </svg>
      );

    case "modern-luxury":
      return (
        <svg aria-hidden="true" viewBox="0 0 80 56" className={className} fill="none">
          <path d="M12 42 Q28 34 40 12 Q52 34 68 42" stroke={color} strokeWidth="1.3" />
          <path d="M22 44 L40 20 L58 44 Z" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="1" />
          <circle cx="40" cy="8" r="2.5" fill={color} />
          <line x1="16" y1="46" x2="64" y2="46" stroke={color} strokeWidth="1.1" />
        </svg>
      );
  }
}

export function ConceptDivider({
  color = "#C59A4D",
  className = "my-3",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-2 ${className}`}>
      <span className="h-px w-8" style={{ backgroundColor: color, opacity: 0.65 }} />
      <span
        className="h-1.5 w-1.5 rotate-45 border"
        style={{ borderColor: color, backgroundColor: `${color}33` }}
      />
      <span className="h-px w-8" style={{ backgroundColor: color, opacity: 0.65 }} />
    </div>
  );
}

/**
 * Repeating low-opacity SVG lattice rendered onto each hinged 3D opening door panel.
 */
export function DoorPatternOverlay({
  conceptId,
  color,
}: {
  conceptId: ConceptId;
  color: string;
}) {
  const patternId = `door-pattern-${conceptId}`;
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
    >
      <defs>
        {conceptId === "javanese-royal" ? (
          <pattern id={patternId} width="26" height="26" patternUnits="userSpaceOnUse">
            <circle cx="13" cy="13" r="6" fill="none" stroke={color} strokeWidth="0.9" />
            <circle cx="0" cy="0" r="6" fill="none" stroke={color} strokeWidth="0.9" />
            <circle cx="26" cy="0" r="6" fill="none" stroke={color} strokeWidth="0.9" />
            <circle cx="0" cy="26" r="6" fill="none" stroke={color} strokeWidth="0.9" />
            <circle cx="26" cy="26" r="6" fill="none" stroke={color} strokeWidth="0.9" />
          </pattern>
        ) : conceptId === "luxury-muslim" ? (
          <pattern id={patternId} width="32" height="32" patternUnits="userSpaceOnUse">
            <rect x="6" y="6" width="20" height="20" fill="none" stroke={color} strokeWidth="0.8" />
            <rect
              x="6"
              y="6"
              width="20"
              height="20"
              transform="rotate(45 16 16)"
              fill="none"
              stroke={color}
              strokeWidth="0.8"
            />
          </pattern>
        ) : conceptId === "nusantara-heritage" ? (
          <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
            <polygon points="12,1 23,12 12,23 1,12" fill="none" stroke={color} strokeWidth="0.9" />
            <polygon points="12,6 18,12 12,18 6,12" fill="none" stroke={color} strokeWidth="0.6" />
          </pattern>
        ) : (
          <pattern id={patternId} width="34" height="34" patternUnits="userSpaceOnUse">
            <path d="M17 4 C10 14 10 22 17 30 C24 22 24 14 17 4 Z" fill="none" stroke={color} strokeWidth="0.8" />
            <line x1="17" y1="4" x2="17" y2="30" stroke={color} strokeWidth="0.5" />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Floating 3D depth-layer botanical sprigs that break outside the phone bezel edge.
 */
export function FloatingDepthSprig({
  conceptId,
  color,
  className,
}: {
  conceptId: ConceptId;
  color: string;
  className?: string;
}) {
  if (conceptId === "tropical-garden") {
    return (
      <svg aria-hidden="true" viewBox="0 0 110 140" className={className} fill="none">
        <path
          d="M12 132 C34 94 56 54 96 12"
          stroke={color}
          strokeWidth="1.6"
          opacity="0.7"
        />
        <ellipse cx="38" cy="84" rx="18" ry="7" transform="rotate(-38 38 84)" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1" />
        <ellipse cx="64" cy="52" rx="15" ry="6" transform="rotate(-26 64 52)" fill={color} fillOpacity="0.26" stroke={color} strokeWidth="1" />
        <ellipse cx="30" cy="108" rx="14" ry="5.5" transform="rotate(14 30 108)" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 90 120" className={className} fill="none">
      <path d="M10 110 Q40 60 80 10" stroke={color} strokeWidth="1.1" opacity="0.55" />
      <polygon points="44,58 50,64 44,70 38,64" fill={color} fillOpacity="0.24" stroke={color} strokeWidth="0.9" />
      <circle cx="62" cy="34" r="5" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.8" />
      <circle cx="28" cy="84" r="4" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="0.8" />
    </svg>
  );
}
