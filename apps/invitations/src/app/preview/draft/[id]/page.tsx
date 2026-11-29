import { notFound } from "next/navigation";
import { DraftPreviewScreen } from "@/components/draft-preview-screen";
import { resolveDraftSessionUserId } from "@/lib/draft-session";
import { resolveDraftPreview } from "@/lib/preview-resolver";

export const dynamic = "force-dynamic";

interface DraftPreviewPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string | string[]; to?: string | string[] }>;
}

export default async function DraftPreviewPage({
  params,
  searchParams,
}: DraftPreviewPageProps) {
  const { id } = await params;
  const { token, to } = await searchParams;
  const sessionUserId = await resolveDraftSessionUserId();

  const resolution = await resolveDraftPreview(id, {
    token,
    sessionUserId,
    guestParam: to,
  });

  if (!resolution.ok && resolution.status === 404) {
    notFound();
  }

  const platformOrigin =
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim() ?? "http://localhost:3000";

  return (
    <DraftPreviewScreen
      resolution={resolution}
      platformOrigin={platformOrigin}
    />
  );
}
