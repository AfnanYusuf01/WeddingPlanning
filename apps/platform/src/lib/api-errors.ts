import {
  BudgetDomainError,
  CommerceDomainError,
  InvitationDomainError,
} from "@adans/core";
import { NextResponse } from "next/server";

export function unauthorizedResponse(
  message = "Silakan masuk terlebih dahulu."
): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function handleApiError(error: unknown): NextResponse {
  if (
    error instanceof InvitationDomainError ||
    error instanceof CommerceDomainError ||
    error instanceof BudgetDomainError
  ) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode }
    );
  }
  const message =
    error instanceof Error
      ? error.message
      : "Terjadi kesalahan pada server.";
  return NextResponse.json({ error: message }, { status: 500 });
}
