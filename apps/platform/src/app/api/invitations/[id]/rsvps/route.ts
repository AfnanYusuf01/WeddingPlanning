import { getAdansApp } from "@adans/core";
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
    const summary = await getAdansApp().guestsRsvp.getRsvpSummary(
      session.userId,
      id
    );
    return NextResponse.json({ summary });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: { rsvpId?: unknown; isHidden?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const rsvpId = typeof body.rsvpId === "string" ? body.rsvpId.trim() : "";
  if (!rsvpId || typeof body.isHidden !== "boolean") {
    return NextResponse.json(
      { error: "rsvpId dan isHidden (boolean) wajib diisi." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  try {
    const rsvp = await getAdansApp().guestsRsvp.moderateRsvp(
      session.userId,
      id,
      rsvpId,
      body.isHidden
    );
    return NextResponse.json({ rsvp });
  } catch (error) {
    return handleApiError(error);
  }
}
