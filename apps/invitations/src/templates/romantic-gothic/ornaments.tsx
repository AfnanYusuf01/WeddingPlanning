"use client";

export function GothicCathedralArchCrest({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 148 72"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`mx-auto h-16 w-32 text-[#C4B2B0] ${className}`}
    >
      {/* Outer pointed gothic lancet arch */}
      <path
        d="M14 62C18 38 40 20 74 6C108 20 130 38 134 62"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M26 62C30 42 48 27 74 16C100 27 118 42 122 62"
        stroke="#A05A4F"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Cathedral trefoil & rose-window tracery */}
      <circle
        cx="74"
        cy="38"
        r="11"
        fill="#261C24"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <circle
        cx="74"
        cy="38"
        r="6.5"
        stroke="#9E2A3B"
        strokeWidth="1.1"
        strokeDasharray="2 2"
      />
      <path
        d="M74 29L77.5 38L74 47L70.5 38L74 29Z"
        fill="#9E2A3B"
        stroke="#D68F86"
        strokeWidth="0.8"
      />
      <path
        d="M65 38L74 34.5L83 38L74 41.5L65 38Z"
        fill="#9E2A3B"
        fillOpacity="0.8"
      />
      <circle cx="74" cy="38" r="2" fill="#F4ECEB" />
      {/* Side gothic spires & filigree finials */}
      <path
        d="M44 58C44 48 51 42 58 42M104 58C104 48 97 42 90 42"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.75"
        strokeLinecap="round"
      />
      <path d="M74 2L77 8L74 13L71 8L74 2Z" fill="#D68F86" />
      <path d="M38 56L41 61L38 66L35 61L38 56Z" fill="#9E2A3B" />
      <path d="M110 56L113 61L110 66L107 61L110 56Z" fill="#9E2A3B" />
      {/* Base gothic rail */}
      <path
        d="M18 62H64M84 62H130"
        stroke="#A05A4F"
        strokeWidth="1"
        strokeOpacity="0.8"
      />
      <circle cx="74" cy="62" r="2.5" fill="#9E2A3B" stroke="#C4B2B0" strokeWidth="0.9" />
    </svg>
  );
}

export function CrimsonRoseDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`mx-auto flex w-48 items-center justify-center gap-2.5 text-[#C4B2B0] ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#A05A4F]/70 to-[#C4B2B0]/70" />
      <svg
        viewBox="0 0 64 24"
        fill="none"
        className="h-5 w-16 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 12H60"
          stroke="#A05A4F"
          strokeWidth="1"
          strokeLinecap="round"
        />
        {/* Thorned filigree leaves */}
        <path
          d="M19 12C15 7 10 6 7 9C10 12 15 13 19 12Z"
          fill="#261C24"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M45 12C49 7 54 6 57 9C54 12 49 13 45 12Z"
          fill="#261C24"
          stroke="currentColor"
          strokeWidth="1"
        />
        {/* Stylized crimson gothic rose medallion */}
        <circle
          cx="32"
          cy="12"
          r="7.5"
          fill="#261C24"
          stroke="#D68F86"
          strokeWidth="1.1"
        />
        <path
          d="M32 6.5C35 8.5 36.5 11.5 34.5 14.5C32.5 16.5 29.5 16.5 28.5 13.5C27.5 10.5 30 8.5 32 6.5Z"
          fill="#9E2A3B"
          stroke="#F4ECEB"
          strokeWidth="0.7"
        />
        <circle cx="32" cy="12" r="1.8" fill="#F4ECEB" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#A05A4F]/70 to-[#C4B2B0]/70" />
    </div>
  );
}

export function GothicCornerTracery({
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
      className={`pointer-events-none absolute h-16 w-16 text-[#C4B2B0]/55 ${positionClass}`}
    >
      <path
        d="M8 76V12L12 8H76"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M16 64V26C16 20 20 16 26 16H64"
        stroke="#A05A4F"
        strokeWidth="1"
        strokeOpacity="0.8"
      />
      <path
        d="M16 32C24 28 28 24 32 16"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M23 23L29 21L27 27L21 29L23 23Z"
        fill="#9E2A3B"
        stroke="#D68F86"
        strokeWidth="0.9"
      />
      <circle cx="44" cy="16" r="1.8" fill="#D68F86" />
      <circle cx="16" cy="44" r="1.8" fill="#D68F86" />
    </svg>
  );
}
