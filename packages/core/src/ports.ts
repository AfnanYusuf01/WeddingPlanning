import {
  normalizeSlug,
  type BudgetItem,
  type BudgetPaymentStatus,
  type CheckoutContext,
  type DeviceType,
  type Entitlement,
  type EntitlementStatus,
  type FeatureFlags,
  type Guest,
  type Invitation,
  type InvitationData,
  type InvitationStatus,
  type Order,
  type OrderItem,
  type OrderStatus,
  type Product,
  type ProductMetadata,
  type ProductType,
  type Profile,
  type Rsvp,
  type RsvpAttendance,
  type SectionConfig,
  type UserRole,
  type VisitLog,
} from "@adans/shared";

export function normalizeGuestSlug(input: string): string {
  return normalizeSlug(input) || "tamu";
}

export function allocateUniqueGuestSlug(
  desiredSlug: string,
  usedSlugs: Set<string>
): string {
  const base = normalizeGuestSlug(desiredSlug);
  if (!usedSlugs.has(base)) {
    usedSlugs.add(base);
    return base;
  }

  let suffix = 2;
  while (usedSlugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  const unique = `${base}-${suffix}`;
  usedSlugs.add(unique);
  return unique;
}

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

export interface CreateGuestItemInput {
  name: string;
  slugName: string;
  phoneNumber?: string | null;
  createdAt?: string;
}

export interface RecordVisitInput {
  invitationId: string;
  guestId: string | null;
  deviceType: DeviceType | null;
  userAgent: string | null;
  visitedAt: string;
}

export interface ListRsvpsOptions {
  includeHidden: boolean;
}

export interface CreateRsvpInput {
  invitationId: string;
  guestName: string;
  attendance: RsvpAttendance;
  pax: number;
  message?: string | null;
  isHidden?: boolean;
  createdAt?: string;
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

export interface CreateBudgetItemInput {
  userId: string;
  category: string;
  itemName: string;
  estimatedAmount: number;
  actualAmount: number;
  status: BudgetPaymentStatus;
  createdAt?: string;
}

export interface UpdateBudgetItemPatch {
  category?: string;
  itemName?: string;
  estimatedAmount?: number;
  actualAmount?: number;
  status?: BudgetPaymentStatus;
  updatedAt?: string;
}

export interface CreateProductInput {
  slug: string;
  type: ProductType;
  name: string;
  description?: string | null;
  price: number;
  thumbnailUrl?: string | null;
  isPublic?: boolean;
  isActive?: boolean;
  metadata?: ProductMetadata;
  createdAt?: string;
}

export interface UpdateProductPatch {
  slug?: string;
  type?: ProductType;
  name?: string;
  description?: string | null;
  price?: number;
  thumbnailUrl?: string | null;
  isPublic?: boolean;
  isActive?: boolean;
  metadata?: ProductMetadata;
  updatedAt?: string;
}

export interface PersistencePort {
  listProducts(filter?: ProductFilter): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductById(id: string): Promise<Product | null>;
  createProduct(input: CreateProductInput): Promise<Product>;
  updateProduct(id: string, patch: UpdateProductPatch): Promise<Product>;
  findInvitationBySubdomain(subdomain: string): Promise<Invitation | null>;
  getProfileById(userId: string): Promise<Profile | null>;
  listAllProfiles(): Promise<Profile[]>;
  upsertProfile(profile: UpsertProfileInput): Promise<Profile>;
  listTemplatesForUser(userId: string): Promise<Product[]>;
  listInvitationsByUser(userId: string): Promise<Invitation[]>;
  listAllInvitations(): Promise<Invitation[]>;
  getInvitationById(id: string): Promise<Invitation | null>;
  createDraftInvitation(input: CreateDraftInvitationInput): Promise<Invitation>;
  updateInvitation(id: string, patch: UpdateInvitationPatch): Promise<Invitation>;
  listGuestsByInvitation(invitationId: string): Promise<Guest[]>;
  findGuestBySlug(invitationId: string, slugName: string): Promise<Guest | null>;
  createGuests(
    invitationId: string,
    items: CreateGuestItemInput[]
  ): Promise<Guest[]>;
  deleteGuest(invitationId: string, guestId: string): Promise<boolean>;
  recordVisit(input: RecordVisitInput): Promise<VisitLog>;
  listVisitLogsByInvitation(invitationId: string): Promise<VisitLog[]>;
  listRsvpsByInvitation(
    invitationId: string,
    options: ListRsvpsOptions
  ): Promise<Rsvp[]>;
  createRsvp(input: CreateRsvpInput): Promise<Rsvp>;
  setRsvpHidden(
    invitationId: string,
    rsvpId: string,
    isHidden: boolean
  ): Promise<Rsvp | null>;
  createOrderWithItems(
    input: CreateOrderWithItemsInput
  ): Promise<{ order: Order; items: OrderItem[] }>;
  getOrderByMidtransOrderId(midtransOrderId: string): Promise<Order | null>;
  getOrderById(orderId: string): Promise<Order | null>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  listAllOrders(): Promise<Order[]>;
  listOrderItems(orderId: string): Promise<OrderItem[]>;
  updateOrderStatus(
    orderId: string,
    patch: UpdateOrderStatusPatch
  ): Promise<Order>;
  listEntitlementsByUser(userId: string): Promise<Entitlement[]>;
  createEntitlement(input: CreateEntitlementInput): Promise<Entitlement>;
  listBudgetItemsByUser(userId: string): Promise<BudgetItem[]>;
  getBudgetItemById(itemId: string): Promise<BudgetItem | null>;
  createBudgetItem(input: CreateBudgetItemInput): Promise<BudgetItem>;
  updateBudgetItem(
    itemId: string,
    patch: UpdateBudgetItemPatch
  ): Promise<BudgetItem>;
  deleteBudgetItem(itemId: string): Promise<boolean>;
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
