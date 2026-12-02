"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { Tilt3DFrame } from "@/lib/motion-3d";
import { VintageRule } from "../ornaments";

interface CoupleSectionProps {
  data: InvitationData;
}

function CouplePlaque({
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
      sheenColor="rgba(139,90,43,0.18)"
      innerClassName="border border-[#C9B292] bg-[#F4ECE0] p-1.5 shadow-xs"
    >
      <div className="space-y-3 border border-[#D8C7AE] bg-[#FAF5EC] p-6 text-center">
        {party.photoUrl ? (
          <div
            style={{ transform: "translateZ(20px)" }}
            className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#8B5A2B]/60 bg-[#F4ECE0] p-1"
          >
            <img
              src={party.photoUrl}
              alt={party.fullName}
              className="h-full w-full rounded-full object-cover"
            />
          </div>
        ) : null}
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
          {roleLabel}
        </p>
        <h3 className="font-serif text-2xl font-semibold text-[#4A3728]">
          {party.fullName}
        </h3>
        <div className="mx-auto h-px w-10 bg-[#C9B292]" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[#624B38]">
          {childOfLabel}
          <br />
          <span className="font-semibold text-[#4A3728]">
            {party.fatherName}
          </span>{" "}
          &amp;{" "}
          <span className="font-semibold text-[#4A3728]">
            {party.motherName}
          </span>
        </p>
        {party.instagram ? (
          <p className="text-[11px] font-medium text-[#7A624E]">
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
      className="border-t border-[#D8C7AE] bg-[#FAF5EC] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A3728]">
          Mempelai
        </h2>
        <div className="mt-3">
          <VintageRule />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#624B38]">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CouplePlaque
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-serif text-3xl italic text-[#8B5A2B]"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CouplePlaque
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
