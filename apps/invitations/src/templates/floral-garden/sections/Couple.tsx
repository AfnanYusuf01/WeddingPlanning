"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { BotanicalLeafDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function CoupleArchCard({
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
      sheenColor="rgba(45,90,71,0.2)"
      innerClassName="space-y-3 rounded-t-[120px] rounded-b-3xl border border-[#C4D9CB] bg-white px-6 py-8 text-center shadow-xs"
    >
      {party.photoUrl ? (
        <div
          style={{ transform: "translateZ(20px)" }}
          className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#C4D9CB] bg-[#E2EDE6] p-1"
        >
          <img
            src={party.photoUrl}
            alt={party.fullName}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      ) : null}
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#2D5A47]">
        {roleLabel}
      </p>
      <h3 className="font-serif text-2xl font-semibold text-[#1B3429]">
        {party.fullName}
      </h3>
      <div className="mx-auto h-px w-10 bg-[#C4D9CB]" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-[#3F5D4F]">
        {childOfLabel}
        <br />
        <span className="font-semibold text-[#1B3429]">{party.fatherName}</span>{" "}
        &amp;{" "}
        <span className="font-semibold text-[#1B3429]">{party.motherName}</span>
      </p>
      {party.instagram ? (
        <p className="text-[11px] font-medium text-[#4B6B5C]">
          @{party.instagram.replace(/^@/, "")}
        </p>
      ) : null}
    </Tilt3DFrame>
  );
}

export function CoupleSection({ data }: CoupleSectionProps) {
  return (
    <section
      id="couple-section"
      aria-label="Profil Mempelai"
      className="border-t border-[#D7E6DC] bg-[#F7FAF8] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#2D5A47]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1B3429]">
          Mempelai
        </h2>
        <div className="mt-3">
          <BotanicalLeafDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#3F5D4F]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CoupleArchCard
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#2D5A47]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CoupleArchCard
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
