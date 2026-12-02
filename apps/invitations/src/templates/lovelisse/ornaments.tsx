"use client";

export function LovelisseRibbonCrest() {
  return (
    <svg
      viewBox="0 0 120 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className="mx-auto h-8 w-28 text-[#7D4E4D]"
    >
      <path
        d="M12 20H46"
        stroke="#C8A27C"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M74 20H108"
        stroke="#C8A27C"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M60 8C53 12 49 17 49 21C49 26 54 31 60 33C66 31 71 26 71 21C71 17 67 12 60 8Z"
        fill="#F3EAE5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="60" cy="20" r="3.5" fill="#C8A27C" />
    </svg>
  );
}

export function PearlFloralDivider() {
  return (
    <div
      className="mx-auto flex w-48 items-center justify-center gap-2.5 text-[#7D4E4D]"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-[#E5D5CB]" />
      <svg
        viewBox="0 0 44 20"
        fill="none"
        className="h-4 w-10 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M4 10H40"
          stroke="#C8A27C"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="15" cy="10" r="2.2" fill="#E5D5CB" stroke="#7D4E4D" strokeWidth="1" />
        <circle cx="22" cy="10" r="3.2" fill="#FAF5F2" stroke="#C8A27C" strokeWidth="1.2" />
        <circle cx="29" cy="10" r="2.2" fill="#E5D5CB" stroke="#7D4E4D" strokeWidth="1" />
      </svg>
      <span className="h-px flex-1 bg-[#E5D5CB]" />
    </div>
  );
}
