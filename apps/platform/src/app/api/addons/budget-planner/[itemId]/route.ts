import { getAdansApp, type EditBudgetItemInput } from "@adans/core";
import type { BudgetPaymentStatus } from "@adans/shared";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

interface RouteContext {
  params: Promise<{ itemId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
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

  const patch: EditBudgetItemInput = {
    ...(body.category !== undefined
      ? { category: typeof body.category === "string" ? body.category : "" }
      : {}),
    ...(body.itemName !== undefined
      ? { itemName: typeof body.itemName === "string" ? body.itemName : "" }
      : {}),
    ...(body.estimatedAmount !== undefined
      ? {
          estimatedAmount:
            typeof body.estimatedAmount === "number"
              ? body.estimatedAmount
              : Number.NaN,
        }
      : {}),
    ...(body.actualAmount !== undefined
      ? {
          actualAmount:
            typeof body.actualAmount === "number"
              ? body.actualAmount
              : Number.NaN,
        }
      : {}),
    ...(body.status !== undefined
      ? {
          status: (typeof body.status === "string"
            ? body.status
            : "") as BudgetPaymentStatus,
        }
      : {}),
  };

  const { itemId } = await context.params;
  try {
    const item = await getAdansApp().budget.editBudgetItem(
      session.userId,
      itemId,
      patch
    );
    return NextResponse.json({ item });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  const { itemId } = await context.params;
  try {
    await getAdansApp().budget.removeBudgetItem(session.userId, itemId);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
