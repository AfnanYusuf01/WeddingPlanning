"use client";

import type { InvitationQuote } from "@adans/shared";
import { VintageRule } from "../ornaments";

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
      className="border-t border-[#D8C7AE] bg-[#F4ECE0] px-7 py-14 text-center"
    >
      <VintageRule />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#4A3728]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B5A2B]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <VintageRule />
      </div>
    </section>
  );
}
