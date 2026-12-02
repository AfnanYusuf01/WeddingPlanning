"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { CrimsonRoseDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function GothicCouplePlaque({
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
      sheenColor="rgba(160,90,79,0.24)"
      innerClassName="rounded-t-[116px] rounded-b-2xl border border-[#523741] bg-[#261C24] p-1.5 shadow-[0_18px_36px_-18px_rgba(0,0,0,0.75)]"
    >
      <div className="space-y-3 rounded-t-[110px] rounded-b-xl border border-[#A05A4F]/35 bg-[#19141C] px-6 py-8 text-center">
        {party.photoUrl ? (
          <div
            style={{ transform: "translateZ(20px)" }}
            className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#A05A4F]/75 bg-[#261C24] p-1"
          >
            <img
              src={party.photoUrl}
              alt={party.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        ) : null}
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D68F86]">
          {roleLabel}
        </p>
        <h3 className="font-serif text-2xl font-semibold text-[#F4ECEB]">
          {party.fullName}
        </h3>
        <div
          className="mx-auto h-px w-12 bg-gradient-to-r from-transparent via-[#A05A4F] to-transparent"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-[#C4B2B0]">
          {childOfLabel}
          <br />
          <span className="font-semibold text-[#F4ECEB]">
            {party.fatherName}
          </span>{" "}
          &amp;{" "}
          <span className="font-semibold text-[#F4ECEB]">
            {party.motherName}
          </span>
        </p>
        {party.instagram ? (
          <p className="text-[11px] font-medium text-[#D68F86]">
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
      className="border-t border-[#382832] bg-[#141115] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D68F86]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F4ECEB]">
          Mempelai
        </h2>
        <div className="mt-3">
          <CrimsonRoseDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#C4B2B0]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <GothicCouplePlaque
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#D68F86]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <GothicCouplePlaque
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
