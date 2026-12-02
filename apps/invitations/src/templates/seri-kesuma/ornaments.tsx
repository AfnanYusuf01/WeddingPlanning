"use client";

export function KesumaBloomCrest({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 144 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`mx-auto h-14 w-32 text-[#A05A4F] ${className}`}
    >
      {/* Outer regal songket arches */}
      <path
        d="M12 52C26 52 34 38 46 34C56 30 64 20 72 8C80 20 88 30 98 34C110 38 118 52 132 52"
        stroke="#D4AF37"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M24 54C36 48 44 41 56 39C64 38 68 32 72 22C76 32 80 38 88 39C100 41 108 48 120 54"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Central Kesuma lotus petals */}
      <path
        d="M72 12C66 22 65 34 72 44C79 34 78 22 72 12Z"
        fill="#F2E5DC"
        stroke="#D4AF37"
        strokeWidth="1.25"
      />
      <path
        d="M72 22C62 24 54 32 52 43C61 42 68 38 72 30"
        fill="#FAF3EE"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <path
        d="M72 22C82 24 90 32 92 43C83 42 76 38 72 30"
        fill="#FAF3EE"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Symmetrical Nusantara filigree scrolls */}
      <path
        d="M44 46C35 46 30 40 33 34C36 29 44 31 45 37"
        stroke="#D4AF37"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M100 46C109 46 114 40 111 34C108 29 100 31 99 37"
        stroke="#D4AF37"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Songket diamond jewels & base rail */}
      <path
        d="M72 25L76 31L72 37L68 31L72 25Z"
        fill="#A05A4F"
        stroke="#D4AF37"
        strokeWidth="0.9"
      />
      <path d="M52 51L56 54L52 57L48 54L52 51Z" fill="#D4AF37" />
      <path d="M92 51L96 54L92 57L88 54L92 51Z" fill="#D4AF37" />
      <circle cx="72" cy="8" r="2.2" fill="#D4AF37" />
      <circle cx="72" cy="54" r="2.8" fill="#A05A4F" stroke="#D4AF37" strokeWidth="1" />
      <path
        d="M28 54H66M78 54H116"
        stroke="#D4AF37"
        strokeWidth="0.9"
        strokeOpacity="0.8"
      />
    </svg>
  );
}

export function SongketFiligreeDivider({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`mx-auto flex w-48 items-center justify-center gap-2.5 text-[#A05A4F] ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-[#A05A4F]/65" />
      <svg
        viewBox="0 0 60 22"
        fill="none"
        className="h-5 w-14 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 11H56"
          stroke="#D4AF37"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M30 2L39 11L30 20L21 11L30 2Z"
          fill="#FAF3EE"
          stroke="#D4AF37"
          strokeWidth="1.2"
        />
        <path
          d="M30 5.5L35 11L30 16.5L25 11L30 5.5Z"
          fill="#A05A4F"
        />
        <path
          d="M15 6L20 11L15 16L10 11L15 6Z"
          fill="#F2E5DC"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M45 6L50 11L45 16L40 11L45 6Z"
          fill="#F2E5DC"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="30" cy="11" r="1.8" fill="#FAF3EE" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D4AF37]/80 to-[#A05A4F]/65" />
    </div>
  );
}

export function SongketCornerMedallion({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const positionClass = {
    "top-left": "left-2.5 top-2.5",
    "top-right": "right-2.5 top-2.5 -scale-x-100",
    "bottom-left": "bottom-2.5 left-2.5 -scale-y-100",
    "bottom-right": "bottom-2.5 right-2.5 -scale-x-100 -scale-y-100",
  }[position];

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute h-16 w-16 text-[#A05A4F]/75 ${positionClass}`}
    >
      <path
        d="M8 76V18C8 12.477 12.477 8 18 8H76"
        stroke="#D4AF37"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M16 68V24C16 19.582 19.582 16 24 16H68"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path
        d="M24 24L34 20L30 30L20 34L24 24Z"
        fill="#F2E5DC"
        stroke="#D4AF37"
        strokeWidth="1.1"
      />
      <circle cx="27" cy="27" r="2.2" fill="#A05A4F" />
      <path
        d="M42 16L46 12L50 16L46 20L42 16Z"
        fill="#D4AF37"
        fillOpacity="0.8"
      />
      <path
        d="M16 42L20 46L16 50L12 46L16 42Z"
        fill="#D4AF37"
        fillOpacity="0.8"
      />
    </svg>
  );
}
