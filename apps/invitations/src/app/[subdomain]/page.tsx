import { getAdansApp } from "@adans/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LiveInvitationScreen } from "@/components/live-invitation-screen";

export const dynamic = "force-dynamic";

interface SubdomainPageProps {
  params: Promise<{ subdomain: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

function normalizeQueryParam(raw?: string | string[]): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = first?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export async function generateMetadata({
  params,
}: SubdomainPageProps): Promise<Metadata> {
  const { subdomain } = await params;
  const resolution =
    await getAdansApp().guestsRsvp.resolveLiveSubdomain(subdomain);

  if (resolution.kind === "active") {
    const { groom, bride } = resolution.invitation.contentData;
    return {
      title: `${groom.nickName} & ${bride.nickName} — Undangan Pernikahan`,
      description: `Undangan pernikahan digital ${groom.fullName} & ${bride.fullName}.`,
    };
  }

  if (resolution.kind === "expired") {
    return {
      title: "Masa Aktif Undangan Telah Berakhir — Adans Organizer",
    };
  }

  return {
    title: "Undangan Tidak Ditemukan — Adans Organizer",
  };
}

export default async function SubdomainInvitationPage({
  params,
  searchParams,
}: SubdomainPageProps) {
  const { subdomain } = await params;
  const { to } = await searchParams;
  const guestParam = normalizeQueryParam(to);

  const resolution = await getAdansApp().guestsRsvp.resolveLiveSubdomain(
    subdomain,
    guestParam
  );

  if (resolution.kind === "not_found") {
    notFound();
  }

  return (
    <LiveInvitationScreen
      resolution={resolution}
      guestParam={guestParam}
    />
  );
}
