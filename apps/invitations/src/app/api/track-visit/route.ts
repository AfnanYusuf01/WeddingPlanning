import { InvitationDomainError, getAdansApp } from "@adans/core";
import type { DeviceType } from "@adans/shared";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function parseDeviceType(raw: unknown): DeviceType | null {
  if (raw === "mobile" || raw === "desktop" || raw === "tablet") {
    return raw;
  }
  return null;
}

export async function POST(request: Request) {
  let body: {
    invitationId?: unknown;
    guestSlug?: unknown;
    deviceType?: unknown;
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

  const guestSlug =
    typeof body.guestSlug === "string" && body.guestSlug.trim().length > 0
      ? body.guestSlug.trim()
      : null;

  try {
    const result = await getAdansApp().guestsRsvp.trackVisit({
      invitationId,
      guestSlug,
      deviceType: parseDeviceType(body.deviceType),
      userAgent: request.headers.get("user-agent"),
    });

    if (!result.tracked) {
      return NextResponse.json(
        { ok: false, tracked: false, reason: result.reason },
        { status: result.reason === "expired" ? 410 : 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      tracked: true,
      guestId: result.guestId,
    });
  } catch (error) {
    if (error instanceof InvitationDomainError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Gagal mencatat kunjungan undangan." },
      { status: 500 }
    );
  }
}
