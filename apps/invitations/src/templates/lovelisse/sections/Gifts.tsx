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
      className="border-t border-[#E5D5CB] bg-[#F3EAE5]/80 px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#7D4E4D]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C1E1E]">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#6E5352]">
          Doa restu Anda merupakan karunia terindah bagi kami. Apabila hendak
          mengirimkan tanda kasih, dapat melalui rekening berikut:
        </p>
      </div>

      <div className="mt-6 space-y-4">
        {gifts.map((gift, index) => {
          const isCopied = copiedIndex === index;
          return (
            <Tilt3DFrame
              key={`${gift.bankName}-${gift.accountNumber}`}
              intensity={10}
              sheenColor="rgba(255,244,236,0.28)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#C8A27C]/60 bg-gradient-to-br from-[#5B3534] via-[#7D4E4D] to-[#4A2A29] p-5 text-[#FAF5F2] shadow-[0_20px_40px_-20px_rgba(74,42,41,0.55)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#E5C9A8]/85 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#E5C9A8]/20"
              />
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C9A8]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-4 rounded-xs border border-[#E5C9A8]/65 bg-gradient-to-br from-[#FAF5F2]/40 to-[#C8A27C]/35"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-white tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#F3EAE5]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5C9A8]/70 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#FAF5F2] hover:text-[#4A2A29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C9A8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#5B3534]"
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
