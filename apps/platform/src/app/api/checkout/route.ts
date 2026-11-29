import { getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: {
    invitationId?: unknown;
    requestedSubdomain?: unknown;
    subdomain?: unknown;
    addonSlugs?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON checkout tidak valid." },
      { status: 400 }
    );
  }

  const invitationId =
    typeof body.invitationId === "string" ? body.invitationId.trim() : undefined;
  const rawSubdomain =
    typeof body.requestedSubdomain === "string"
      ? body.requestedSubdomain
      : typeof body.subdomain === "string"
        ? body.subdomain
        : undefined;

  const addonSlugs = Array.isArray(body.addonSlugs)
    ? body.addonSlugs.filter(
        (item): item is string => typeof item === "string"
      )
    : [];

  try {
    const result = await getAdansApp().commerce.createCheckoutOrder({
      userId: session.userId,
      ...(invitationId ? { invitationId } : {}),
      ...(rawSubdomain !== undefined
        ? { requestedSubdomain: rawSubdomain }
        : {}),
      addonSlugs,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
