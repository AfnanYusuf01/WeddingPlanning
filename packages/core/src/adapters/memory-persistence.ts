import {
  DEFAULT_SECTIONS,
  type BudgetItem,
  type Entitlement,
  type Guest,
  type Invitation,
  type Order,
  type OrderItem,
  type Product,
  type Rsvp,
  type VisitLog,
} from "@adans/shared";
import {
  allocateUniqueGuestSlug,
  type ClockPort,
  type CreateBudgetItemInput,
  type CreateEntitlementInput,
  type CreateGuestItemInput,
  type CreateOrderWithItemsInput,
  type CreateProductInput,
  type CreateRsvpInput,
  type ListRsvpsOptions,
  type PersistencePort,
  type ProductFilter,
  type RecordVisitInput,
  type UpdateBudgetItemPatch,
  type UpdateOrderStatusPatch,
  type UpdateProductPatch,
} from "../ports";

const SEED_TIMESTAMP = "2026-01-01T00:00:00.000Z";

export const SEED_PRODUCTS: Product[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    slug: "modern-minimal",
    type: "template",
    name: "Modern Minimal",
    description:
      "Desain editorial minimalis dengan latar putih bersih, garis pemisah simetris tipis, serta tipografi serif dan sans-serif kontras tinggi.",
    price: 99000,
    thumbnailUrl: "/images/templates/modern-minimal.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "minimalist",
      tagline: "Minimalist Editorial",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    slug: "classic-paper",
    type: "template",
    name: "Classic Paper",
    description:
      "Nuansa kertas bertekstur ivory hangat bergaya vintage deckle-edge dengan pembuka amplop segel lilin dan tipografi klasik beraksen emas tua.",
    price: 129000,
    thumbnailUrl: "/images/templates/classic-paper.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "vintage",
      tagline: "Vintage Deckle-Edge",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000003",
    slug: "floral-garden",
    type: "template",
    name: "Floral Garden",
    description:
      "Desain botani romantis dengan palet sage green dan krem pastel, bingkai arch elegan, serta ornamen dedaunan SVG ringan.",
    price: 119000,
    thumbnailUrl: "/images/templates/floral-garden.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "botanical",
      tagline: "Romantic Botanical",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000004",
    slug: "traditional-java",
    type: "template",
    name: "Traditional Java",
    description:
      "Nuansa adat Jawa klasik dengan ornamen Gunungan Wayang, palet coklat sogan keraton, motif batik kawung, dan animasi 3D interaktif.",
    price: 139000,
    thumbnailUrl: "/images/templates/traditional-java.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "vintage",
      tagline: "Kraton Sogan & Wayang Gunungan",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000005",
    slug: "luxurious-javanese",
    type: "template",
    name: "Luxurious Javanese",
    description:
      "Kemewahan adat Jawa modern dengan porselen putih mutiara, aksen champagne gold, mahkota pendopo 3D, dan animasi elegan.",
    price: 159000,
    thumbnailUrl: "/images/templates/luxurious-javanese.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "vintage",
      tagline: "Royal Champagne Gold & Kraton Porcelain",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000006",
    slug: "seri-kesuma",
    type: "template",
    name: "Seri Kesuma",
    description:
      "Desain Nusantara hangat memadukan rosewood terracotta, motif songket emas, tipografi klasik, dan efek 3D berlapis.",
    price: 149000,
    thumbnailUrl: "/images/templates/seri-kesuma.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "vintage",
      tagline: "Nusantara Terracotta & Songket Emas",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000007",
    slug: "romantic-gothic",
    type: "template",
    name: "Romantic Gothic",
    description:
      "Estetika velvet malam dramatis berpadu lengkung katedral gotik, aksen crimson rosewood, dan panggung sampul 3D interaktif.",
    price: 149000,
    thumbnailUrl: "/images/templates/romantic-gothic.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "minimalist",
      tagline: "Nocturnal Velvet & Crimson Cathedral",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000008",
    slug: "lovelisse",
    type: "template",
    name: "Lovelisse",
    description:
      "Desain editorial romantis Pearl Blush & Rosewood terinspirasi Lovelisse Signature dengan gerbang arch 3D dan kartu hadiah satin.",
    price: 139000,
    thumbnailUrl: "/images/templates/lovelisse.svg",
    isPublic: true,
    isActive: true,
    metadata: {
      category: "botanical",
      tagline: "Romantic Pearl & Rosewood",
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000101",
    slug: "wedding-budget-planner",
    type: "digital_product",
    name: "Wedding Budget Planner",
    description:
      "Tabel interaktif estimasi vs biaya aktual, status pembayaran DP/Lunas per kategori vendor, dan ekspor CSV.",
    price: 49000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      internal_route: "/dashboard/addons/budget-planner",
      delivery_url: null,
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    slug: "remove-watermark",
    type: "feature_upgrade",
    name: "Hapus Watermark Platform",
    description:
      "Tampilan footer undangan bersih 100% atas nama mempelai tanpa atribusi platform.",
    price: 35000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      feature_key: "remove_watermark",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    slug: "extend-1-year",
    type: "feature_upgrade",
    name: "Perpanjang Masa Aktif +1 Tahun",
    description:
      "Tambahkan masa aktif undangan selama 1 tahun penuh dari tanggal kedaluwarsa saat ini.",
    price: 45000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      feature_key: "extend_1_year",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    slug: "jasa-terima-beres",
    type: "service",
    name: "Jasa Terima Beres",
    description:
      "Tim admin membantu input data mempelai, jadwal acara, galeri foto, dan setup daftar tamu via WhatsApp.",
    price: 99000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      service_key: "terima_beres",
      whatsapp_number: "6281234567890",
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: "00000000-0000-4000-8000-000000000105",
    slug: "bundle-hemat-nikah",
    type: "bundle",
    name: "Bundle Hemat Nikah",
    description:
      "Paket hemat berisi Wedding Budget Planner, Hapus Watermark Platform, dan Perpanjang Masa Aktif +1 Tahun.",
    price: 119000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      included_slugs: [
        "wedding-budget-planner",
        "remove-watermark",
        "extend-1-year",
      ],
    },
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  },
];

