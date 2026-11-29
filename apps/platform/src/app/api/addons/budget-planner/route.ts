import { getAdansApp } from "@adans/core";
import type { BudgetPaymentStatus } from "@adans/shared";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function GET(_request?: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  try {
    const workspace = await getAdansApp().budget.getPlannerWorkspace(
      session.userId
    );
    return NextResponse.json(workspace);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: {
    category?: unknown;
    itemName?: unknown;
    estimatedAmount?: unknown;
    actualAmount?: unknown;
    status?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  try {
    const item = await getAdansApp().budget.addBudgetItem(session.userId, {
      category: typeof body.category === "string" ? body.category : "",
      itemName: typeof body.itemName === "string" ? body.itemName : "",
      estimatedAmount:
        typeof body.estimatedAmount === "number"
          ? body.estimatedAmount
          : Number.NaN,
      actualAmount:
        typeof body.actualAmount === "number" ? body.actualAmount : Number.NaN,
      status: (typeof body.status === "string"
        ? body.status
        : "") as BudgetPaymentStatus,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
