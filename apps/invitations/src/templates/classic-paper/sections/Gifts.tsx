"use client";

import type { InvitationGiftAccount } from "@adans/shared";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { Tilt3DFrame } from "@/lib/motion-3d";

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
      className="border-t border-[#D8C7AE] bg-[#F4ECE0] px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#8B5A2B]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A3728]">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#624B38]">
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
              sheenColor="rgba(212,175,55,0.24)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#C9A654]/60 bg-gradient-to-br from-[#5C3D21] via-[#7A532E] to-[#3E2814] p-5 text-[#FAF5EC] shadow-[0_20px_40px_-20px_rgba(74,55,40,0.55)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#F3D78B]/80 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#FAF5EC]/25"
              />
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3D78B]">
                    {gift.bankName}
                  </p>
                  <svg
                    aria-hidden="true"
                    width="24"
                    height="18"
                    viewBox="0 0 24 18"
                    fill="none"
                    className="text-[#F3D78B]/85"
                  >
                    <rect
                      x="0.75"
                      y="0.75"
                      width="22.5"
                      height="16.5"
                      rx="3"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      fill="rgba(243,215,139,0.16)"
                    />
                    <path
                      d="M8 1V17M16 1V17M1 9H23"
                      stroke="currentColor"
                      strokeWidth="0.9"
                      strokeOpacity="0.55"
                    />
                  </svg>
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#FAF5EC] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#E8D9C3]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F3D78B]/65 bg-[#FAF5EC]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF5EC] transition-colors hover:bg-[#F3D78B] hover:text-[#3E2814] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D78B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4A3728]"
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
