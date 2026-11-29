import { getAdansApp, verifyDraftPreviewToken } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim();

  if (!token) {
    return unauthorizedResponse("Token preview draft diperlukan.");
  }

  const payload = verifyDraftPreviewToken(token, id);
  if (!payload) {
    return unauthorizedResponse("Token preview draft tidak valid atau kedaluwarsa.");
  }

  try {
    const invitation = await getAdansApp().invitations.getOwnedInvitationForPreview(
      payload.userId,
      id
    );
    return NextResponse.json({ invitation });
  } catch (error) {
    return handleApiError(error);
  }
}
