import type {
  Entitlement,
  Invitation,
  Order,
  OrderItem,
  Product,
  ProductType,
} from "@adans/shared";
import type {
  ClockPort,
  MidtransWebhookPayload,
  PaymentGatewayPort,
  PersistencePort,
} from "../ports";
import { checkSubdomainAvailability, validateSubdomainFormat } from "./subdomain";

const ADDON_TYPES = new Set<ProductType>([
  "digital_product",
  "feature_upgrade",
  "service",
  "bundle",
]);

const ADDON_SLUG_ALIASES: Record<string, string> = {
  remove_watermark: "remove-watermark",
  extend_1_year: "extend-1-year",
};

export type CommerceErrorCode =
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "SUBDOMAIN_UNAVAILABLE"
  | "CONFLICT";

export class CommerceDomainError extends Error {
  constructor(
    public readonly code: CommerceErrorCode,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "CommerceDomainError";
  }
}

export interface CreateCheckoutOrderInput {
  userId: string;
  invitationId?: string;
  requestedSubdomain?: string;
  addonSlugs: string[];
}

export interface CheckoutOrderResult {
  order: Order;
  items: OrderItem[];
  snapToken: string;
  redirectUrl?: string;
}

export interface WebhookFulfillmentResult {
  order: Order;
  alreadyProcessed: boolean;
  activatedInvitation: Invitation | null;
  grantedEntitlements: Entitlement[];
  subdomainConflict: boolean;
}

export interface EnrichedEntitlement extends Entitlement {
  product: Product | null;
}

export interface ResolveSubdomainConflictInput {
  userId: string;
  orderId: string;
  newSubdomain: string;
}

export interface ResolveSubdomainConflictResult {
  order: Order;
  invitation: Invitation;
}

export interface CommerceService {
  listAddonStoreProducts(): Promise<Product[]>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  listUserEntitlements(userId: string): Promise<EnrichedEntitlement[]>;
  createCheckoutOrder(
    input: CreateCheckoutOrderInput
  ): Promise<CheckoutOrderResult>;
  handleMidtransWebhook(
    payload: MidtransWebhookPayload
  ): Promise<WebhookFulfillmentResult>;
  resolveSubdomainConflict(
    input: ResolveSubdomainConflictInput
  ): Promise<ResolveSubdomainConflictResult>;
}

function getSubdomainValidationMessage(
  reason: string | undefined,
  normalized: string
): string {
  switch (reason) {
    case "too_short":
      return "Subdomain minimal terdiri dari 3 karakter.";
    case "too_long":
      return "Subdomain maksimal terdiri dari 63 karakter.";
    case "reserved":
      return `Subdomain '${normalized}' direservasi oleh sistem dan tidak dapat digunakan.`;
    case "taken":
      return `Subdomain '${normalized}' sudah dipakai oleh undangan lain.`;
    default:
      return "Format subdomain hanya boleh huruf kecil, angka, dan tanda hubung di tengah.";
  }
}

function addYearsUtc(from: Date, years: number): Date {
  const next = new Date(from.getTime());
  next.setUTCFullYear(next.getUTCFullYear() + years);
  return next;
}

function maxDate(a: Date | null, b: Date): Date {
  if (!a || Number.isNaN(a.getTime())) {
    return b;
  }
  return a.getTime() > b.getTime() ? a : b;
}

function isSubdomainConflictError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return code === "SUBDOMAIN_CONFLICT" || code === "23505";
}

function readCheckoutInvitationId(
  context: Order["checkoutContext"]
): string | undefined {
  if (typeof context.invitation_id === "string" && context.invitation_id) {
    return context.invitation_id;
  }
  if (typeof context.invitationId === "string" && context.invitationId) {
    return context.invitationId;
  }
  return undefined;
}

/**
 * Composes commerce, checkout, webhook fulfillment, and entitlement operations.
 */
