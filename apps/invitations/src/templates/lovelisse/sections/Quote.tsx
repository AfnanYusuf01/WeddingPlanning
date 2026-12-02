"use client";

import type { InvitationQuote } from "@adans/shared";
import { PearlFloralDivider } from "../ornaments";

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
      className="border-t border-[#E5D5CB] bg-[#F3EAE5]/80 px-7 py-14 text-center"
    >
      <PearlFloralDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#2C1E1E]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D4E4D]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <PearlFloralDivider />
      </div>
    </section>
  );
}
