"use client";

import type { InvitationData } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useIsGateClosed } from "@/components/invitation-experience-shell";
import { Tilt3DFrame } from "@/lib/motion-3d";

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
  const reduceMotion = useReducedMotion();
  const gateClosed = useIsGateClosed();
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";

  return (
    <section
      aria-label="Sampul Undangan"
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between bg-white px-5 py-7 text-center sm:px-6 sm:py-8"
    >
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
          The Wedding Of
        </p>
        <div className="mx-auto h-px w-14 bg-zinc-300" aria-hidden="true" />
      </div>

      {/* 3D Architectural Floating Frame */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(255,255,255,0.45)"
        className="my-4"
        innerClassName="space-y-4 rounded-3xl border border-zinc-200/80 bg-zinc-50/40 px-4 py-5 shadow-[0_24px_48px_-28px_rgba(24,24,27,0.22)]"
      >
        {data.coverImageUrl ? (
          <div
            style={{ transform: "translateZ(24px)" }}
            className="mx-auto w-36 overflow-hidden rounded-t-full border border-zinc-200 bg-white p-1.5 shadow-md sm:w-40"
          >
            <img
              src={data.coverImageUrl}
              alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
              className="aspect-[3/4] w-full rounded-t-full object-cover"
            />
          </div>
        ) : null}

        <div style={{ transform: "translateZ(34px)" }} className="space-y-1.5">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-zinc-900 sm:text-[42px]">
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
      </Tilt3DFrame>

      <div className="space-y-3.5">
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 4.5,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }
          }
          className="mx-auto max-w-xs border border-zinc-200 bg-zinc-50/90 px-4 py-3 shadow-sm"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-zinc-900">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Tanpa mengurangi rasa hormat, kami mengundang Anda untuk hadir di
            hari bahagia kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 border border-zinc-900 bg-zinc-900 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-white transition-transform hover:scale-105 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
