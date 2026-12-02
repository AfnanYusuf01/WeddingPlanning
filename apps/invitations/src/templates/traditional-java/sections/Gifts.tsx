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
      className="border-t border-[#C59B5F]/45 bg-[#D8CFC9]/65 px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-[#3B1F0D]"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#3B1F0D]">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#5A574E]">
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
              sheenColor="rgba(197,155,95,0.28)"
              innerClassName="relative overflow-hidden rounded-2xl border border-[#C59B5F]/65 bg-gradient-to-br from-[#2B1508] via-[#3B1F0D] to-[#210F05] p-5 text-[#EFE9E4] shadow-[0_22px_42px_-20px_rgba(59,31,13,0.62)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#C59B5F]/90 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border border-[#C59B5F]/25"
              />
              <div
                style={{ transform: "translateZ(20px)" }}
                className="relative z-10"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E6C792]">
                    {gift.bankName}
                  </p>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-4 rounded-xs border border-[#C59B5F]/70 bg-gradient-to-br from-[#E6C792]/55 to-[#C59B5F]/30"
                  />
                </div>
                <p className="mt-2 font-serif text-2xl font-semibold tracking-wider text-[#FAF6F2] tabular-nums">
                  {gift.accountNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#D8CFC9]">
                  a.n. {gift.accountHolder}
                </p>
                <button
                  type="button"
                  onClick={() => handleCopyAccount(gift.accountNumber, index)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C59B5F]/75 bg-[#EFE9E4]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF6F2] transition-colors hover:bg-[#C59B5F] hover:text-[#210F05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B5F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3B1F0D]"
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
