"use client";

import type { InvitationData } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useIsGateClosed } from "@/components/invitation-experience-shell";
import { Tilt3DFrame } from "@/lib/motion-3d";
import {
  formatIndonesianDate,
  getCoupleInitials,
} from "@/lib/template-helpers";
import {
  KesumaBloomCrest,
  SongketCornerMedallion,
  SongketFiligreeDivider,
} from "../ornaments";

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
  const reduceMotion = useReducedMotion();
  const gateClosed = useIsGateClosed();
  const firstEvent = data.events[0];
  const displayGuest = guestName?.trim() || "Bapak/Ibu/Saudara/i";
  const initials = getCoupleInitials(data.groom.nickName, data.bride.nickName);

  return (
    <section
      aria-label="Sampul Undangan"
      className="perspective-1200 relative flex min-h-[680px] flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.14),_transparent_56%),linear-gradient(180deg,_#FAF3EE_0%,_#F2E5DC_100%)] px-5 py-6 text-center sm:px-6 sm:py-7"
    >
      <div style={{ transform: "translateZ(30px)" }}>
        <SongketCornerMedallion position="top-left" />
        <SongketCornerMedallion position="top-right" />
      </div>

      <div className="relative z-10 space-y-2.5">
        <KesumaBloomCrest />
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8F4A40]">
          The Wedding Of
        </p>
        <p className="font-script text-4xl text-[#A05A4F]">
          {gateClosed ? "\u00A0" : initials}
        </p>
        <SongketFiligreeDivider />
      </div>

      {/* 3D Nusantara Songket Frame */}
      <Tilt3DFrame
        intensity={9}
        sheenColor="rgba(212,175,55,0.28)"
        className="relative z-10 my-3.5"
        innerClassName="relative rounded-t-[114px] rounded-b-3xl border border-[#D4AF37]/60 bg-[#F2E5DC]/90 p-1.5 shadow-[0_26px_52px_-26px_rgba(74,34,29,0.34)]"
      >
        <div className="space-y-3.5 rounded-t-[108px] rounded-b-2xl border border-[#A05A4F]/35 bg-[#FFFBF8]/95 px-4 py-4">
          {data.coverImageUrl ? (
            <div
              style={{ transform: "translateZ(26px)" }}
              className="mx-auto w-32 overflow-hidden rounded-t-full border-2 border-[#D4AF37]/65 bg-[#FAF3EE] p-1.5 shadow-md sm:w-36"
            >
              <img
                src={data.coverImageUrl}
                alt={`${data.groom.nickName} dan ${data.bride.nickName}`}
                className="aspect-[3/4] w-full rounded-t-full object-cover"
              />
            </div>
          ) : null}

          <div style={{ transform: "translateZ(34px)" }} className="space-y-2">
            <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#4A221D]">
              {data.groom.nickName}{" "}
              <span className="font-script text-4xl font-normal text-[#A05A4F]">
                &amp;
              </span>{" "}
              {data.bride.nickName}
            </h1>
            {firstEvent ? (
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#6B3B34] tabular-nums">
                {formatIndonesianDate(firstEvent.date)}
              </p>
            ) : null}
          </div>
        </div>
      </Tilt3DFrame>

      <div className="relative z-10 space-y-3">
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
          className="mx-auto max-w-xs rounded-t-3xl rounded-b-2xl border border-[#D4AF37]/55 bg-[#FFFBF8]/92 px-4 py-3 shadow-sm"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8F4A40]">
            Kepada Yth.
          </p>
          <p className="mt-1.5 font-serif text-xl font-semibold text-[#4A221D]">
            {gateClosed ? "\u00A0" : displayGuest}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6B3B34]">
            Dengan penuh kehormatan dan suka cita, kami mengundang Anda untuk
            menghadiri hari bahagia kami.
          </p>
        </motion.div>

        <a
          href={nextSectionHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4AF37]/70 bg-[#A05A4F] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF3EE] shadow-md transition-transform hover:scale-105 hover:bg-[#8F4A40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05A4F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF3EE]"
        >
          <span>Gulir ke Acara</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
