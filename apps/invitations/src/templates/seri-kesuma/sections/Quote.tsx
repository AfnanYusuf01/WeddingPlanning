"use client";

import type { InvitationQuote } from "@adans/shared";
import { SongketFiligreeDivider } from "../ornaments";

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
      className="border-t border-[#DEC5B8] bg-[#F2E5DC]/85 px-7 py-14 text-center"
    >
      <SongketFiligreeDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#4A221D]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8F4A40]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <SongketFiligreeDivider />
      </div>
    </section>
  );
}