export function createCommerceService(
  persistence: PersistencePort,
  payment: PaymentGatewayPort,
  clock: ClockPort
): CommerceService {
  const inFlightWebhooks = new Map<string, Promise<WebhookFulfillmentResult>>();
  let claimQueue: Promise<unknown> = Promise.resolve();

  function serializeSubdomainClaim<T>(task: () => Promise<T>): Promise<T> {
    const next = claimQueue.then(task, task);
    claimQueue = next.catch(() => undefined);
    return next;
  }

  async function resolveAddonProduct(
    rawSlug: string,
    requireActive = true
  ): Promise<Product | null> {
    const trimmed = rawSlug.trim();
    if (!trimmed) {
      return null;
    }

    let product = await persistence.getProductBySlug(trimmed);
    if (!product && ADDON_SLUG_ALIASES[trimmed]) {
      product = await persistence.getProductBySlug(ADDON_SLUG_ALIASES[trimmed]);
    }

    if (!product || !ADDON_TYPES.has(product.type)) {
      return null;
    }
    if (requireActive && !product.isActive) {
      return null;
    }

    return product;
  }

  async function requireActiveAddon(rawSlug: string): Promise<Product> {
    const trimmed = rawSlug.trim();
    if (!trimmed) {
      throw new CommerceDomainError(
        "VALIDATION_ERROR",
        "Slug add-on tidak boleh kosong.",
        400
      );
    }

    const product = await resolveAddonProduct(trimmed, true);
    if (!product) {
      throw new CommerceDomainError(
        "VALIDATION_ERROR",
        `Add-on '${trimmed}' tidak ditemukan atau sudah tidak aktif.`,
        400
      );
    }

    return product;
  }

  async function unpackProductItems(
    product: Product,
    requireActive = true
  ): Promise<Product[]> {
    if (product.type !== "bundle") {
      return [product];
    }

    const included = product.metadata?.included_slugs;
    if (!Array.isArray(included) || included.length === 0) {
      return [product];
    }

    const resolved: Product[] = [];
    for (const slug of included) {
      if (typeof slug === "string" && slug.trim()) {
        const item = await resolveAddonProduct(slug, requireActive);
        if (item) {
          resolved.push(item);
        }
      }
    }
    return resolved;
  }

  async function unpackOrderAddonProducts(
    items: OrderItem[]
  ): Promise<Product[]> {
    const result: Product[] = [];
    const seenIds = new Set<string>();

    for (const item of items) {
      const product =
        (await persistence.getProductById(item.productId)) ??
        (item.productSnapshot.slug
          ? await persistence.getProductBySlug(item.productSnapshot.slug)
          : null);

      if (!product || product.type === "template") {
        continue;
      }

      const unpacked = await unpackProductItems(product, false);
      for (const addon of unpacked) {
        if (!seenIds.has(addon.id)) {
          seenIds.add(addon.id);
          result.push(addon);
        }
      }
    }

    return result;
  }

  async function processMidtransWebhook(
    payload: MidtransWebhookPayload
  ): Promise<WebhookFulfillmentResult> {
    if (!payment.verifyWebhookSignature(payload)) {
      throw new CommerceDomainError(
        "UNAUTHORIZED",
        "Signature webhook Midtrans tidak valid.",
        401
      );
    }

    const order = await persistence.getOrderByMidtransOrderId(payload.order_id);
    if (!order) {
      throw new CommerceDomainError(
        "NOT_FOUND",
        `Order '${payload.order_id}' tidak ditemukan.`,
        404
      );
    }

    if (payload.gross_amount) {
      const parsedAmount = Number(payload.gross_amount);
      if (
        !Number.isFinite(parsedAmount) ||
        Math.round(parsedAmount) !== order.totalAmount
      ) {
        throw new CommerceDomainError(
          "VALIDATION_ERROR",
          "Nominal transaksi webhook tidak sesuai dengan total order.",
          400
        );
      }
    }

    if (order.status === "paid") {
      return {
        order,
        alreadyProcessed: true,
        activatedInvitation: null,
        grantedEntitlements: [],
        subdomainConflict: Boolean(order.checkoutContext?.subdomain_conflict),
      };
    }

    const txStatus = (
      payload.transaction_status ??
      (payload.status_code === "200" ? "settlement" : "pending")
    ).toLowerCase();
    const fraudStatus = payload.fraud_status?.toLowerCase();

    if (txStatus === "expire") {
      const updated = await persistence.updateOrderStatus(order.id, {
        status: "expired",
      });
      return {
        order: updated,
        alreadyProcessed: false,
        activatedInvitation: null,
        grantedEntitlements: [],
        subdomainConflict: false,
      };
    }

    if (
      txStatus === "cancel" ||
      txStatus === "deny" ||
      (txStatus === "capture" && fraudStatus === "deny")
    ) {
      const updated = await persistence.updateOrderStatus(order.id, {
        status: "failed",
      });
      return {
        order: updated,
        alreadyProcessed: false,
        activatedInvitation: null,
        grantedEntitlements: [],
        subdomainConflict: false,
      };
    }

    const isSettled =
      txStatus === "settlement" ||
      (txStatus === "capture" && (!fraudStatus || fraudStatus === "accept"));

    if (!isSettled) {
      return {
        order,
        alreadyProcessed: false,
        activatedInvitation: null,
        grantedEntitlements: [],
        subdomainConflict: false,
      };
    }

    const now = clock.now();
    const nowIso = now.toISOString();
    const orderItems = await persistence.listOrderItems(order.id);
    const targetInvitationId = readCheckoutInvitationId(order.checkoutContext);
    const requestedSubdomain =
      typeof order.checkoutContext.subdomain === "string"
        ? order.checkoutContext.subdomain
        : undefined;

    let targetInvitation = targetInvitationId
      ? await persistence.getInvitationById(targetInvitationId)
      : null;

    let activatedInvitation: Invitation | null = null;
    let subdomainConflict = false;
    let conflictSubdomain: string | undefined;
    let conflictReason: string | undefined;

    if (
      targetInvitation &&
      requestedSubdomain &&
      targetInvitation.status === "draft"
    ) {
      const format = validateSubdomainFormat(requestedSubdomain);
      const normalized = format.normalized;

      const claimOutcome = await serializeSubdomainClaim(async () => {
        if (!format.valid) {
          return {
            conflict: true,
            reason: getSubdomainValidationMessage(format.reason, normalized),
            invitation: null as Invitation | null,
          };
        }

        const existing = await persistence.findInvitationBySubdomain(normalized);
        if (
          existing &&
          existing.id !== targetInvitation!.id &&
          existing.status !== "draft"
        ) {
          return {
            conflict: true,
            reason: `Subdomain '${normalized}' sudah lebih dahulu diklaim oleh pembayaran lain.`,
            invitation: null as Invitation | null,
          };
        }

        try {
          const updatedInv = await persistence.updateInvitation(
            targetInvitation!.id,
            {
              status: "active",
              subdomain: normalized,
              expiresAt: addYearsUtc(now, 1).toISOString(),
              updatedAt: nowIso,
            }
          );
          return {
            conflict: false,
            reason: undefined,
            invitation: updatedInv,
          };
        } catch (error) {
          if (isSubdomainConflictError(error)) {
            return {
              conflict: true,
              reason: `Subdomain '${normalized}' sudah lebih dahulu diklaim oleh pembayaran lain.`,
              invitation: null as Invitation | null,
            };
          }
          throw error;
        }
      });

      if (claimOutcome.conflict) {
        subdomainConflict = true;
        conflictSubdomain = normalized;
        conflictReason = claimOutcome.reason;
      } else if (claimOutcome.invitation) {
        targetInvitation = claimOutcome.invitation;
        activatedInvitation = claimOutcome.invitation;
      }
    }

    const updatedContext = subdomainConflict
      ? {
          ...order.checkoutContext,
          subdomain_conflict: true,
          conflict_subdomain: conflictSubdomain,
          conflict_reason: conflictReason,
        }
      : order.checkoutContext;

    const paidOrder = await persistence.updateOrderStatus(order.id, {
      status: "paid",
      paidAt: nowIso,
      checkoutContext: updatedContext,
    });

    const unpackedAddons = await unpackOrderAddonProducts(orderItems);
    const grantedEntitlements: Entitlement[] = [];

    for (const addon of unpackedAddons) {
      const isInvitationScoped =
        addon.type === "feature_upgrade" ||
        addon.metadata?.service_key === "terima_beres";

      const entitlement = await persistence.createEntitlement({
        userId: order.userId,
        productId: addon.id,
        invitationId: isInvitationScoped ? (targetInvitation?.id ?? null) : null,
        orderId: order.id,
        status: "active",
        unlockedAt: nowIso,
      });
      grantedEntitlements.push(entitlement);

      if (targetInvitation && addon.type === "feature_upgrade") {
        const featureKey = addon.metadata?.feature_key;

        if (featureKey === "remove_watermark") {
          targetInvitation = await persistence.updateInvitation(
            targetInvitation.id,
            {
              features: {
                ...targetInvitation.features,
                remove_watermark: true,
              },
              updatedAt: nowIso,
            }
          );
          if (activatedInvitation?.id === targetInvitation.id) {
            activatedInvitation = targetInvitation;
          }
        } else if (
          featureKey === "extend_1_year" &&
          targetInvitation.status !== "draft"
        ) {
          const baseDate = maxDate(
            targetInvitation.expiresAt
              ? new Date(targetInvitation.expiresAt)
              : null,
            now
          );
          const nextExpiresAt = addYearsUtc(baseDate, 1).toISOString();
          const nextStatus =
            targetInvitation.status === "expired" && targetInvitation.subdomain
              ? "active"
              : targetInvitation.status;

          targetInvitation = await persistence.updateInvitation(
            targetInvitation.id,
            {
              status: nextStatus,
              expiresAt: nextExpiresAt,
              updatedAt: nowIso,
            }
          );
          if (activatedInvitation?.id === targetInvitation.id) {
            activatedInvitation = targetInvitation;
          }
        }
      }
    }

    return {
      order: paidOrder,
      alreadyProcessed: false,
      activatedInvitation,
      grantedEntitlements,
      subdomainConflict,
    };
  }

  return {
    async listAddonStoreProducts(): Promise<Product[]> {
      const publicProducts = await persistence.listProducts({
        isPublic: true,
        isActive: true,
      });
      return publicProducts.filter((product) => ADDON_TYPES.has(product.type));
    },

    async listOrdersByUser(userId: string): Promise<Order[]> {
      return persistence.listOrdersByUser(userId);
    },

    async listUserEntitlements(userId: string): Promise<EnrichedEntitlement[]> {
      const entitlements = await persistence.listEntitlementsByUser(userId);
      const active = entitlements.filter((item) => item.status === "active");
      const productCache = new Map<string, Product | null>();

      const enriched: EnrichedEntitlement[] = [];
      for (const item of active) {
        let product = productCache.get(item.productId);
        if (product === undefined) {
          product = await persistence.getProductById(item.productId);
          productCache.set(item.productId, product);
        }
        enriched.push({
          ...item,
          product: product ?? null,
        });
      }

      return enriched;
    },

    async createCheckoutOrder(
      input: CreateCheckoutOrderInput
    ): Promise<CheckoutOrderResult> {
      const uniqueSlugs: string[] = [];
      const seenSlugs = new Set<string>();
      for (const rawSlug of input.addonSlugs) {
        const trimmed = rawSlug.trim();
        if (!trimmed) continue;
        const canonical = ADDON_SLUG_ALIASES[trimmed] ?? trimmed;
        if (!seenSlugs.has(canonical)) {
          seenSlugs.add(canonical);
          uniqueSlugs.push(trimmed);
        }
      }

      const addonProducts: Product[] = [];
      for (const slug of uniqueSlugs) {
        addonProducts.push(await requireActiveAddon(slug));
      }

      const lineProducts: Product[] = [];
      const checkoutContext: Order["checkoutContext"] = {};
      const invitationId = input.invitationId?.trim();

      if (invitationId) {
        const invitation = await persistence.getInvitationById(invitationId);
        if (!invitation) {
          throw new CommerceDomainError(
            "NOT_FOUND",
            "Undangan tidak ditemukan.",
            404
          );
        }
        if (invitation.userId !== input.userId) {
          throw new CommerceDomainError(
            "FORBIDDEN",
            "Anda tidak memiliki akses untuk melakukan checkout pada undangan ini.",
            403
          );
        }

        if (invitation.status === "draft") {
          const requestedSubdomain = input.requestedSubdomain?.trim() ?? "";
          if (!requestedSubdomain) {
            throw new CommerceDomainError(
              "VALIDATION_ERROR",
              "Subdomain wajib diisi untuk mengaktifkan undangan draft.",
              400
            );
          }

          const availability = await checkSubdomainAvailability(
            persistence,
            requestedSubdomain
          );
          if (!availability.available) {
            const isTaken = availability.reason === "taken";
            throw new CommerceDomainError(
              isTaken ? "SUBDOMAIN_UNAVAILABLE" : "VALIDATION_ERROR",
              getSubdomainValidationMessage(
                availability.reason,
                availability.normalized
              ),
              isTaken ? 409 : 400
            );
          }

          const templateProduct =
            (await persistence.getProductById(invitation.productId)) ??
            (await persistence.getProductBySlug(invitation.templateSlug));

          if (!templateProduct || !templateProduct.isActive) {
            throw new CommerceDomainError(
              "VALIDATION_ERROR",
              "Template undangan sudah tidak aktif atau tidak ditemukan.",
              400
            );
          }

          lineProducts.push(templateProduct, ...addonProducts);
          checkoutContext.invitation_id = invitation.id;
          checkoutContext.subdomain = availability.normalized;
        } else {
          if (
            input.requestedSubdomain &&
            input.requestedSubdomain.trim().length > 0
          ) {
            throw new CommerceDomainError(
              "CONFLICT",
              "Undangan ini sudah aktif dan memiliki subdomain tersendiri.",
              409
            );
          }
          if (addonProducts.length === 0) {
            throw new CommerceDomainError(
              "VALIDATION_ERROR",
              "Pilih minimal satu Add-on untuk dibeli.",
              400
            );
          }
          lineProducts.push(...addonProducts);
          checkoutContext.invitation_id = invitation.id;
        }
      } else {
        if (addonProducts.length === 0) {
          throw new CommerceDomainError(
            "VALIDATION_ERROR",
            "Pilih minimal satu Add-on atau undangan draft untuk checkout.",
            400
          );
        }

        for (const addon of addonProducts) {
          const expanded = await unpackProductItems(addon, true);
          const requiresInvitation = expanded.some(
            (item) => item.type === "feature_upgrade"
          );
          if (requiresInvitation) {
            throw new CommerceDomainError(
              "VALIDATION_ERROR",
              `Add-on '${addon.name}' membutuhkan pilihan Undangan tujuan.`,
              400
            );
          }
        }

        lineProducts.push(...addonProducts);
      }

      const totalAmount = lineProducts.reduce(
        (sum, product) => sum + product.price,
        0
      );
      const now = clock.now();
      const midtransOrderId = `ADANS-${now.getTime()}-${globalThis.crypto
        .randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

      const created = await persistence.createOrderWithItems({
        order: {
          userId: input.userId,
          midtransOrderId,
          snapToken: null,
          totalAmount,
          status: "pending",
          checkoutContext,
          paidAt: null,
          createdAt: now.toISOString(),
        },
        items: lineProducts.map((product) => ({
          productId: product.id,
          quantity: 1,
          unitPrice: product.price,
          productSnapshot: {
            slug: product.slug,
            name: product.name,
            type: product.type,
            metadata: product.metadata,
          },
        })),
      });

      const profile = await persistence.getProfileById(input.userId);
      const snap = await payment.createSnapTransaction({
        orderId: midtransOrderId,
        grossAmount: totalAmount,
        customerEmail: profile?.email || `user-${input.userId}@adans.local`,
        customerName: profile?.fullName ?? undefined,
      });

      const order = await persistence.updateOrderStatus(created.order.id, {
        snapToken: snap.token,
      });

      return {
        order,
        items: created.items,
        snapToken: snap.token,
        redirectUrl: snap.redirectUrl,
      };
    },

    async handleMidtransWebhook(
      payload: MidtransWebhookPayload
    ): Promise<WebhookFulfillmentResult> {
      const orderId = payload.order_id?.trim() ?? "";
      const existingPromise = orderId ? inFlightWebhooks.get(orderId) : undefined;
      if (existingPromise) {
        return existingPromise;
      }

      const run = processMidtransWebhook(payload).finally(() => {
        if (orderId) {
          inFlightWebhooks.delete(orderId);
        }
      });

      if (orderId) {
        inFlightWebhooks.set(orderId, run);
      }

      return run;
    },

    async resolveSubdomainConflict(
      input: ResolveSubdomainConflictInput
    ): Promise<ResolveSubdomainConflictResult> {
      const order = await persistence.getOrderById(input.orderId);
      if (!order) {
        throw new CommerceDomainError("NOT_FOUND", "Order tidak ditemukan.", 404);
      }
      if (order.userId !== input.userId) {
        throw new CommerceDomainError(
          "FORBIDDEN",
          "Anda tidak memiliki akses ke order ini.",
          403
        );
      }
      if (order.status !== "paid" || !order.checkoutContext?.subdomain_conflict) {
        throw new CommerceDomainError(
          "CONFLICT",
          "Order ini tidak berada dalam kondisi konflik subdomain yang perlu diselesaikan.",
          409
        );
      }

      const invitationId = readCheckoutInvitationId(order.checkoutContext);
      if (!invitationId) {
        throw new CommerceDomainError(
          "VALIDATION_ERROR",
          "Order tidak memiliki referensi undangan tujuan.",
          400
        );
      }

      const invitation = await persistence.getInvitationById(invitationId);
      if (!invitation) {
        throw new CommerceDomainError(
          "NOT_FOUND",
          "Undangan tidak ditemukan.",
          404
        );
      }
      if (invitation.userId !== input.userId) {
        throw new CommerceDomainError(
          "FORBIDDEN",
          "Anda tidak memiliki akses ke undangan ini.",
          403
        );
      }
      if (invitation.status !== "draft") {
        throw new CommerceDomainError(
          "CONFLICT",
          "Undangan ini sudah aktif.",
          409
        );
      }

      const availability = await checkSubdomainAvailability(
        persistence,
        input.newSubdomain
      );
      if (!availability.available) {
        const isTaken = availability.reason === "taken";
        throw new CommerceDomainError(
          isTaken ? "SUBDOMAIN_UNAVAILABLE" : "VALIDATION_ERROR",
          getSubdomainValidationMessage(
            availability.reason,
            availability.normalized
          ),
          isTaken ? 409 : 400
        );
      }

      const orderItems = await persistence.listOrderItems(order.id);
      const unpacked = await unpackOrderAddonProducts(orderItems);
      const extraExtendYears = unpacked.filter(
        (addon) =>
          addon.type === "feature_upgrade" &&
          addon.metadata?.feature_key === "extend_1_year"
      ).length;

      const now = clock.now();
      const nowIso = now.toISOString();

      const updatedInvitation = await serializeSubdomainClaim(async () => {
        try {
          return await persistence.updateInvitation(invitation.id, {
            status: "active",
            subdomain: availability.normalized,
            expiresAt: addYearsUtc(now, 1 + extraExtendYears).toISOString(),
            updatedAt: nowIso,
          });
        } catch (error) {
          if (isSubdomainConflictError(error)) {
            throw new CommerceDomainError(
              "SUBDOMAIN_UNAVAILABLE",
              `Subdomain '${availability.normalized}' baru saja diklaim oleh undangan lain.`,
              409
            );
          }
          throw error;
        }
      });

      const updatedOrder = await persistence.updateOrderStatus(order.id, {
        checkoutContext: {
          ...order.checkoutContext,
          subdomain: availability.normalized,
          subdomain_conflict: false,
        },
      });

      return {
        order: updatedOrder,
        invitation: updatedInvitation,
      };
    },
  };
}
