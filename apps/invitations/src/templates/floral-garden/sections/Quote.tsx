"use client";

import type { InvitationQuote } from "@adans/shared";
import { BotanicalLeafDivider } from "../ornaments";

interface QuoteSectionProps {
  quote?: InvitationQuote;
}

export function QuoteSection({ quote }: QuoteSectionProps) {
  if (!quote?.text) {
    return null;
  }

  return (
    <section
      id="quote-section"
      aria-label="Kutipan Pernikahan"
      className="border-t border-[#D7E6DC] bg-[#E2EDE6]/70 px-7 py-14 text-center"
    >
      <BotanicalLeafDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#1B3429]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2D5A47]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <BotanicalLeafDivider />
      </div>
    </section>
  );
}
