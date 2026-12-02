"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { BatikKawungDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function CoupleGebyokCard({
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
      sheenColor="rgba(197,155,95,0.22)"
      innerClassName="relative space-y-3 rounded-t-[110px] rounded-b-2xl border-2 border-[#3B1F0D]/80 bg-[#FAF6F2] px-6 py-8 text-center shadow-sm"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-t-[102px] rounded-b-xl border border-[#C59B5F]/65"
      />
      {party.photoUrl ? (
        <div
          style={{ transform: "translateZ(20px)" }}
          className="relative z-10 mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#C59B5F] bg-[#D8CFC9] p-1"
        >
          <img
            src={party.photoUrl}
            alt={party.fullName}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      ) : null}
      <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6A34]">
        {roleLabel}
      </p>
      <h3 className="relative z-10 font-serif text-2xl font-semibold text-[#3B1F0D]">
        {party.fullName}
      </h3>
      <div
        className="relative z-10 mx-auto h-px w-12 bg-[#C59B5F]"
        aria-hidden="true"
      />
      <p className="relative z-10 text-xs leading-relaxed text-[#5A574E]">
        {childOfLabel}
        <br />
        <span className="font-semibold text-[#3B1F0D]">{party.fatherName}</span>{" "}
        &amp;{" "}
        <span className="font-semibold text-[#3B1F0D]">{party.motherName}</span>
      </p>
      {party.instagram ? (
        <p className="relative z-10 text-[11px] font-medium text-[#5A574E]">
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
      className="border-t border-[#C59B5F]/45 bg-[#EFE9E4] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5A574E]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#3B1F0D]">
          Mempelai
        </h2>
        <div className="mt-3">
          <BatikKawungDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#5A574E]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CoupleGebyokCard
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#3B1F0D]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CoupleGebyokCard
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
