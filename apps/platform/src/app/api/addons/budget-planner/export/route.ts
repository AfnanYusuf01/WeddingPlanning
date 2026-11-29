import { getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function GET(_request?: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const csv = await getAdansApp().budget.exportBudgetCsv(session.userId);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          'attachment; filename="wedding-budget-planner.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
