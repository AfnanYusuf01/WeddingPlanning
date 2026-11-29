"use client";

import type { InvitationQuote } from "@adans/shared";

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
      className="border-t border-zinc-200 bg-zinc-50/70 px-7 py-14 text-center"
    >
      <div className="mx-auto h-px w-12 bg-zinc-300" aria-hidden="true" />
      <blockquote className="mt-6 font-serif text-xl italic leading-relaxed text-zinc-800">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      {quote.source ? (
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          {quote.source}
        </p>
      ) : null}
      <div className="mx-auto mt-6 h-px w-12 bg-zinc-300" aria-hidden="true" />
    </section>
  );
}
