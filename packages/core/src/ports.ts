import type { Invitation, Product, ProductType } from "@adans/shared";

export interface ClockPort {
  now(): Date;
}

export interface ProductFilter {
  type?: ProductType;
  isPublic?: boolean;
  isActive?: boolean;
}

export interface PersistencePort {
  listProducts(filter?: ProductFilter): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  findInvitationBySubdomain(subdomain: string): Promise<Invitation | null>;
}

export interface CreateSnapTransactionInput {
  orderId: string;
  grossAmount: number;
  customerEmail: string;
  customerName?: string;
}

export interface SnapTransactionResult {
  token: string;
  redirectUrl?: string;
}

export interface MidtransWebhookPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status?: string;
  fraud_status?: string;
}

export interface PaymentGatewayPort {
  createSnapTransaction(
    input: CreateSnapTransactionInput
  ): Promise<SnapTransactionResult>;
  verifyWebhookSignature(payload: MidtransWebhookPayload): boolean;
}
