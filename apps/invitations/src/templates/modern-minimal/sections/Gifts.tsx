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
      className="border-t border-zinc-200 bg-zinc-50/70 px-6 py-14"
    >
      <div className="text-center">
        <Gift
          className="mx-auto h-5 w-5 text-zinc-500"
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <h2 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Amplop Digital
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600">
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
              className="border border-zinc-200 bg-white p-4"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                {gift.bankName}
              </p>
              <p className="mt-1.5 font-serif text-2xl font-semibold tracking-wider text-zinc-900 tabular-nums">
                {gift.accountNumber}
              </p>
              <p className="mt-0.5 text-xs text-zinc-600">
                a.n. {gift.accountHolder}
              </p>
              <button
                type="button"
                onClick={() => handleCopyAccount(gift.accountNumber, index)}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 border border-zinc-900 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-900 transition-colors hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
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
