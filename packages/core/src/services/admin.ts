import {
  normalizeSlug,
  type CheckoutContext,
  type Invitation,
  type InvitationData,
  type Order,
  type OrderItem,
  type OrderStatus,
  type Product,
  type ProductMetadata,
  type ProductType,
  type Profile,
  type SectionConfig,
  type UserRole,
} from "@adans/shared";
import type { ClockPort, PersistencePort } from "../ports";
import {
  InvitationDomainError,
  normalizeAndValidateDraftPayload,
} from "./invitations";

export type AdminErrorCode =
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT";

export class AdminDomainError extends Error {
  constructor(
    public readonly code: AdminErrorCode,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "AdminDomainError";
  }
}

export class AdminForbiddenError extends AdminDomainError {
  constructor(
    message = "Akses ditolak. Hanya Administrator yang dapat mengakses fitur ini."
  ) {
    super("FORBIDDEN", message, 403);
    this.name = "AdminForbiddenError";
  }
}

export interface AdminOrderUserSummary {
  id: string;
  email: string;
  fullName: string | null;
}

export interface AdminTransactionRecord {
  order: Order;
  orderItems: OrderItem[];
  checkoutContext: CheckoutContext;
  user: AdminOrderUserSummary | null;
}

export interface AdminDashboardOverview {
  totalRevenuePaid: number;
  activeUsersCount: number;
  activeInvitationsCount: number;
  totalOrdersCount: number;
  recentOrders: AdminTransactionRecord[];
}

export interface AdminClientInvitationRecord {
  invitation: Invitation;
  owner: {
    id: string;
    email: string;
    fullName: string | null;
    role: UserRole;
  } | null;
  hasTerimaBeres: boolean;
}

export interface AdminCustomerRecord {
  profile: Profile;
  invitations: Invitation[];
  paidTotal: number;
  ordersCount: number;
  hasTerimaBeres: boolean;
}

export interface ImpersonateUpdateInvitationPatch {
  contentData?: InvitationData;
  activeSections?: SectionConfig;
}

export interface CreateCatalogProductInput {
  slug: string;
  type: ProductType;
  name: string;
  description?: string | null;
  price: number;
  thumbnailUrl?: string | null;
  isPublic?: boolean;
  isActive?: boolean;
  metadata?: ProductMetadata;
}

export interface UpdateCatalogProductPatch {
  slug?: string;
  type?: ProductType;
  name?: string;
  description?: string | null;
  price?: number;
  thumbnailUrl?: string | null;
  isPublic?: boolean;
  isActive?: boolean;
  metadata?: ProductMetadata;
}

export interface AssignPrivateTemplateInput {
  productId: string;
  targetUserId: string;
}

export interface AdminService {
  assertAdmin(actorUserId: string): Promise<Profile>;
  getDashboardOverview(actorUserId: string): Promise<AdminDashboardOverview>;
  listTransactions(
    actorUserId: string,
    statusFilter?: OrderStatus | "all"
  ): Promise<AdminTransactionRecord[]>;
  listCatalogProducts(actorUserId: string): Promise<Product[]>;
  createCatalogProduct(
    actorUserId: string,
    input: CreateCatalogProductInput
  ): Promise<Product>;
  updateCatalogProduct(
    actorUserId: string,
    productId: string,
    patch: UpdateCatalogProductPatch
  ): Promise<Product>;
  assignPrivateTemplateToUser(
    actorUserId: string,
    input: AssignPrivateTemplateInput
  ): Promise<Product>;
  listClientInvitations(
    actorUserId: string
  ): Promise<AdminClientInvitationRecord[]>;
  listCustomers(actorUserId: string): Promise<AdminCustomerRecord[]>;
  impersonateUpdateInvitation(
    actorUserId: string,
    invitationId: string,
    patch: ImpersonateUpdateInvitationPatch
  ): Promise<Invitation>;
}

const VALID_PRODUCT_TYPES = new Set<ProductType>([
  "template",
  "digital_product",
  "feature_upgrade",
  "service",
  "bundle",
]);

