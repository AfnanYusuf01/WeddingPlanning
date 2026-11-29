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
    const guests = await getAdansApp().guestsRsvp.listGuests(session.userId, id);
    return NextResponse.json({ guests });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: {
    namesText?: unknown;
    defaultPhone?: unknown;
    name?: unknown;
    phoneNumber?: unknown;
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
    const singleName =
      typeof body.name === "string" ? body.name.trim() : undefined;
    const singlePhone =
      typeof body.phoneNumber === "string" ? body.phoneNumber.trim() : undefined;

    const result = await getAdansApp().guestsRsvp.addGuests(
      session.userId,
      id,
      {
        namesText:
          typeof body.namesText === "string" ? body.namesText : undefined,
        defaultPhone:
          typeof body.defaultPhone === "string" ? body.defaultPhone : undefined,
        ...(singleName
          ? {
              guests: [
                {
                  name: singleName,
                  phoneNumber: singlePhone,
                },
              ],
            }
          : {}),
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  const { searchParams } = new URL(request.url);
  let guestId = searchParams.get("guestId")?.trim() ?? "";

  if (!guestId) {
    try {
      const body = (await request.json()) as { guestId?: unknown };
      if (typeof body.guestId === "string") {
        guestId = body.guestId.trim();
      }
    } catch {
      // Ignore empty/non-JSON delete bodies when query param was omitted
    }
  }

  if (!guestId) {
    return NextResponse.json(
      { error: "Parameter guestId wajib diisi." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  try {
    await getAdansApp().guestsRsvp.removeGuest(session.userId, id, guestId);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
