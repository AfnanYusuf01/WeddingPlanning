import { InvitationDomainError, getAdansApp } from "@adans/core";
import type { RsvpAttendance } from "@adans/shared";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function handlePublicRsvpError(error: unknown): NextResponse {
  if (error instanceof InvitationDomainError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    );
  }
  const message =
    error instanceof Error ? error.message : "Terjadi kesalahan pada server.";
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const invitationId = searchParams.get("invitationId")?.trim() ?? "";

  if (!invitationId) {
    return NextResponse.json(
      { error: "Parameter invitationId wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const rsvps = await getAdansApp().guestsRsvp.listPublicRsvps(invitationId);
    return NextResponse.json(
      { rsvps },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return handlePublicRsvpError(error);
  }
}

export async function POST(request: Request) {
  let body: {
    invitationId?: unknown;
    guestName?: unknown;
    attendance?: unknown;
    pax?: unknown;
    message?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const invitationId =
    typeof body.invitationId === "string" ? body.invitationId.trim() : "";
  if (!invitationId) {
    return NextResponse.json(
      { error: "invitationId wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const rsvp = await getAdansApp().guestsRsvp.submitPublicRsvp({
      invitationId,
      guestName: typeof body.guestName === "string" ? body.guestName : "",
      attendance: body.attendance as RsvpAttendance,
      pax: typeof body.pax === "number" ? body.pax : Number(body.pax),
      message: typeof body.message === "string" ? body.message : undefined,
      clientIp: extractClientIp(request),
    });

    return NextResponse.json({ rsvp }, { status: 201 });
  } catch (error) {
    return handlePublicRsvpError(error);
  }
}
