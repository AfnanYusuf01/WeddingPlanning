import crypto from "node:crypto";
import type {
  CreateSnapTransactionInput,
  MidtransWebhookPayload,
  PaymentGatewayPort,
  SnapTransactionResult,
} from "../ports";

export interface MidtransGatewayConfig {
  serverKey: string;
  isProduction: boolean;
}

export class MidtransGateway implements PaymentGatewayPort {
  private readonly serverKey: string;
  private readonly snapBaseUrl: string;

  constructor(config: MidtransGatewayConfig) {
    this.serverKey = config.serverKey;
    this.snapBaseUrl = config.isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";
  }

  async createSnapTransaction(
    input: CreateSnapTransactionInput
  ): Promise<SnapTransactionResult> {
    const authHeader = Buffer.from(`${this.serverKey}:`).toString("base64");
    const response = await fetch(this.snapBaseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        transaction_details: {
          order_id: input.orderId,
          gross_amount: input.grossAmount,
        },
        customer_details: {
          email: input.customerEmail,
          first_name: input.customerName ?? input.customerEmail,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Midtrans Snap transaction error (${response.status}): ${errorText}`
      );
    }

    const result = (await response.json()) as {
      token: string;
      redirect_url?: string;
    };

    return {
      token: result.token,
      redirectUrl: result.redirect_url,
    };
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

    const expected = crypto
      .createHash("sha512")
      .update(
        `${payload.order_id}${payload.status_code}${payload.gross_amount}${this.serverKey}`
      )
      .digest("hex");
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
