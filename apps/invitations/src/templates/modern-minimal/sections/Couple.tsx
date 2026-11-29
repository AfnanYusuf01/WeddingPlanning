"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";

interface CoupleSectionProps {
  data: InvitationData;
}

function CoupleCard({
  roleLabel,
  childOfLabel,
  party,
}: {
  roleLabel: string;
  childOfLabel: string;
  party: InvitationParty;
}) {
  return (
    <div className="space-y-3 border border-zinc-200 bg-white p-6 text-center">
      {party.photoUrl ? (
        <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border border-zinc-200 bg-zinc-50">
          <img
            src={party.photoUrl}
            alt={party.fullName}
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
        {roleLabel}
      </p>
      <h3 className="font-serif text-2xl font-semibold text-zinc-900">
        {party.fullName}
      </h3>
      <div className="mx-auto h-px w-8 bg-zinc-300" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-zinc-600">
        {childOfLabel}
        <br />
        <span className="font-medium text-zinc-800">{party.fatherName}</span>{" "}
        &amp;{" "}
        <span className="font-medium text-zinc-800">{party.motherName}</span>
      </p>
      {party.instagram ? (
        <p className="text-[11px] font-medium text-zinc-500">
          @{party.instagram.replace(/^@/, "")}
        </p>
      ) : null}
    </div>
  );
}

export function CoupleSection({ data }: CoupleSectionProps) {
  return (
    <section
      id="couple-section"
      aria-label="Profil Mempelai"
      className="border-t border-zinc-200 bg-white px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
          Assalamu&rsquo;alaikum Wr. Wb.
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Mempelai
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600">
          Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami:
        </p>
      </div>

      <div className="mt-8 space-y-4">
        <CoupleCard
          roleLabel="Mempelai Pria"
          childOfLabel="Putra dari"
          party={data.groom}
        />
        <div
          className="text-center font-script text-3xl text-zinc-400"
          aria-hidden="true"
        >
          &amp;
        </div>
        <CoupleCard
          roleLabel="Mempelai Wanita"
          childOfLabel="Putri dari"
          party={data.bride}
        />
      </div>
    </section>
  );
}