type Profile = import("@adans/shared").Profile;
type CreateDraftInvitationInput = import("../ports").CreateDraftInvitationInput;
type UpdateInvitationPatch = import("../ports").UpdateInvitationPatch;
type UpsertProfileInput = import("../ports").UpsertProfileInput;

export interface MemorySeed {
  products?: Product[];
  invitations?: Invitation[];
  profiles?: Profile[];
  guests?: Guest[];
  rsvps?: Rsvp[];
  visitLogs?: VisitLog[];
  orders?: Order[];
  orderItems?: OrderItem[];
  entitlements?: Entitlement[];
  budgetItems?: BudgetItem[];
}

export class SystemClock implements ClockPort {
  now(): Date {
    return new Date();
  }
}

export class MemoryPersistence implements PersistencePort {
  private readonly products: Product[];
  private readonly invitations: Invitation[];
  private readonly profiles: Profile[];
  private readonly guests: Guest[];
  private readonly rsvps: Rsvp[];
  private readonly visitLogs: VisitLog[];
  private nextVisitLogId: number;
  private readonly orders: Order[];
  private readonly orderItems: OrderItem[];
  private readonly entitlements: Entitlement[];
  private readonly budgetItems: BudgetItem[];

  constructor(seed: MemorySeed = {}) {
    this.products = (seed.products ?? SEED_PRODUCTS).map((item) =>
      structuredClone(item)
    );
    this.invitations = (seed.invitations ?? []).map((item) =>
      structuredClone(item)
    );
    this.profiles = (seed.profiles ?? []).map((item) =>
      structuredClone(item)
    );
    this.guests = (seed.guests ?? []).map((item) => structuredClone(item));
    this.rsvps = (seed.rsvps ?? []).map((item) => structuredClone(item));
    this.visitLogs = (seed.visitLogs ?? []).map((item) =>
      structuredClone(item)
    );
    this.nextVisitLogId =
      this.visitLogs.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    this.orders = (seed.orders ?? []).map((item) => structuredClone(item));
    this.orderItems = (seed.orderItems ?? []).map((item) =>
      structuredClone(item)
    );
    this.entitlements = (seed.entitlements ?? []).map((item) =>
      structuredClone(item)
    );
    this.budgetItems = (seed.budgetItems ?? []).map((item) =>
      structuredClone(item)
    );
  }

