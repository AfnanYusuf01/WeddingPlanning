"use client";

import type { InvitationData } from "@adans/shared";
import { ArrowDown } from "lucide-react";

interface CoverSectionProps {
  data: InvitationData;
  guestName?: string;
  nextSectionHref: string;
}

function formatEditorialDate(isoDate?: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function CoverSection({
  data,
  guestName,
  nextSectionHref,
}: CoverSectionProps) {
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";

  return (
    <section
      aria-label="Sampul Undangan"
      className="relative flex min-h-[88dvh] flex-col justify-between bg-white px-6 py-10 text-center"
    >
      <div className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
          The Wedding Of
        </p>
        <div className="mx-auto h-px w-14 bg-zinc-300" aria-hidden="true" />
      </div>

      <div className="my-8 space-y-6">
        {data.coverImageUrl ? (
          <div className="mx-auto w-52 overflow-hidden rounded-t-full border border-zinc-200 bg-zinc-50 p-2">
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div className="space-y-2">
          <h1 className="font-serif text-5xl font-medium tracking-tight text-zinc-900">
            {data.groom.nickName}{" "}
            <span className="font-script text-4xl font-normal text-zinc-500">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500 tabular-nums">
              {formatEditorialDate(firstEvent.date)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-5">
        <div className="mx-auto max-w-xs border border-zinc-200 bg-zinc-50/80 px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-zinc-900">
            {displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di
            hari bahagia kami.
          </p>
        </div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 border border-zinc-900 bg-zinc-900 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          <span>Buka Undangan</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
