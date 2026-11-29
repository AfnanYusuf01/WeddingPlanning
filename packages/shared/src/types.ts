export interface InvitationParty {
  fullName: string;
  nickName: string;
  fatherName: string;
  motherName: string;
  instagram?: string;
  photoUrl?: string;
}

export interface InvitationEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime?: string;
  venueName: string;
  address: string;
  mapsUrl?: string;
}

export interface InvitationGiftAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface InvitationQuote {
  text: string;
  source?: string;
}

export interface InvitationData {
  groom: InvitationParty;
  bride: InvitationParty;
  quote?: InvitationQuote;
  events: InvitationEvent[];
  gallery: string[];
  gifts: InvitationGiftAccount[];
  musicUrl?: string;
  coverImageUrl?: string;
}

export interface SectionConfig {
  cover: boolean;
  quote: boolean;
  couple: boolean;
  events: boolean;
  gallery: boolean;
  gifts: boolean;
  rsvp: boolean;
}

export interface FeatureFlags {
  remove_watermark: boolean;
}

export interface InvitationTemplateProps {
  data: InvitationData;
  activeSections: SectionConfig;
  guestName?: string;
  features: FeatureFlags;
  invitationId?: string;
  schemaVersion?: number;
  isPreview?: boolean;
  initialRsvps?: Rsvp[];
}

export type UserRole = "user" | "admin";

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  createdAt: string;
}

export type ProductType =
  | "template"
  | "digital_product"
  | "feature_upgrade"
  | "service"
  | "bundle";

export interface ProductMetadata {
  category?: string;
  tagline?: string;
  default_sections?: SectionConfig;
  internal_route?: string;
  delivery_url?: string | null;
  feature_key?: "remove_watermark" | "extend_1_year";
  service_key?: string;
  whatsapp_number?: string;
  included_slugs?: string[];
  assigned_user_ids?: string[];
  [key: string]: unknown;
}

export interface Product {
  id: string;
  slug: string;
  type: ProductType;
  name: string;
  description: string | null;
  price: number;
  thumbnailUrl: string | null;
  isPublic: boolean;
  isActive: boolean;
  metadata: ProductMetadata;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending"
  | "paid"
  | "failed"
  | "expired"
  | "refunded";

export interface CheckoutContext {
  invitation_id?: string;
  invitationId?: string;
  subdomain?: string;
  subdomain_conflict?: boolean;
  conflict_subdomain?: string;
  conflict_reason?: string;
  [key: string]: unknown;
}

export interface Order {
  id: string;
  userId: string;
  midtransOrderId: string;
  snapToken: string | null;
  totalAmount: number;
  status: OrderStatus;
  checkoutContext: CheckoutContext;
  paidAt: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  productSnapshot: {
    slug: string;
    name: string;
    type: ProductType;
    [key: string]: unknown;
  };
}

export type EntitlementStatus = "active" | "revoked" | "consumed";

export interface Entitlement {
  id: string;
  userId: string;
  productId: string;
  invitationId: string | null;
  orderId: string | null;
  status: EntitlementStatus;
  unlockedAt: string;
}

export type InvitationStatus = "draft" | "active" | "expired";

export interface Invitation {
  id: string;
  userId: string;
  productId: string;
  templateSlug: string;
  subdomain: string | null;
  status: InvitationStatus;
  expiresAt: string | null;
  schemaVersion: number;
  contentData: InvitationData;
  activeSections: SectionConfig;
  features: FeatureFlags;
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  id: string;
  invitationId: string;
  name: string;
  slugName: string;
  phoneNumber: string | null;
  visitCount: number;
  lastVisitedAt: string | null;
  createdAt: string;
}

export type RsvpAttendance = "hadir" | "tidak_hadir" | "ragu";

export interface Rsvp {
  id: string;
  invitationId: string;
  guestName: string;
  attendance: RsvpAttendance;
  pax: number;
  message: string | null;
  isHidden: boolean;
  createdAt: string;
}

export type DeviceType = "mobile" | "desktop" | "tablet";

export interface VisitLog {
  id: number;
  invitationId: string;
  guestId: string | null;
  visitedAt: string;
  deviceType: DeviceType | null;
  userAgent: string | null;
}

export type BudgetPaymentStatus = "belum" | "dp" | "lunas";

export interface BudgetItem {
  id: string;
  userId: string;
  category: string;
  itemName: string;
  estimatedAmount: number;
  actualAmount: number;
  status: BudgetPaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CuratedMusicTrack {
  id: string;
  title: string;
  artist: string;
  mood: string;
  url: string | null;
  durationLabel: string;
}

export type SubdomainInvalidReason =
  | "too_short"
  | "too_long"
  | "invalid_format"
  | "reserved"
  | "taken";

export interface SubdomainValidationResult {
  valid: boolean;
  normalized: string;
  reason?: SubdomainInvalidReason;
}
