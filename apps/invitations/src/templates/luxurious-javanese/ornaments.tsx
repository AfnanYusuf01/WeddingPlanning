"use client";

export function RoyalPendopoCrest({
  className = "mx-auto h-16 w-20 text-[#9E7B3B]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 112 88"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Royal Joglo / Pendopo Tiered Roof */}
      <path
        d="M56 8L68 24C77 30 88 35 100 38H12C24 35 35 30 44 24L56 8Z"
        fill="#FAFEFF"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M56 15L64 26C71 31 80 34 88 36H24C32 34 41 31 48 26L56 15Z"
        stroke="#D8BB83"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Kraton Crown Jewel & Finial */}
      <circle cx="56" cy="8" r="2.5" fill="#D8BB83" stroke="currentColor" strokeWidth="1" />
      <circle cx="56" cy="27" r="2" fill="currentColor" />
      {/* Pendopo Pillars & Royal Archway */}
      <path
        d="M22 38V74M34 38V74M78 38V74M90 38V74"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M40 74V54C40 45.5 47.2 39 56 39C64.8 39 72 45.5 72 54V74"
        fill="#F0F6F7"
        stroke="#D8BB83"
        strokeWidth="1.3"
      />
      {/* Stepped Porcelain Plinth */}
      <path
        d="M14 74H98M18 79H94"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoldenTruntumDivider() {
  return (
    <div
      className="mx-auto flex w-48 items-center justify-center gap-3 text-[#9E7B3B]"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-[#D8BB83]/80" />
      <svg
        viewBox="0 0 64 24"
        fill="none"
        className="h-5 w-14 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        {/* Flanking Diamond Buds */}
        <path
          d="M14 12L18 9L22 12L18 15L14 12Z"
          fill="#FAFEFF"
          stroke="#D8BB83"
          strokeWidth="1.1"
        />
        <path
          d="M42 12L46 9L50 12L46 15L42 12Z"
          fill="#FAFEFF"
          stroke="#D8BB83"
          strokeWidth="1.1"
        />
        {/* Central Truntum Eight-Point Star Blossom */}
        <path
          d="M32 4L34.2 9.8L40 12L34.2 14.2L32 20L29.8 14.2L24 12L29.8 9.8L32 4Z"
          fill="#FAFEFF"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="12" r="2.1" fill="#D8BB83" />
      </svg>
      <span className="h-px flex-1 bg-[#D8BB83]/80" />
    </div>
  );
}
