"use client";

import type { InvitationData } from "@adans/shared";
import { ArrowDown } from "lucide-react";
import {
  formatIndonesianDate,
  getCoupleInitials,
} from "@/lib/template-helpers";
import { BotanicalCornerSprig, BotanicalLeafDivider } from "../ornaments";

interface CoverSectionProps {
  data: InvitationData;
  guestName?: string;
  nextSectionHref: string;
}

export function CoverSection({
  data,
  guestName,
  nextSectionHref,
}: CoverSectionProps) {
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";
  const initials = getCoupleInitials(data.groom.nickName, data.bride.nickName);

  return (
    <section
      aria-label="Sampul Undangan"
      className="relative flex min-h-[88dvh] flex-col justify-between overflow-hidden bg-[#F7FAF8] px-6 py-11 text-center"
    >
      <BotanicalCornerSprig position="top-left" />
      <BotanicalCornerSprig position="top-right" />

      <div className="relative z-10 space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#2D5A47]">
          The Wedding Of
        </p>
        <p className="font-script text-4xl text-[#2D5A47]">{initials}</p>
        <BotanicalLeafDivider />
      </div>

      <div className="relative z-10 my-7 space-y-5">
        {data.coverImageUrl ? (
          <div className="mx-auto w-52 overflow-hidden rounded-t-full border border-[#C4D9CB] bg-white p-2.5 shadow-sm">
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div className="space-y-2">
          <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#1B3429]">
            {data.groom.nickName}{" "}
            <span className="font-script text-4xl font-normal text-[#2D5A47]">
              &amp;
            </span>{" "}
            {data.bride.nickName}
          </h1>
          {firstEvent ? (
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#3F5D4F] tabular-nums">
              {formatIndonesianDate(firstEvent.date)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="relative z-10 space-y-5">
        <div className="mx-auto max-w-xs rounded-t-3xl rounded-b-2xl border border-[#C4D9CB] bg-[#E2EDE6]/80 px-5 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2D5A47]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#1B3429]">
            {displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-[#3F5D4F]">
            Dengan penuh sukacita, kami mengundang Anda untuk menghadiri hari
            istimewa kami.
          </p>
        </div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2D5A47] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#234738] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D5A47] focus-visible:ring-offset-2"
        >
          <span>Buka Undangan</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
