"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { GoldenTruntumDivider } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function CoupleRoyalPlaque({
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
      sheenColor="rgba(216,187,131,0.25)"
      innerClassName="relative space-y-3 rounded-t-[110px] rounded-b-3xl border border-[#D8BB83] bg-[#FAFEFF] px-6 py-8 text-center shadow-xs"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-t-[102px] rounded-b-2xl border border-[#D8BB83]/45"
      />
      {party.photoUrl ? (
        <div
          style={{ transform: "translateZ(20px)" }}
          className="relative z-10 mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#D8BB83] bg-[#F0F6F7] p-1"
        >
          <img
            src={party.photoUrl}
            alt={party.fullName}
            className="h-full w-full rounded-full object-cover"
          />
        </div>
      ) : null}
      <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#82622B]">
        {roleLabel}
      </p>
      <h3 className="relative z-10 font-serif text-2xl font-semibold text-[#1E2A2F]">
        {party.fullName}
      </h3>
      <div
        className="relative z-10 mx-auto h-px w-12 bg-[#D8BB83]"
        aria-hidden="true"
      />
      <p className="relative z-10 text-xs leading-relaxed text-[#5C6F75]">
        {childOfLabel}
        <br />
        <span className="font-semibold text-[#1E2A2F]">{party.fatherName}</span>{" "}
        &amp;{" "}
        <span className="font-semibold text-[#1E2A2F]">{party.motherName}</span>
      </p>
      {party.instagram ? (
        <p className="relative z-10 text-[11px] font-medium text-[#5C6F75]">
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
      className="border-t border-[#D8BB83]/40 bg-[#FAFEFF] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#82622B]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#1E2A2F]">
          Mempelai
        </h2>
        <div className="mt-3">
          <GoldenTruntumDivider />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#5C6F75]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CoupleRoyalPlaque
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-4xl text-[#9E7B3B]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CoupleRoyalPlaque
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
