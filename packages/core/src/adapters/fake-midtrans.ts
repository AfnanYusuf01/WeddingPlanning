import crypto from "node:crypto";
import type {
  CreateSnapTransactionInput,
  MidtransWebhookPayload,
  PaymentGatewayPort,
  SnapTransactionResult,
} from "../ports";

export class FakeMidtransGateway implements PaymentGatewayPort {
  constructor(private readonly serverKey = "fake-midtrans-server-key") {}

  async createSnapTransaction(
    input: CreateSnapTransactionInput
  ): Promise<SnapTransactionResult> {
    return {
      token: `fake-snap-${input.orderId}`,
      redirectUrl: `https://app.sandbox.midtrans.com/snap/v2/vtweb/fake-snap-${input.orderId}`,
    };
  }

  signWebhookPayload(input: {
    orderId: string;
    statusCode: string;
    grossAmount: string;
  }): string {
    return crypto
      .createHash("sha512")
      .update(
        `${input.orderId}${input.statusCode}${input.grossAmount}${this.serverKey}`
      )
      .digest("hex");
  }

  verifyWebhookSignature(payload: MidtransWebhookPayload): boolean {
    if (
      !payload.order_id ||
      !payload.status_code ||
      !payload.gross_amount ||
      typeof payload.signature_key !== "string"
    ) {
      return false;
    }

    const expected = this.signWebhookPayload({
      orderId: payload.order_id,
      statusCode: payload.status_code,
      grossAmount: payload.gross_amount,
    });
    const actual = payload.signature_key.toLowerCase();

    if (expected.length !== actual.length) {
      return false;
    }

    return crypto.timingSafeEqual(
      Buffer.from(expected, "utf8"),
      Buffer.from(actual, "utf8")
    );
  }
}