function normalizeOptionalText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeProductMetadata(
  metadata: ProductMetadata | undefined
): ProductMetadata {
  if (!metadata || typeof metadata !== "object") {
    return {};
  }
  const next: ProductMetadata = { ...metadata };

  if ("delivery_url" in next) {
    if (typeof next.delivery_url === "string") {
      const trimmed = next.delivery_url.trim();
      if (trimmed.length === 0) {
        next.delivery_url = null;
      } else {
        if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith("/")) {
          throw new AdminDomainError(
            "VALIDATION_ERROR",
            "Delivery URL harus diawali http://, https://, atau path relatif /.",
            400
          );
        }
        next.delivery_url = trimmed;
      }
    } else if (next.delivery_url !== null && next.delivery_url !== undefined) {
      throw new AdminDomainError(
        "VALIDATION_ERROR",
        "Delivery URL harus berupa teks atau kosong.",
        400
      );
    }
  }

  if ("assigned_user_ids" in next && next.assigned_user_ids !== undefined) {
    if (!Array.isArray(next.assigned_user_ids)) {
      throw new AdminDomainError(
        "VALIDATION_ERROR",
        "assigned_user_ids harus berupa daftar ID pengguna.",
        400
      );
    }
    const deduped: string[] = [];
    for (const rawId of next.assigned_user_ids) {
      if (typeof rawId === "string" && rawId.trim().length > 0) {
        const clean = rawId.trim();
        if (!deduped.includes(clean)) {
          deduped.push(clean);
        }
      }
    }
    next.assigned_user_ids = deduped;
  }

  return next;
}

function isSlugConflictError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  return code === "PRODUCT_SLUG_CONFLICT" || code === "23505";
}

