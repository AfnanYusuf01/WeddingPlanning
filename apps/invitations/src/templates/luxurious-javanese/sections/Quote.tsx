"use client";

import type { InvitationQuote } from "@adans/shared";
import { GoldenTruntumDivider } from "../ornaments";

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
      className="border-t border-[#D8BB83]/40 bg-[#F0F6F7] px-7 py-14 text-center"
    >
      <GoldenTruntumDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#1E2A2F]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#82622B]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <GoldenTruntumDivider />
      </div>
    </section>
  );
}
