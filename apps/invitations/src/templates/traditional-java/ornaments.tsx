"use client";

export function JavaneseGununganCrest({
  className = "mx-auto h-20 w-16 text-[#3B1F0D]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Outer Gunungan Kayon Silhouette */}
      <path
        d="M48 6C42 20 28 34 22 52C16 70 18 86 24 98H72C78 86 80 70 74 52C68 34 54 20 48 6Z"
        fill="#EFE9E4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner Brass Gold Ukiran Frame */}
      <path
        d="M48 16C43 28 32 40 28 55C24 70 25 83 30 92H66C71 83 72 70 68 55C64 40 53 28 48 16Z"
        stroke="#C59B5F"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Central Tree of Life Spine */}
      <path
        d="M48 26V92"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Symmetric Ukiran Branches */}
      <path
        d="M48 44C41 42 36 46 34 52M48 44C55 42 60 46 62 52"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M48 60C39 57 32 62 30 69M48 60C57 57 64 62 66 69"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M48 76C41 74 36 78 35 84M48 76C55 74 60 78 61 84"
        stroke="#C59B5F"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Kraton Gateway Base */}
      <path
        d="M20 98H76M26 104H70M40 98V86C40 82 43.5 79 48 79C52.5 79 56 82 56 86V98"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="48" cy="34" r="2.5" fill="#C59B5F" />
    </svg>
  );
}

export function BatikKawungDivider() {
  return (
    <div
      className="mx-auto flex w-48 items-center justify-center gap-3 text-[#3B1F0D]"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-[#C59B5F]/70" />
      <svg
        viewBox="0 0 64 24"
        fill="none"
        className="h-5 w-14 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        {/* Left & Right Kawung Petals */}
        <ellipse
          cx="18"
          cy="12"
          rx="5"
          ry="3"
          stroke="#C59B5F"
          strokeWidth="1.1"
          fill="#EFE9E4"
        />
        <ellipse
          cx="46"
          cy="12"
          rx="5"
          ry="3"
          stroke="#C59B5F"
          strokeWidth="1.1"
          fill="#EFE9E4"
        />
        {/* Central Four-Petal Kawung Motif */}
        <ellipse
          cx="32"
          cy="7"
          rx="2.6"
          ry="4.2"
          fill="#EFE9E4"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <ellipse
          cx="32"
          cy="17"
          rx="2.6"
          ry="4.2"
          fill="#EFE9E4"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <ellipse
          cx="27"
          cy="12"
          rx="4.2"
          ry="2.6"
          fill="#EFE9E4"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <ellipse
          cx="37"
          cy="12"
          rx="4.2"
          ry="2.6"
          fill="#EFE9E4"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="32" cy="12" r="2.2" fill="#C59B5F" />
      </svg>
      <span className="h-px flex-1 bg-[#C59B5F]/70" />
    </div>
  );
}
