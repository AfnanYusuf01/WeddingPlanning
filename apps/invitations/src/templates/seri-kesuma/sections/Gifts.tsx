"use client";

import type { InvitationGiftAccount } from "@adans/shared";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { SongketFiligreeDivider } from "../ornaments";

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
      className="border-t border-[#DEC5B8] bg-[#F2E5DC]/85 px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#A05A4F]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A221D]">
          Amplop Digital
        </h2>
        <div className="mt-3">
          <SongketFiligreeDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#6B3B34]">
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
              sheenColor="rgba(212,175,55,0.28)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-br from-[#4A221D] via-[#7A3931] to-[#3B1814] p-5 text-[#FAF3EE] shadow-[0_22px_44px_-20px_rgba(74,34,29,0.62)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#F0D68A]/85 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#D4AF37]/25"
              />
              <svg
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
                focusable="false"
                className="pointer-events-none absolute -right-4 -bottom-4 h-28 w-28 text-[#D4AF37]/15"
              >
                <path
                  d="M60 8L112 60L60 112L8 60L60 8Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M60 26L94 60L60 94L26 60L60 26Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <circle cx="60" cy="60" r="10" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F0D68A]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-3 w-4.5 rounded-xs border border-[#F0D68A]/70 bg-gradient-to-br from-[#F5E0A3]/55 to-[#D4AF37]/30"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#FAF3EE] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#EAD6CA]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F0D68A]/70 bg-[#FAF3EE]/12 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF3EE] transition-colors hover:bg-[#D4AF37] hover:text-[#4A221D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0D68A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#4A221D]"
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
