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
      className="border-t border-[#D8BB83]/40 bg-[#F0F6F7] px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#9E7B3B]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E2A2F]">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#5C6F75]">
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
              sheenColor="rgba(216,187,131,0.32)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#D8BB83]/75 bg-gradient-to-br from-[#1E2A2F] via-[#2A3A41] to-[#141D21] p-5 text-[#FAFEFF] shadow-[0_22px_42px_-20px_rgba(30,42,47,0.55)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#D8BB83] to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#D8BB83]/25"
              />
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EBD6A7]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-4 rounded-xs border border-[#D8BB83]/70 bg-gradient-to-br from-[#EBD6A7]/60 to-[#D8BB83]/30"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#FAFEFF] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#C8D6DA]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BB83]/80 bg-[#FAFEFF]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAFEFF] transition-colors hover:bg-[#D8BB83] hover:text-[#1E2A2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8BB83] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E2A2F]"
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
