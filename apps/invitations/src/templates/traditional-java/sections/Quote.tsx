"use client";

import type { InvitationQuote } from "@adans/shared";
import { BatikKawungDivider } from "../ornaments";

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
      className="border-t border-[#C59B5F]/45 bg-[#D8CFC9]/65 px-7 py-14 text-center"
    >
      <BatikKawungDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#3B1F0D]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5A574E]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <BatikKawungDivider />
      </div>
    </section>
  );
}
