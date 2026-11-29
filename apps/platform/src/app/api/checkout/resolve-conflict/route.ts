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
    orderId?: unknown;
    subdomain?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const orderId = typeof body.orderId === "string" ? body.orderId.trim() : "";
  const subdomain =
    typeof body.subdomain === "string" ? body.subdomain.trim() : "";

  if (!orderId || !subdomain) {
    return NextResponse.json(
      { error: "orderId dan subdomain pengganti wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const result = await getAdansApp().commerce.resolveSubdomainConflict({
      userId: session.userId,
      orderId,
      newSubdomain: subdomain,
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
