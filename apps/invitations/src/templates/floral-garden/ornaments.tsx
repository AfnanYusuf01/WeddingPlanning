"use client";

export function BotanicalCornerSprig({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const positionClass = {
    "top-left": "left-2 top-2",
    "top-right": "right-2 top-2 -scale-x-100",
    "bottom-left": "bottom-2 left-2 -scale-y-100",
    "bottom-right": "bottom-2 right-2 -scale-x-100 -scale-y-100",
  }[position];

  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute h-16 w-16 text-[#2D5A47]/70 ${positionClass}`}
    >
      <path
        d="M12 80C14 48 34 22 72 14"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M22 58C10 52 8 38 18 32C26 38 28 50 22 58Z"
        fill="#E2EDE6"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M36 39C28 28 32 16 44 15C48 25 44 35 36 39Z"
        fill="#E2EDE6"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M30 48C42 46 52 54 50 64C40 64 31 57 30 48Z"
        fill="#E2EDE6"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <circle cx="60" cy="22" r="4" fill="#D9B2BA" stroke="#9E626E" strokeWidth="1" />
      <circle cx="72" cy="14" r="2.5" fill="#2D5A47" />
    </svg>
  );
}

export function BotanicalLeafDivider() {
  return (
    <div
      className="mx-auto flex w-44 items-center justify-center gap-2.5 text-[#2D5A47]"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-[#C4D9CB]" />
      <svg
        viewBox="0 0 48 20"
        fill="none"
        className="h-4 w-10 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 10H44"
          stroke="#7DA38E"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M18 10C14 5 9 4 7 7C9 10 14 11 18 10Z"
          fill="#E2EDE6"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M30 10C34 5 39 4 41 7C39 10 34 11 30 10Z"
          fill="#E2EDE6"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="24" cy="10" r="3" fill="#D9B2BA" stroke="#2D5A47" strokeWidth="1" />
      </svg>
      <span className="h-px flex-1 bg-[#C4D9CB]" />
    </div>
  );
}
