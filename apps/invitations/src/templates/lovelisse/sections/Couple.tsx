"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { PearlFloralDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function CouplePearlCard({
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
      sheenColor="rgba(125,78,77,0.16)"
      innerClassName="space-y-3 rounded-t-[120px] rounded-b-3xl border border-[#E5D5CB] bg-white px-6 py-8 text-center shadow-xs"
    >
      {party.photoUrl ? (
        <div
          style={{ transform: "translateZ(20px)" }}
          className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#C8A27C]/65 bg-[#FAF5F2] p-1"
        >
          <img
            src={party.photoUrl}
            alt={party.fullName}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      ) : null}
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D4E4D]">
        {roleLabel}
      </p>
      <h3 className="font-serif text-2xl font-semibold text-[#2C1E1E]">
        {party.fullName}
      </h3>
      <div className="mx-auto h-px w-10 bg-[#C8A27C]/70" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-[#6E5352]">
        {childOfLabel}
        <br />
        <span className="font-semibold text-[#2C1E1E]">{party.fatherName}</span>{" "}
        &amp;{" "}
        <span className="font-semibold text-[#2C1E1E]">{party.motherName}</span>
      </p>
      {party.instagram ? (
        <p className="text-[11px] font-medium text-[#7D4E4D]">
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
      className="border-t border-[#E5D5CB] bg-[#FAF5F2] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D4E4D]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C1E1E]">
          Mempelai
        </h2>
        <div className="mt-3">
          <PearlFloralDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#6E5352]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang
          Bapak/Ibu/Saudara/i pada pernikahan kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CouplePearlCard
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#7D4E4D]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CouplePearlCard
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
