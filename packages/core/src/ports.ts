import type {
  CheckoutContext,
  Entitlement,
  EntitlementStatus,
  FeatureFlags,
  Invitation,
  InvitationData,
  InvitationStatus,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductType,
  Profile,
  SectionConfig,
  UserRole,
} from "@adans/shared";

export interface ClockPort {
  now(): Date;
}

export interface ProductFilter {
  type?: ProductType;
  isPublic?: boolean;
  isActive?: boolean;
}

export interface UpsertProfileInput {
  id: string;
  email: string;
  fullName?: string | null;
  role?: UserRole;
}

export interface CreateDraftInvitationInput {
  userId: string;
  productId: string;
  templateSlug: string;
  contentData: InvitationData;
  activeSections: SectionConfig;
  features: FeatureFlags;
  schemaVersion?: number;
  createdAt?: string;
}

export interface UpdateInvitationPatch {
  productId?: string;
  templateSlug?: string;
  contentData?: InvitationData;
  activeSections?: SectionConfig;
  features?: FeatureFlags;
  subdomain?: string | null;
  status?: InvitationStatus;
  expiresAt?: string | null;
  updatedAt?: string;
}

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
  productSnapshot: OrderItem["productSnapshot"];
}

export interface CreateOrderWithItemsInput {
  order: {
    userId: string;
    midtransOrderId: string;
    snapToken?: string | null;
    totalAmount: number;
    status?: OrderStatus;
    checkoutContext?: CheckoutContext;
    paidAt?: string | null;
    createdAt?: string;
  };
  items: CreateOrderItemInput[];
}

export interface UpdateOrderStatusPatch {
  status?: OrderStatus;
  snapToken?: string | null;
  paidAt?: string | null;
  checkoutContext?: CheckoutContext;
}

export interface CreateEntitlementInput {
  userId: string;
  productId: string;
  invitationId?: string | null;
  orderId?: string | null;
  status?: EntitlementStatus;
  unlockedAt?: string;
}

export interface PersistencePort {
  listProducts(filter?: ProductFilter): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  findInvitationBySubdomain(subdomain: string): Promise<Invitation | null>;
  getProfileById(userId: string): Promise<Profile | null>;
  upsertProfile(profile: UpsertProfileInput): Promise<Profile>;
  listTemplatesForUser(userId: string): Promise<Product[]>;
  listInvitationsByUser(userId: string): Promise<Invitation[]>;
  getInvitationById(id: string): Promise<Invitation | null>;
  createDraftInvitation(input: CreateDraftInvitationInput): Promise<Invitation>;
  updateInvitation(id: string, patch: UpdateInvitationPatch): Promise<Invitation>;
  createOrderWithItems(
    input: CreateOrderWithItemsInput
  ): Promise<{ order: Order; items: OrderItem[] }>;
  getOrderByMidtransOrderId(midtransOrderId: string): Promise<Order | null>;
  getOrderById(orderId: string): Promise<Order | null>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  listOrderItems(orderId: string): Promise<OrderItem[]>;
  updateOrderStatus(
    orderId: string,
    patch: UpdateOrderStatusPatch
  ): Promise<Order>;
  listEntitlementsByUser(userId: string): Promise<Entitlement[]>;
  createEntitlement(input: CreateEntitlementInput): Promise<Entitlement>;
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