export function createAdminService(
  persistence: PersistencePort,
  clock: ClockPort
): AdminService {
  async function assertAdmin(actorUserId: string): Promise<Profile> {
    const trimmed = actorUserId.trim();
    if (!trimmed) {
      throw new AdminForbiddenError();
    }
    const profile = await persistence.getProfileById(trimmed);
    if (!profile || profile.role !== "admin") {
      throw new AdminForbiddenError();
    }
    return profile;
  }

  async function buildTransactionRecords(
    orders: Order[],
    profilesById: Map<string, Profile>
  ): Promise<AdminTransactionRecord[]> {
    const sorted = orders
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const itemsByOrder = await Promise.all(
      sorted.map((order) => persistence.listOrderItems(order.id))
    );

    return sorted.map((order, index) => {
      const owner = profilesById.get(order.userId);
      return {
        order,
        orderItems: itemsByOrder[index] ?? [],
        checkoutContext: order.checkoutContext ?? {},
        user: owner
          ? {
              id: owner.id,
              email: owner.email,
              fullName: owner.fullName,
            }
          : null,
      };
    });
  }

  return {
    assertAdmin,

    async getDashboardOverview(
      actorUserId: string
    ): Promise<AdminDashboardOverview> {
      await assertAdmin(actorUserId);

      const [profiles, invitations, orders] = await Promise.all([
        persistence.listAllProfiles(),
        persistence.listAllInvitations(),
        persistence.listAllOrders(),
      ]);

      const profilesById = new Map(profiles.map((p) => [p.id, p]));
      const totalRevenuePaid = orders.reduce(
        (sum, order) => (order.status === "paid" ? sum + order.totalAmount : sum),
        0
      );
      const activeUsersCount = profiles.filter(
        (profile) => profile.role === "user"
      ).length;
      const activeInvitationsCount = invitations.filter(
        (invitation) => invitation.status === "active"
      ).length;
      const sortedOrders = orders
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 10);
      const recentOrders = await buildTransactionRecords(
        sortedOrders,
        profilesById
      );

      return {
        totalRevenuePaid,
        activeUsersCount,
        activeInvitationsCount,
        totalOrdersCount: orders.length,
        recentOrders,
      };
    },

    async listTransactions(
      actorUserId: string,
      statusFilter?: OrderStatus | "all"
    ): Promise<AdminTransactionRecord[]> {
      await assertAdmin(actorUserId);

      const [profiles, orders] = await Promise.all([
        persistence.listAllProfiles(),
        persistence.listAllOrders(),
      ]);
      const profilesById = new Map(profiles.map((p) => [p.id, p]));
      const filtered =
        statusFilter && statusFilter !== "all"
          ? orders.filter((order) => order.status === statusFilter)
          : orders;

      return buildTransactionRecords(filtered, profilesById);
    },

    async listCatalogProducts(actorUserId: string): Promise<Product[]> {
      await assertAdmin(actorUserId);
      return persistence.listProducts();
    },

    async createCatalogProduct(
      actorUserId: string,
      input: CreateCatalogProductInput
    ): Promise<Product> {
      await assertAdmin(actorUserId);

      const normalizedSlug = normalizeSlug(input.slug ?? "");
      if (!normalizedSlug) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Slug produk wajib diisi dengan format huruf kecil dan tanda hubung.",
          400
        );
      }
      if (!VALID_PRODUCT_TYPES.has(input.type)) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Tipe produk tidak valid.",
          400
        );
      }
      const trimmedName = (input.name ?? "").trim();
      if (!trimmedName) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Nama produk wajib diisi.",
          400
        );
      }
      if (
        typeof input.price !== "number" ||
        !Number.isInteger(input.price) ||
        input.price < 0
      ) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Harga produk harus berupa bilangan bulat >= 0.",
          400
        );
      }

      const existing = await persistence.getProductBySlug(normalizedSlug);
      if (existing) {
        throw new AdminDomainError(
          "CONFLICT",
          `Produk dengan slug '${normalizedSlug}' sudah terdaftar.`,
          409
        );
      }

      const normalizedMetadata = normalizeProductMetadata(input.metadata);

      try {
        return await persistence.createProduct({
          slug: normalizedSlug,
          type: input.type,
          name: trimmedName,
          description: normalizeOptionalText(input.description),
          price: input.price,
          thumbnailUrl: normalizeOptionalText(input.thumbnailUrl),
          isPublic: input.isPublic ?? true,
          isActive: input.isActive ?? true,
          metadata: normalizedMetadata,
          createdAt: clock.now().toISOString(),
        });
      } catch (error) {
        if (isSlugConflictError(error)) {
          throw new AdminDomainError(
            "CONFLICT",
            `Produk dengan slug '${normalizedSlug}' sudah terdaftar.`,
            409
          );
        }
        throw error;
      }
    },

    async updateCatalogProduct(
      actorUserId: string,
      productId: string,
      patch: UpdateCatalogProductPatch
    ): Promise<Product> {
      await assertAdmin(actorUserId);

      const existing = await persistence.getProductById(productId);
      if (!existing) {
        throw new AdminDomainError(
          "NOT_FOUND",
          "Produk tidak ditemukan.",
          404
        );
      }

      let nextSlug: string | undefined;
      if (patch.slug !== undefined) {
        const normalizedSlug = normalizeSlug(patch.slug);
        if (!normalizedSlug) {
          throw new AdminDomainError(
            "VALIDATION_ERROR",
            "Slug produk tidak valid.",
            400
          );
        }
        if (normalizedSlug !== existing.slug) {
          const conflict = await persistence.getProductBySlug(normalizedSlug);
          if (conflict && conflict.id !== existing.id) {
            throw new AdminDomainError(
              "CONFLICT",
              `Produk dengan slug '${normalizedSlug}' sudah terdaftar.`,
              409
            );
          }
        }
        nextSlug = normalizedSlug;
      }

      if (patch.type !== undefined && !VALID_PRODUCT_TYPES.has(patch.type)) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Tipe produk tidak valid.",
          400
        );
      }

      let nextName: string | undefined;
      if (patch.name !== undefined) {
        const trimmedName = patch.name.trim();
        if (!trimmedName) {
          throw new AdminDomainError(
            "VALIDATION_ERROR",
            "Nama produk wajib diisi.",
            400
          );
        }
        nextName = trimmedName;
      }

      if (
        patch.price !== undefined &&
        (typeof patch.price !== "number" ||
          !Number.isInteger(patch.price) ||
          patch.price < 0)
      ) {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Harga produk harus berupa bilangan bulat >= 0.",
          400
        );
      }

      const mergedMetadata =
        patch.metadata !== undefined
          ? {
              ...(existing.metadata ?? {}),
              ...normalizeProductMetadata(patch.metadata),
            }
          : undefined;

      try {
        return await persistence.updateProduct(existing.id, {
          ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
          ...(patch.type !== undefined ? { type: patch.type } : {}),
          ...(nextName !== undefined ? { name: nextName } : {}),
          ...(patch.description !== undefined
            ? { description: normalizeOptionalText(patch.description) }
            : {}),
          ...(patch.price !== undefined ? { price: patch.price } : {}),
          ...(patch.thumbnailUrl !== undefined
            ? { thumbnailUrl: normalizeOptionalText(patch.thumbnailUrl) }
            : {}),
          ...(patch.isPublic !== undefined ? { isPublic: patch.isPublic } : {}),
          ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
          ...(mergedMetadata !== undefined ? { metadata: mergedMetadata } : {}),
          updatedAt: clock.now().toISOString(),
        });
      } catch (error) {
        if (isSlugConflictError(error)) {
          throw new AdminDomainError(
            "CONFLICT",
            "Slug produk sudah digunakan oleh produk lain.",
            409
          );
        }
        throw error;
      }
    },

    async assignPrivateTemplateToUser(
      actorUserId: string,
      input: AssignPrivateTemplateInput
    ): Promise<Product> {
      await assertAdmin(actorUserId);

      const product = await persistence.getProductById(input.productId);
      if (!product) {
        throw new AdminDomainError(
          "NOT_FOUND",
          "Produk template tidak ditemukan.",
          404
        );
      }
      if (product.type !== "template") {
        throw new AdminDomainError(
          "VALIDATION_ERROR",
          "Hanya produk bertipe template yang dapat di-assign secara privat.",
          400
        );
      }

      const targetUser = await persistence.getProfileById(input.targetUserId);
      if (!targetUser) {
        throw new AdminDomainError(
          "NOT_FOUND",
          "Akun pengguna tujuan tidak ditemukan.",
          404
        );
      }

      const currentIds = Array.isArray(product.metadata?.assigned_user_ids)
        ? product.metadata.assigned_user_ids.filter(
            (id): id is string => typeof id === "string" && id.trim().length > 0
          )
        : [];

      const nextAssignedIds = currentIds.includes(targetUser.id)
        ? currentIds
        : [...currentIds, targetUser.id];

      return persistence.updateProduct(product.id, {
        isPublic: false,
        metadata: {
          ...(product.metadata ?? {}),
          assigned_user_ids: nextAssignedIds,
        },
        updatedAt: clock.now().toISOString(),
      });
    },

    async listClientInvitations(
      actorUserId: string
    ): Promise<AdminClientInvitationRecord[]> {
      await assertAdmin(actorUserId);

      const [profiles, invitations, orders, terimaBeresProduct] =
        await Promise.all([
          persistence.listAllProfiles(),
          persistence.listAllInvitations(),
          persistence.listAllOrders(),
          persistence.getProductBySlug("jasa-terima-beres"),
        ]);

      const profilesById = new Map(profiles.map((p) => [p.id, p]));
      const terimaBeresOwners = new Set<string>();
      const paidOrders = orders.filter((order) => order.status === "paid");

      const paidItems = await Promise.all(
        paidOrders.map((order) => persistence.listOrderItems(order.id))
      );
      paidOrders.forEach((order, index) => {
        const items = paidItems[index] ?? [];
        if (
          items.some(
            (item) =>
              item.productSnapshot?.slug === "jasa-terima-beres" ||
              (terimaBeresProduct !== null &&
                item.productId === terimaBeresProduct.id)
          )
        ) {
          terimaBeresOwners.add(order.userId);
        }
      });

      if (terimaBeresProduct) {
        const ownerIds = new Set(invitations.map((inv) => inv.userId));
        await Promise.all(
          Array.from(ownerIds).map(async (ownerId) => {
            if (terimaBeresOwners.has(ownerId)) return;
            const entitlements = await persistence.listEntitlementsByUser(ownerId);
            if (
              entitlements.some(
                (ent) =>
                  ent.status === "active" &&
                  ent.productId === terimaBeresProduct.id
              )
            ) {
              terimaBeresOwners.add(ownerId);
            }
          })
        );
      }

      return invitations
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((invitation) => {
          const owner = profilesById.get(invitation.userId);
          return {
            invitation,
            owner: owner
              ? {
                  id: owner.id,
                  email: owner.email,
                  fullName: owner.fullName,
                  role: owner.role,
                }
              : null,
            hasTerimaBeres: terimaBeresOwners.has(invitation.userId),
          };
        });
    },

    async listCustomers(actorUserId: string): Promise<AdminCustomerRecord[]> {
      await assertAdmin(actorUserId);

      const [profiles, invitations, orders, terimaBeresProduct] =
        await Promise.all([
          persistence.listAllProfiles(),
          persistence.listAllInvitations(),
          persistence.listAllOrders(),
          persistence.getProductBySlug("jasa-terima-beres"),
        ]);

      const customerProfiles = profiles.filter((p) => p.role !== "admin");
      const paidOrders = orders.filter((order) => order.status === "paid");
      const paidItems = await Promise.all(
        paidOrders.map((order) => persistence.listOrderItems(order.id))
      );

      const terimaBeresUsers = new Set<string>();
      paidOrders.forEach((order, index) => {
        const items = paidItems[index] ?? [];
        if (
          items.some(
            (item) =>
              item.productSnapshot?.slug === "jasa-terima-beres" ||
              (terimaBeresProduct !== null &&
                item.productId === terimaBeresProduct.id)
          )
        ) {
          terimaBeresUsers.add(order.userId);
        }
      });

      const entitlementsList = await Promise.all(
        customerProfiles.map((profile) =>
          persistence.listEntitlementsByUser(profile.id)
        )
      );
      customerProfiles.forEach((profile, index) => {
        if (
          terimaBeresProduct &&
          (entitlementsList[index] ?? []).some(
            (ent) =>
              ent.status === "active" &&
              ent.productId === terimaBeresProduct.id
          )
        ) {
          terimaBeresUsers.add(profile.id);
        }
      });

      return customerProfiles.map((profile) => {
        const userInvitations = invitations.filter(
          (inv) => inv.userId === profile.id
        );
        const userOrders = orders.filter((order) => order.userId === profile.id);
        const paidTotal = userOrders.reduce(
          (sum, order) =>
            order.status === "paid" ? sum + order.totalAmount : sum,
          0
        );

        return {
          profile,
          invitations: userInvitations,
          paidTotal,
          ordersCount: userOrders.length,
          hasTerimaBeres: terimaBeresUsers.has(profile.id),
        };
      });
    },

    async impersonateUpdateInvitation(
      actorUserId: string,
      invitationId: string,
      patch: ImpersonateUpdateInvitationPatch
    ): Promise<Invitation> {
      await assertAdmin(actorUserId);

      const existing = await persistence.getInvitationById(invitationId);
      if (!existing) {
        throw new AdminDomainError(
          "NOT_FOUND",
          "Undangan klien tidak ditemukan.",
          404
        );
      }

      let validated: {
        contentData: InvitationData;
        activeSections: SectionConfig;
      };
      try {
        validated = normalizeAndValidateDraftPayload({
          contentData: patch.contentData ?? existing.contentData,
          activeSections: patch.activeSections ?? existing.activeSections,
        });
      } catch (error) {
        if (error instanceof InvitationDomainError) {
          throw new AdminDomainError(
            "VALIDATION_ERROR",
            error.message,
            error.statusCode
          );
        }
        throw error;
      }

      return persistence.updateInvitation(existing.id, {
        ...(patch.contentData !== undefined
          ? { contentData: validated.contentData }
          : {}),
        ...(patch.activeSections !== undefined
          ? { activeSections: validated.activeSections }
          : {}),
        updatedAt: clock.now().toISOString(),
      });
    },
  };
}
