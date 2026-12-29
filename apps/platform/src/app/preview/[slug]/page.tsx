import { getAdansApp } from "@adans/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplatePreviewStudio } from "@/components/preview/template-preview-studio";
import { resolveInvitationsOrigin } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface PreviewStudioPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const templates = await getAdansApp().catalog.listPublicTemplates();
  const matched = templates.find((item) => item.slug === slug);

  return {
    title: matched
      ? `Preview ${matched.name} — Adans Organizer`
      : "Live Preview Template — Adans Organizer",
  };
}

export default async function PreviewStudioPage({
  params,
  searchParams,
}: PreviewStudioPageProps) {
  const { slug } = await params;
  const { to } = await searchParams;
  const allTemplates = await getAdansApp().catalog.listPublicTemplates();
  const template = allTemplates.find((item) => item.slug === slug);

  if (!template) {
    notFound();
  }

  const initialGuestName = Array.isArray(to) ? (to[0] ?? "") : (to ?? "");

  return (
    <TemplatePreviewStudio
      template={template}
      allTemplates={allTemplates}
      invitationsOrigin={resolveInvitationsOrigin()}
      initialGuestName={initialGuestName}
    />
  );
}
