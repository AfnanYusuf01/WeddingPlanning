import { getAdansApp, type MidtransWebhookPayload } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";

export async function POST(request: Request) {
  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Payload webhook JSON tidak valid." },
      { status: 400 }
    );
  }

  if (
    !raw ||
    typeof raw.order_id !== "string" ||
    typeof raw.status_code !== "string" ||
    typeof raw.gross_amount !== "string" ||
    typeof raw.signature_key !== "string"
  ) {
    return NextResponse.json(
      { error: "Field wajib webhook Midtrans tidak lengkap." },
      { status: 401 }
    );
  }

  const payload: MidtransWebhookPayload = {
    order_id: raw.order_id,
    status_code: raw.status_code,
    gross_amount: raw.gross_amount,
    signature_key: raw.signature_key,
    ...(typeof raw.transaction_status === "string"
      ? { transaction_status: raw.transaction_status }
      : {}),
    ...(typeof raw.fraud_status === "string"
      ? { fraud_status: raw.fraud_status }
      : {}),
  };

  try {
    const result = await getAdansApp().commerce.handleMidtransWebhook(payload);
    return NextResponse.json(
      {
        received: true,
        ...result,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
