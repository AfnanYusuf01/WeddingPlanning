"use client";

import type { InvitationGiftAccount } from "@adans/shared";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { CrimsonRoseDivider } from "../ornaments";

interface GiftsSectionProps {
  gifts: InvitationGiftAccount[];
}

export function GiftsSection({ gifts }: GiftsSectionProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  if (gifts.length === 0) {
    return null;
  }

  async function handleCopyAccount(accountNumber: string, index: number) {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(accountNumber);
    }
    setCopiedIndex(index);
    window.setTimeout(() => {
      setCopiedIndex((current) => (current === index ? null : current));
    }, 2000);
  }

  return (
    <section
      id="gifts-section"
      aria-label="Amplop Digital"
      className="border-t border-[#382832] bg-[#1D181F] px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#D68F86]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F4ECEB]">
          Amplop Digital
        </h2>
        <div className="mt-3">
          <CrimsonRoseDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#C4B2B0]">
          Doa restu Anda merupakan karunia terindah. Bagi yang ingin memberikan
          tanda kasih secara digital, dapat melalui rekening berikut:
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {gifts.map((gift, index) => {
          const isCopied = copiedIndex === index;
          return (
            <Tilt3DFrame
              key={`${gift.bankName}-${gift.accountNumber}`}
              intensity={10}
              sheenColor="rgba(158,42,59,0.34)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#A05A4F]/65 bg-gradient-to-br from-[#141115] via-[#2B1721] to-[#4A1725] p-5 text-[#F4ECEB] shadow-[0_24px_48px_-18px_rgba(0,0,0,0.85)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#D68F86]/90 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#D68F86]/25"
              />
              <svg
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
                focusable="false"
                className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 text-[#D68F86]/15"
              >
                <path
                  d="M60 10C78 26 94 42 104 110H16C26 42 42 26 60 10Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle
                  cx="60"
                  cy="62"
                  r="18"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M60 44L68 62L60 80L52 62L60 44Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
              </svg>
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6ABA3]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-3 w-4.5 rounded-xs border border-[#E6ABA3]/70 bg-gradient-to-br from-[#D68F86]/45 to-[#9E2A3B]/35"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#F4ECEB] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#C4B2B0]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D68F86]/70 bg-[#8B2635]/85 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F4ECEB] transition-colors hover:bg-[#9E2A3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D181F]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Salin Rekening</span>
                    </>
                  )}
                </button>
              </div>
            </Tilt3DFrame>
          );
        })}
      </div>
    </section>
  );
}
