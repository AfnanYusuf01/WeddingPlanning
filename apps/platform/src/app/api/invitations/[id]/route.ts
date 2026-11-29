import { getAdansApp } from "@adans/core";
import type { InvitationData, SectionConfig } from "@adans/shared";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  const { id } = await context.params;
  try {
    const app = getAdansApp();
    const [invitation, templates] = await Promise.all([
      app.invitations.getOwnedInvitationForPreview(session.userId, id),
      app.invitations.listAvailableTemplates(session.userId),
    ]);
    return NextResponse.json({ invitation, templates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: {
    templateSlug?: string;
    contentData?: InvitationData;
    activeSections?: SectionConfig;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  try {
    const app = getAdansApp();
    let invitation = await app.invitations.getOwnedInvitationForPreview(
      session.userId,
      id
    );

    if (
      typeof body.templateSlug === "string" &&
      body.templateSlug.trim().length > 0 &&
      body.templateSlug !== invitation.templateSlug
    ) {
      invitation = await app.invitations.switchDraftTemplate(
        session.userId,
        id,
        body.templateSlug.trim()
      );
    }

    if (body.contentData !== undefined || body.activeSections !== undefined) {
      invitation = await app.invitations.updateDraftContent(
        session.userId,
        id,
        {
          contentData: body.contentData ?? invitation.contentData,
          activeSections: body.activeSections ?? invitation.activeSections,
        }
      );
    }

    return NextResponse.json({ invitation });
  } catch (error) {
    return handleApiError(error);
  }
}
