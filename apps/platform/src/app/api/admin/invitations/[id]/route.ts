import { getAdansApp } from "@adans/core";
import type { InvitationData, SectionConfig } from "@adans/shared";
import { NextResponse } from "next/server";
import {
  forbiddenResponse,
  handleApiError,
  unauthorizedResponse,
} from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  const { id } = await context.params;

  try {
    const records = await getAdansApp().admin.listClientInvitations(
      session.userId
    );
    const match = records.find((item) => item.invitation.id === id);
    if (!match) {
      return NextResponse.json(
        { error: "Undangan klien tidak ditemukan.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    return NextResponse.json(match);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  let body: {
    contentData?: unknown;
    activeSections?: unknown;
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
    const invitation = await getAdansApp().admin.impersonateUpdateInvitation(
      session.userId,
      id,
      {
        ...(body.contentData !== undefined
          ? { contentData: body.contentData as InvitationData }
          : {}),
        ...(body.activeSections !== undefined
          ? { activeSections: body.activeSections as SectionConfig }
          : {}),
      }
    );
    return NextResponse.json({ invitation });
  } catch (error) {
    return handleApiError(error);
  }
}
