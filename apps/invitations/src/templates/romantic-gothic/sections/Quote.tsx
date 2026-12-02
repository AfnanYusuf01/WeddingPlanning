"use client";

import type { InvitationQuote } from "@adans/shared";
import { CrimsonRoseDivider } from "../ornaments";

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
      className="border-t border-[#382832] bg-[#1D181F] px-7 py-14 text-center"
    >
      <CrimsonRoseDivider />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-[#F4ECEB]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D68F86]">
          {quote.source}
        </p>
      ) : null}
      <div className="mt-6">
        <CrimsonRoseDivider />
      </div>
    </section>
  );
}
