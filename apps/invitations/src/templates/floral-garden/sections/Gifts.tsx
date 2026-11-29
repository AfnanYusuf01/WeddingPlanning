"use client";

import type { InvitationGiftAccount } from "@adans/shared";
import { Check, Copy, Gift } from "lucide-react";
import { useState } from "react";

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

      <div className="mt-6 space-y-3">
        {gifts.map((gift, index) => {
          const isCopied = copiedIndex === index;
          return (
            <div
              key={`${gift.bankName}-${gift.accountNumber}`}
              className="rounded-2xl border border-[#C4D9CB] bg-white p-4 shadow-xs"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D5A47]">
                {gift.bankName}
              </p>
              <p className="mt-1.5 font-serif text-2xl font-semibold tracking-wider text-[#1B3429] tabular-nums">
                {gift.accountNumber}
              </p>
              <p className="mt-0.5 text-xs text-[#3F5D4F]">
                a.n. {gift.accountHolder}
              </p>
              <button
                type="button"
                onClick={() => handleCopyAccount(gift.accountNumber, index)}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#2D5A47] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2D5A47] transition-colors hover:bg-[#2D5A47] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47] focus-visible:ring-offset-2"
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
          );
        })}
      </div>
    </section>
  );
}
