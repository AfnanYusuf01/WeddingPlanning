"use client";

import type { LiveSubdomainResolution } from "@adans/core";
import type { DeviceType, InvitationTemplateProps } from "@adans/shared";
import { Clock, FileQuestion, HeartHandshake } from "lucide-react";
import { useEffect, useRef } from "react";
import { InvitationPreviewRenderer } from "@/components/invitation-preview-renderer";

function resolvePlatformOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");
}

export function formatGuestParam(raw?: string | string[]): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = first?.trim();
  if (!trimmed) return undefined;

  if (/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(trimmed)) {
    return trimmed
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  return trimmed;
}

export function EditorialNotFoundView() {
  const platformOrigin = resolvePlatformOrigin();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#FCF9F5] px-6 py-12 text-[#1C1917]">
      <div className="w-full max-w-md rounded-3xl border border-[#E7DFD5] bg-white p-8 text-center shadow-[0_10px_40px_rgba(28,25,23,0.06)]">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FDF2F6] text-[#BE185D]">
          <FileQuestion className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#78716C] tabular-nums">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
          Undangan Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
          Tautan undangan atau preview Template yang Anda buka tidak tersedia,
          belum dipublikasikan, atau alamat Subdomain salah ketik.
        </p>
        <a
          href={platformOrigin}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#BE185D] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
        >
          <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          <span>Kunjungi Adans Organizer</span>
        </a>
      </div>
    </main>
  );
}

function detectClientDeviceType(): DeviceType {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 768) return "mobile";
  if (window.innerWidth <= 1024) return "tablet";
  return "desktop";
}

function VisitTracker({
  invitationId,
  guestSlug,
}: {
  invitationId: string;
  guestSlug?: string;
}) {
  const trackedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const key = `${invitationId}:${guestSlug ?? ""}`;
    if (trackedKeyRef.current === key) {
      return;
    }
    trackedKeyRef.current = key;

    void fetch("/api/track-visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invitationId,
        ...(guestSlug ? { guestSlug } : {}),
        deviceType: detectClientDeviceType(),
      }),
      keepalive: true,
    }).catch(() => undefined);
  }, [invitationId, guestSlug]);

  return null;
}

export interface LiveInvitationScreenProps {
  resolution: LiveSubdomainResolution;
  guestParam?: string;
}

export function LiveInvitationScreen({
  resolution,
  guestParam,
}: LiveInvitationScreenProps) {
  if (resolution.kind === "not_found") {
    return <EditorialNotFoundView />;
  }

  if (resolution.kind === "expired") {
    const platformOrigin = resolvePlatformOrigin();
    const { groom, bride } = resolution.invitation.contentData;
    const coupleLabel =
      groom.nickName && bride.nickName
        ? `${groom.nickName} & ${bride.nickName}`
        : null;

    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#FCF9F5] px-6 py-12 text-[#1C1917]">
        <div className="w-full max-w-md rounded-3xl border border-[#E7DFD5] bg-white p-8 text-center shadow-[0_10px_40px_rgba(28,25,23,0.06)]">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#FEF6E6] text-[#9A5B13]">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#78716C]">
            Status Undangan · Kedaluwarsa
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917]">
            Masa Aktif Undangan Telah Berakhir
          </h1>
          {coupleLabel ? (
            <p className="mt-2 font-serif text-lg italic text-[#57534E]">
              {coupleLabel}
            </p>
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            Periode penayangan undangan digital ini telah selesai. Pemilik
            undangan dapat memperpanjang masa aktif melalui dasbor Adans
            Organizer.
          </p>
          <a
            href={`${platformOrigin}/dashboard`}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-[#D6CBBF] bg-white px-6 py-2.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#F4EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            <span>Kelola di Dasbor</span>
          </a>
        </div>
      </main>
    );
  }

  const { invitation, visibleRsvps, personalizedGuest } = resolution;
  const resolvedGuestName =
    personalizedGuest?.name ?? formatGuestParam(guestParam);

  const templateProps: InvitationTemplateProps = {
    data: invitation.contentData,
    activeSections: invitation.activeSections,
    guestName: resolvedGuestName,
    features: invitation.features,
    invitationId: invitation.id,
    schemaVersion: invitation.schemaVersion,
    isPreview: false,
    initialRsvps: visibleRsvps,
  };

  return (
    <>
      <VisitTracker
        invitationId={invitation.id}
        guestSlug={guestParam?.trim() || undefined}
      />
      <InvitationPreviewRenderer
        slug={invitation.templateSlug}
        templateProps={templateProps}
      />
    </>
  );
}
