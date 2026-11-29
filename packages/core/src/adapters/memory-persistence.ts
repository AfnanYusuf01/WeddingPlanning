import {
  DEFAULT_SECTIONS,
  type Invitation,
  type Product,
} from "@adans/shared";
import type { ClockPort, PersistencePort, ProductFilter } from "../ports";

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
}

export function createMemoryPersistence(seed?: MemorySeed): MemoryPersistence {
  return new MemoryPersistence(seed);
}
