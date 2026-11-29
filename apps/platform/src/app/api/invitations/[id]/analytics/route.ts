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
    const analytics = await getAdansApp().guestsRsvp.getAnalyticsSummary(
      session.userId,
      id
    );
    return NextResponse.json({ analytics });
  } catch (error) {
    return handleApiError(error);
  }
}
