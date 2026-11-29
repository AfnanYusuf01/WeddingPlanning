import { getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Checks Subdomain format and availability against active Invitation claims.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get("subdomain") ?? "";
    const result = await getAdansApp().subdomains.checkAvailability(raw);

    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memeriksa ketersediaan subdomain" },
      { status: 500 }
    );
  }
}
