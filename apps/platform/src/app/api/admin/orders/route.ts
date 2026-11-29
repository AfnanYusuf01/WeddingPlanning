import { getAdansApp } from "@adans/core";
import type { OrderStatus } from "@adans/shared";
import { NextResponse } from "next/server";
import {
  forbiddenResponse,
  handleApiError,
  unauthorizedResponse,
} from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

const ALLOWED_FILTERS = new Set<OrderStatus | "all">([
  "all",
  "pending",
  "paid",
  "failed",
  "expired",
  "refunded",
]);

export async function GET(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }
  if (session.role !== "admin") {
    return forbiddenResponse();
  }

  const url = new URL(request.url);
  const rawStatus = url.searchParams.get("status")?.trim() ?? "all";
  const statusFilter = ALLOWED_FILTERS.has(rawStatus as OrderStatus | "all")
    ? (rawStatus as OrderStatus | "all")
    : "all";

  try {
    const transactions = await getAdansApp().admin.listTransactions(
      session.userId,
      statusFilter
    );
    return NextResponse.json({ transactions });
  } catch (error) {
    return handleApiError(error);
  }
}
