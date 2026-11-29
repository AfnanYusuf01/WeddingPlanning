import {
  normalizeSlug,
  type DeviceType,
  type FeatureFlags,
  type Guest,
  type Invitation,
  type InvitationData,
  type InvitationStatus,
  type Product,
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

export interface PersistencePort {
  listProducts(filter?: ProductFilter): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  findInvitationBySubdomain(subdomain: string): Promise<Invitation | null>;
  getProfileById(userId: string): Promise<Profile | null>;
  upsertProfile(profile: UpsertProfileInput): Promise<Profile>;
  listTemplatesForUser(userId: string): Promise<Product[]>;
  listInvitationsByUser(userId: string): Promise<Invitation[]>;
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
