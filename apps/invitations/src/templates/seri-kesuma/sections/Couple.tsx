"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { SongketFiligreeDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function SongketCoupleCard({
  roleLabel,
  childOfLabel,
  party,
}: {
  roleLabel: string;
  childOfLabel: string;
  party: InvitationParty;
}) {
  return (
    <Tilt3DFrame
      intensity={6}
      sheenColor="rgba(212,175,55,0.24)"
      innerClassName="rounded-t-[120px] rounded-b-3xl border border-[#D4AF37]/55 bg-[#F2E5DC] p-1.5 shadow-xs"
    >
      <div className="space-y-3 rounded-t-[114px] rounded-b-2xl border border-[#DEC5B8] bg-[#FFFBF8] px-6 py-8 text-center">
        {party.photoUrl ? (
          <div
            style={{ transform: "translateZ(20px)" }}
            className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#D4AF37]/70 bg-[#F2E5DC] p-1"
          >
            <img
              src={party.photoUrl}
              alt={party.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        ) : null}
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F4A40]">
          {roleLabel}
        </p>
        <h3 className="font-serif text-2xl font-semibold text-[#4A221D]">
          {party.fullName}
        </h3>
        <div
          className="mx-auto h-px w-12 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-[#6B3B34]">
          {childOfLabel}
          <br />
          <span className="font-semibold text-[#4A221D]">
            {party.fatherName}
          </span>{" "}
          &amp;{" "}
          <span className="font-semibold text-[#4A221D]">
            {party.motherName}
          </span>
        </p>
        {party.instagram ? (
          <p className="text-[11px] font-medium text-[#8F4A40]">
            @{party.instagram.replace(/^@/, "")}
          </p>
        ) : null}
      </div>
    </Tilt3DFrame>
  );
}

export function CoupleSection({ data }: CoupleSectionProps) {
  return (
    <section
      id="couple-section"
      aria-label="Profil Mempelai"
      className="border-t border-[#DEC5B8] bg-[#FAF3EE] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F4A40]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A221D]">
          Mempelai
        </h2>
        <div className="mt-3">
          <SongketFiligreeDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#6B3B34]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <SongketCoupleCard
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#A05A4F]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <SongketCoupleCard
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
