import { createDraftPreviewToken, getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";
import { resolveInvitationsOrigin } from "@/lib/utils";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = await context.params;
  try {
    const invitation = await getAdansApp().invitations.getOwnedInvitationForPreview(
      session.userId,
      id
    );

    const token = createDraftPreviewToken({
      invitationId: invitation.id,
      userId: session.userId,
    });
    const previewUrl = `${resolveInvitationsOrigin()}/preview/draft/${encodeURIComponent(invitation.id)}?token=${encodeURIComponent(token)}`;

    return NextResponse.json({ token, previewUrl });
  } catch (error) {
    return handleApiError(error);
  }
}
