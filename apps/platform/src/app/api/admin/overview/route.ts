import { getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import {
  forbiddenResponse,
  handleApiError,
  unauthorizedResponse,
} from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function GET() {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  try {
    const app = getAdansApp();
    const [overview, transactions, products, customers, clientInvitations] =
      await Promise.all([
        app.admin.getDashboardOverview(session.userId),
        app.admin.listTransactions(session.userId),
        app.admin.listCatalogProducts(session.userId),
        app.admin.listCustomers(session.userId),
        app.admin.listClientInvitations(session.userId),
      ]);

    return NextResponse.json({
      overview,
      transactions,
      products,
      customers,
      clientInvitations,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
