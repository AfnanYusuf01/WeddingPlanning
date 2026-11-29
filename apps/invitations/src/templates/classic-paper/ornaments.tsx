"use client";

export function DeckleEdgeStrip({
  flip = false,
  fill = "#FAF5EC",
}: {
  flip?: boolean;
  fill?: string;
}) {
  return (
    <svg
      viewBox="0 0 430 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={`block h-3.5 w-full ${flip ? "rotate-180" : ""}`}
    >
      <path
        d="M0 14V6L18 2L35 8L54 3L74 9L96 2L118 7L140 1L162 8L185 3L208 9L232 2L254 8L276 3L299 8L322 2L345 7L368 2L390 8L412 3L430 7V14H0Z"
        fill={fill}
      />
    </svg>
  );
}

export function VintageRule() {
  return (
    <div
      className="mx-auto flex w-36 items-center justify-center gap-2 text-[#8B5A2B]"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-[#C9B292]" />
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M12 3L15.5 12L12 21L8.5 12L12 3Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-[#C9B292]" />
    </div>
  );
}

export function WaxSealCrest({ initials }: { initials: string }) {
  return (
    <span className="relative inline-flex h-16 w-16 items-center justify-center">
      <svg
        viewBox="0 0 80 80"
        className="h-full w-full drop-shadow-sm"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M40 4C46 4 50 8 56 8C62 8 66 13 70 18C74 23 76 29 75 35C74 41 77 47 74 53C71 59 66 63 61 67C56 71 49 75 42 74C35 73 29 76 23 72C17 68 13 63 10 57C7 51 5 45 7 38C9 31 6 24 11 19C16 14 21 9 27 8C33 7 35 4 40 4Z"
          fill="#7D2921"
          stroke="#8B5A2B"
          strokeWidth="1.8"
        />
        <circle
          cx="40"
          cy="40"
          r="25"
          fill="none"
          stroke="#C89B54"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
        <circle
          cx="40"
          cy="40"
          r="21"
          fill="#6B2019"
          stroke="#A8793E"
          strokeWidth="1"
        />
      </svg>
      <span className="pointer-events-none absolute font-serif text-sm font-semibold italic tracking-wider text-[#FAF5EC]">
        {initials}
      </span>
    </span>
  );
}