  async listProducts(filter?: ProductFilter): Promise<Product[]> {
    return this.products
      .filter((product) => {
        if (filter?.type !== undefined && product.type !== filter.type) {
          return false;
        }
        if (
          filter?.isPublic !== undefined &&
          product.isPublic !== filter.isPublic
        ) {
          return false;
        }
        if (
          filter?.isActive !== undefined &&
          product.isActive !== filter.isActive
        ) {
          return false;
        }
        return true;
      })
      .map((item) => structuredClone(item));
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const match = this.products.find((product) => product.slug === slug);
    return match ? structuredClone(match) : null;
  }

  async getProductById(id: string): Promise<Product | null> {
    const match = this.products.find((product) => product.id === id);
    return match ? structuredClone(match) : null;
  }

  async createProduct(input: CreateProductInput): Promise<Product> {
    const normalizedSlug = input.slug.trim().toLowerCase();
    const conflict = this.products.find(
      (product) => product.slug.toLowerCase() === normalizedSlug
    );
    if (conflict) {
      const err = new Error(
        `Product slug '${normalizedSlug}' already exists`
      ) as Error & { code?: string };
      err.code = "PRODUCT_SLUG_CONFLICT";
      throw err;
    }

    const nowIso = input.createdAt ?? new Date().toISOString();
    const created: Product = {
      id: globalThis.crypto.randomUUID(),
      slug: normalizedSlug,
      type: input.type,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      thumbnailUrl: input.thumbnailUrl ?? null,
      isPublic: input.isPublic ?? true,
      isActive: input.isActive ?? true,
      metadata: structuredClone(input.metadata ?? {}),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.products.push(created);
    return structuredClone(created);
  }

  async updateProduct(id: string, patch: UpdateProductPatch): Promise<Product> {
    const index = this.products.findIndex((product) => product.id === id);
    if (index < 0) {
      throw new Error(`Product '${id}' not found`);
    }

    const current = this.products[index]!;
    if (patch.slug !== undefined) {
      const normalizedSlug = patch.slug.trim().toLowerCase();
      const conflict = this.products.find(
        (product) =>
          product.id !== id && product.slug.toLowerCase() === normalizedSlug
      );
      if (conflict) {
        const err = new Error(
          `Product slug '${normalizedSlug}' already exists`
        ) as Error & { code?: string };
        err.code = "PRODUCT_SLUG_CONFLICT";
        throw err;
      }
    }

    const updated: Product = {
      ...current,
      ...(patch.slug !== undefined
        ? { slug: patch.slug.trim().toLowerCase() }
        : {}),
      ...(patch.type !== undefined ? { type: patch.type } : {}),
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.description !== undefined
        ? { description: patch.description }
        : {}),
      ...(patch.price !== undefined ? { price: patch.price } : {}),
      ...(patch.thumbnailUrl !== undefined
        ? { thumbnailUrl: patch.thumbnailUrl }
        : {}),
      ...(patch.isPublic !== undefined ? { isPublic: patch.isPublic } : {}),
      ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
      ...(patch.metadata !== undefined
        ? { metadata: structuredClone(patch.metadata) }
        : {}),
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    this.products[index] = updated;
    return structuredClone(updated);
  }

  async findInvitationBySubdomain(
    subdomain: string
  ): Promise<Invitation | null> {
    const normalized = subdomain.trim().toLowerCase();
    const match = this.invitations.find(
      (invitation) =>
        invitation.subdomain !== null &&
        invitation.subdomain.toLowerCase() === normalized
    );
    return match ? structuredClone(match) : null;
  }

  async getProfileById(userId: string): Promise<Profile | null> {
    const match = this.profiles.find((profile) => profile.id === userId);
    return match ? structuredClone(match) : null;
  }

  async listAllProfiles(): Promise<Profile[]> {
    return this.profiles
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => structuredClone(item));
  }

  async upsertProfile(input: UpsertProfileInput): Promise<Profile> {
    const existingIndex = this.profiles.findIndex(
      (profile) => profile.id === input.id
    );
    if (existingIndex >= 0) {
      const existing = this.profiles[existingIndex]!;
      const updated: Profile = {
        ...existing,
        email: input.email,
        fullName:
          input.fullName !== undefined ? input.fullName : existing.fullName,
        role: input.role ?? existing.role,
      };
      this.profiles[existingIndex] = updated;
      return structuredClone(updated);
    }

    const created: Profile = {
      id: input.id,
      email: input.email,
      fullName: input.fullName ?? null,
      role: input.role ?? "user",
      createdAt: new Date().toISOString(),
    };
    this.profiles.push(created);
    return structuredClone(created);
  }

