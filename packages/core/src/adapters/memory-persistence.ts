import {
  DEFAULT_SECTIONS,
  type Guest,
  type Invitation,
  type Product,
  type Rsvp,
  type VisitLog,
} from "@adans/shared";
import {
  allocateUniqueGuestSlug,
  type ClockPort,
  type CreateGuestItemInput,
  type CreateRsvpInput,
  type ListRsvpsOptions,
  type PersistencePort,
  type ProductFilter,
  type RecordVisitInput,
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
}

export function createMemoryPersistence(seed?: MemorySeed): MemoryPersistence {
  return new MemoryPersistence(seed);
}
