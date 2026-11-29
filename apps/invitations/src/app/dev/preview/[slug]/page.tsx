import { notFound } from "next/navigation";
import { InvitationPreviewRenderer } from "@/components/invitation-preview-renderer";
import { resolveDevPreview } from "@/lib/preview-resolver";

export const dynamic = "force-dynamic";

interface DevPreviewPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string | string[] }>;
}

export default async function DevPreviewPage({
  params,
  searchParams,
}: DevPreviewPageProps) {
  const { slug } = await params;
  const { to } = await searchParams;

  const resolution = resolveDevPreview(slug, { guestParam: to });
  if (!resolution) {
    notFound();
  }

  return (
    <div>
      <div className="border-b border-zinc-200 bg-zinc-900 px-4 py-2 text-center text-[11px] font-medium tracking-wide text-zinc-100">
        Mode Developer Preview &middot; Template:{" "}
        <span className="font-semibold">{resolution.slug}</span>
      </div>
      <InvitationPreviewRenderer
        slug={resolution.slug}
        templateProps={resolution.props}
      />
    </div>
  );
}
