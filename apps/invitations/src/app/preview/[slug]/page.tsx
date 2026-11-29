import { notFound } from "next/navigation";
import { InvitationPreviewRenderer } from "@/components/invitation-preview-renderer";
import { resolvePublicPreview } from "@/lib/preview-resolver";

export const dynamic = "force-dynamic";

interface PublicPreviewPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

export default async function PublicPreviewPage({
  params,
  searchParams,
}: PublicPreviewPageProps) {
  const { slug } = await params;
  const { to } = await searchParams;

  const resolution = await resolvePublicPreview(slug, { guestParam: to });
  if (!resolution) {
    notFound();
  }

  return (
    <InvitationPreviewRenderer
      slug={resolution.slug}
      templateProps={resolution.props}
    />
  );
}
