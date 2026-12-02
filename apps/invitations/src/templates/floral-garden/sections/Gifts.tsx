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
      className="border-t border-[#D7E6DC] bg-[#E2EDE6]/70 px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#2D5A47]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1B3429]">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#3F5D4F]">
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
              sheenColor="rgba(212,175,55,0.2)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#1B3429] via-[#24493A] to-[#14271F] p-5 text-[#F7FAF8] shadow-[0_20px_40px_-20px_rgba(27,52,41,0.55)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#E9D18B]/80 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#D4AF37]/20"
              />
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9D18B]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-4 rounded-xs border border-[#E9D18B]/60 bg-gradient-to-br from-[#F4E3AE]/50 to-[#D4AF37]/30"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#F7FAF8] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#C4D9CB]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E9D18B]/65 bg-[#F7FAF8]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F7FAF8] transition-colors hover:bg-[#E9D18B] hover:text-[#1B3429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9D18B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1B3429]"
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