  async listTemplatesForUser(userId: string): Promise<Product[]> {
    return this.products
      .filter((product) => {
        if (product.type !== "template" || !product.isActive) {
          return false;
        }
        if (product.isPublic) {
          return true;
        }
        const assigned = product.metadata?.assigned_user_ids;
        return Array.isArray(assigned) && assigned.includes(userId);
      })
      .map((item) => structuredClone(item));
  }

  async listInvitationsByUser(userId: string): Promise<Invitation[]> {
    return this.invitations
      .filter((invitation) => invitation.userId === userId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((item) => structuredClone(item));
  }

  async listAllInvitations(): Promise<Invitation[]> {
    return this.invitations
      .slice()
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((item) => structuredClone(item));
  }

  async getInvitationById(id: string): Promise<Invitation | null> {
    const match = this.invitations.find((invitation) => invitation.id === id);
    return match ? structuredClone(match) : null;
  }

  async createDraftInvitation(
    input: CreateDraftInvitationInput
  ): Promise<Invitation> {
    const nowIso = input.createdAt ?? new Date().toISOString();
    const created: Invitation = {
      id: globalThis.crypto.randomUUID(),
      userId: input.userId,
      productId: input.productId,
      templateSlug: input.templateSlug,
      subdomain: null,
      status: "draft",
      expiresAt: null,
      schemaVersion: input.schemaVersion ?? 1,
      contentData: structuredClone(input.contentData),
      activeSections: structuredClone(input.activeSections),
      features: structuredClone(input.features),
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.invitations.push(created);
    return structuredClone(created);
  }

  async updateInvitation(
    id: string,
    patch: UpdateInvitationPatch
  ): Promise<Invitation> {
    const index = this.invitations.findIndex(
      (invitation) => invitation.id === id
    );
    if (index < 0) {
      throw new Error(`Invitation '${id}' not found`);
    }

    const current = this.invitations[index]!;
    if (patch.subdomain !== undefined && patch.subdomain !== null) {
      const normalized = patch.subdomain.trim().toLowerCase();
      const conflict = this.invitations.find(
        (inv) =>
          inv.id !== id &&
          inv.status !== "draft" &&
          inv.subdomain !== null &&
          inv.subdomain.toLowerCase() === normalized
      );
      if (conflict) {
        const err = new Error(
          `Subdomain '${normalized}' is already claimed by another invitation`
        ) as Error & { code?: string };
        err.code = "SUBDOMAIN_CONFLICT";
        throw err;
      }
    }

    const updated: Invitation = {
      ...current,
      ...(patch.productId !== undefined ? { productId: patch.productId } : {}),
      ...(patch.templateSlug !== undefined
        ? { templateSlug: patch.templateSlug }
        : {}),
      ...(patch.contentData !== undefined
        ? { contentData: structuredClone(patch.contentData) }
        : {}),
      ...(patch.activeSections !== undefined
        ? { activeSections: structuredClone(patch.activeSections) }
        : {}),
      ...(patch.features !== undefined
        ? { features: structuredClone(patch.features) }
        : {}),
      ...(patch.subdomain !== undefined ? { subdomain: patch.subdomain } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.expiresAt !== undefined ? { expiresAt: patch.expiresAt } : {}),
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    this.invitations[index] = updated;
    return structuredClone(updated);
  }

  async listGuestsByInvitation(invitationId: string): Promise<Guest[]> {
    return this.guests
      .filter((guest) => guest.invitationId === invitationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((item) => structuredClone(item));
  }

  async findGuestBySlug(
    invitationId: string,
    slugName: string
  ): Promise<Guest | null> {
    const normalized = slugName.trim().toLowerCase();
    const match = this.guests.find(
      (guest) =>
        guest.invitationId === invitationId &&
        guest.slugName.toLowerCase() === normalized
    );
    return match ? structuredClone(match) : null;
  }

  async createGuests(
    invitationId: string,
    items: CreateGuestItemInput[]
  ): Promise<Guest[]> {
    if (items.length === 0) return [];

    const usedSlugs = new Set(
      this.guests
        .filter((guest) => guest.invitationId === invitationId)
        .map((guest) => guest.slugName.toLowerCase())
    );

    const created: Guest[] = [];
    for (const item of items) {
      const slugName = allocateUniqueGuestSlug(item.slugName, usedSlugs);
      const guest: Guest = {
        id: globalThis.crypto.randomUUID(),
        invitationId,
        name: item.name,
        slugName,
        phoneNumber: item.phoneNumber ?? null,
        visitCount: 0,
        lastVisitedAt: null,
        createdAt: item.createdAt ?? new Date().toISOString(),
      };
      this.guests.push(guest);
      created.push(structuredClone(guest));
    }

    return created;
  }

  async deleteGuest(invitationId: string, guestId: string): Promise<boolean> {
    const index = this.guests.findIndex(
      (guest) => guest.invitationId === invitationId && guest.id === guestId
    );
    if (index < 0) {
      return false;
    }
    this.guests.splice(index, 1);
    return true;
  }

  async recordVisit(input: RecordVisitInput): Promise<VisitLog> {
    const log: VisitLog = {
      id: this.nextVisitLogId++,
      invitationId: input.invitationId,
      guestId: input.guestId,
      visitedAt: input.visitedAt,
      deviceType: input.deviceType,
      userAgent: input.userAgent,
    };
    this.visitLogs.push(log);

    if (input.guestId) {
      const guest = this.guests.find(
        (item) =>
          item.id === input.guestId && item.invitationId === input.invitationId
      );
      if (guest) {
        guest.visitCount += 1;
        guest.lastVisitedAt = input.visitedAt;
      }
    }

    return structuredClone(log);
  }

  async listVisitLogsByInvitation(invitationId: string): Promise<VisitLog[]> {
    return this.visitLogs
      .filter((log) => log.invitationId === invitationId)
      .sort((a, b) => b.visitedAt.localeCompare(a.visitedAt))
      .map((item) => structuredClone(item));
  }

  async listRsvpsByInvitation(
    invitationId: string,
    options: ListRsvpsOptions
  ): Promise<Rsvp[]> {
    return this.rsvps
      .filter(
        (rsvp) =>
          rsvp.invitationId === invitationId &&
          (options.includeHidden || !rsvp.isHidden)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => structuredClone(item));
  }

  async createRsvp(input: CreateRsvpInput): Promise<Rsvp> {
    const rsvp: Rsvp = {
      id: globalThis.crypto.randomUUID(),
      invitationId: input.invitationId,
      guestName: input.guestName,
      attendance: input.attendance,
      pax: input.pax,
      message: input.message ?? null,
      isHidden: input.isHidden ?? false,
      createdAt: input.createdAt ?? new Date().toISOString(),
    };
    this.rsvps.push(rsvp);
    return structuredClone(rsvp);
  }

  async setRsvpHidden(
    invitationId: string,
    rsvpId: string,
    isHidden: boolean
  ): Promise<Rsvp | null> {
    const target = this.rsvps.find(
      (item) => item.invitationId === invitationId && item.id === rsvpId
    );
    if (!target) {
      return null;
    }
    target.isHidden = isHidden;
    return structuredClone(target);
  }

  async createOrderWithItems(
    input: CreateOrderWithItemsInput
  ): Promise<{ order: Order; items: OrderItem[] }> {
    const duplicate = this.orders.find(
      (existing) => existing.midtransOrderId === input.order.midtransOrderId
    );
    if (duplicate) {
      throw new Error(
        `Order with midtransOrderId '${input.order.midtransOrderId}' already exists`
      );
    }

    const nowIso = input.order.createdAt ?? new Date().toISOString();
    const order: Order = {
      id: globalThis.crypto.randomUUID(),
      userId: input.order.userId,
      midtransOrderId: input.order.midtransOrderId,
      snapToken: input.order.snapToken ?? null,
      totalAmount: input.order.totalAmount,
      status: input.order.status ?? "pending",
      checkoutContext: structuredClone(input.order.checkoutContext ?? {}),
      paidAt: input.order.paidAt ?? null,
      createdAt: nowIso,
    };
    this.orders.push(order);

    const items: OrderItem[] = input.items.map((item) => ({
      id: globalThis.crypto.randomUUID(),
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      productSnapshot: structuredClone(item.productSnapshot),
    }));
    this.orderItems.push(...items);

    return {
      order: structuredClone(order),
      items: items.map((item) => structuredClone(item)),
    };
  }

  async getOrderByMidtransOrderId(
    midtransOrderId: string
  ): Promise<Order | null> {
    const match = this.orders.find(
      (order) => order.midtransOrderId === midtransOrderId
    );
    return match ? structuredClone(match) : null;
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const match = this.orders.find((order) => order.id === orderId);
    return match ? structuredClone(match) : null;
  }

  async listOrdersByUser(userId: string): Promise<Order[]> {
    return this.orders
      .filter((order) => order.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => structuredClone(item));
  }

  async listAllOrders(): Promise<Order[]> {
    return this.orders
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((item) => structuredClone(item));
  }

  async listOrderItems(orderId: string): Promise<OrderItem[]> {
    return this.orderItems
      .filter((item) => item.orderId === orderId)
      .map((item) => structuredClone(item));
  }

  async updateOrderStatus(
    orderId: string,
    patch: UpdateOrderStatusPatch
  ): Promise<Order> {
    const index = this.orders.findIndex((order) => order.id === orderId);
    if (index < 0) {
      throw new Error(`Order '${orderId}' not found`);
    }

    const current = this.orders[index]!;
    const updated: Order = {
      ...current,
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.snapToken !== undefined ? { snapToken: patch.snapToken } : {}),
      ...(patch.paidAt !== undefined ? { paidAt: patch.paidAt } : {}),
      ...(patch.checkoutContext !== undefined
        ? { checkoutContext: structuredClone(patch.checkoutContext) }
        : {}),
    };
    this.orders[index] = updated;
    return structuredClone(updated);
  }

  async listEntitlementsByUser(userId: string): Promise<Entitlement[]> {
    return this.entitlements
      .filter((entitlement) => entitlement.userId === userId)
      .sort((a, b) => b.unlockedAt.localeCompare(a.unlockedAt))
      .map((item) => structuredClone(item));
  }

  async createEntitlement(
    input: CreateEntitlementInput
  ): Promise<Entitlement> {
    const created: Entitlement = {
      id: globalThis.crypto.randomUUID(),
      userId: input.userId,
      productId: input.productId,
      invitationId: input.invitationId ?? null,
      orderId: input.orderId ?? null,
      status: input.status ?? "active",
      unlockedAt: input.unlockedAt ?? new Date().toISOString(),
    };
    this.entitlements.push(created);
    return structuredClone(created);
  }

  async listBudgetItemsByUser(userId: string): Promise<BudgetItem[]> {
    return this.budgetItems
      .filter((item) => item.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((item) => structuredClone(item));
  }

  async getBudgetItemById(itemId: string): Promise<BudgetItem | null> {
    const match = this.budgetItems.find((item) => item.id === itemId);
    return match ? structuredClone(match) : null;
  }

  async createBudgetItem(input: CreateBudgetItemInput): Promise<BudgetItem> {
    const nowIso = input.createdAt ?? new Date().toISOString();
    const created: BudgetItem = {
      id: globalThis.crypto.randomUUID(),
      userId: input.userId,
      category: input.category,
      itemName: input.itemName,
      estimatedAmount: input.estimatedAmount,
      actualAmount: input.actualAmount,
      status: input.status,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    this.budgetItems.push(created);
    return structuredClone(created);
  }

  async updateBudgetItem(
    itemId: string,
    patch: UpdateBudgetItemPatch
  ): Promise<BudgetItem> {
    const index = this.budgetItems.findIndex((item) => item.id === itemId);
    if (index < 0) {
      throw new Error(`BudgetItem '${itemId}' not found`);
    }

    const current = this.budgetItems[index]!;
    const updated: BudgetItem = {
      ...current,
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.itemName !== undefined ? { itemName: patch.itemName } : {}),
      ...(patch.estimatedAmount !== undefined
        ? { estimatedAmount: patch.estimatedAmount }
        : {}),
      ...(patch.actualAmount !== undefined
        ? { actualAmount: patch.actualAmount }
        : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      updatedAt: patch.updatedAt ?? new Date().toISOString(),
    };
    this.budgetItems[index] = updated;
    return structuredClone(updated);
  }

  async deleteBudgetItem(itemId: string): Promise<boolean> {
    const index = this.budgetItems.findIndex((item) => item.id === itemId);
    if (index < 0) {
      return false;
    }
    this.budgetItems.splice(index, 1);
    return true;
  }
}

export function createMemoryPersistence(seed?: MemorySeed): MemoryPersistence {
  return new MemoryPersistence(seed);
}
