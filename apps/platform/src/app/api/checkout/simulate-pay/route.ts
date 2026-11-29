import { FakeMidtransGateway, getAdansApp } from "@adans/core";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

export async function POST(request: Request) {
  if (Boolean(process.env.MIDTRANS_SERVER_KEY?.trim())) {
    return NextResponse.json(
      {
        error:
          "Simulasi pembayaran lokal dinonaktifkan saat MIDTRANS_SERVER_KEY aktif.",
      },
      { status: 403 }
    );
  }

  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let body: {
    midtransOrderId?: unknown;
    transactionStatus?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: "Payload JSON simulasi tidak valid." },
      { status: 400 }
    );
  }

  const midtransOrderId =
    typeof body.midtransOrderId === "string"
      ? body.midtransOrderId.trim()
      : "";
  if (!midtransOrderId) {
    return NextResponse.json(
      { error: "midtransOrderId wajib disertakan." },
      { status: 400 }
    );
  }

  const transactionStatus =
    typeof body.transactionStatus === "string" &&
    body.transactionStatus.trim().length > 0
      ? body.transactionStatus.trim()
      : "settlement";

  try {
    const app = getAdansApp();
    const order =
      await app.persistence.getOrderByMidtransOrderId(midtransOrderId);
    if (!order) {
      return NextResponse.json(
        { error: "Order transaksi tidak ditemukan." },
        { status: 404 }
      );
    }
    if (order.userId !== session.userId) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke transaksi ini." },
        { status: 403 }
      );
    }

    const signer =
      app.payment instanceof FakeMidtransGateway
        ? app.payment
        : new FakeMidtransGateway();

    const grossAmount = String(order.totalAmount);
    const statusCode =
      transactionStatus === "expire" || transactionStatus === "cancel"
        ? "202"
        : "200";
    const signatureKey = signer.signWebhookPayload({
      orderId: order.midtransOrderId,
      statusCode,
      grossAmount,
    });

    const fulfillment = await app.commerce.handleMidtransWebhook({
      order_id: order.midtransOrderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      transaction_status: transactionStatus,
      signature_key: signatureKey,
    });

    return NextResponse.json(fulfillment, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
