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

export interface MemorySeed {
  products?: Product[];
  invitations?: Invitation[];
}

export class SystemClock implements ClockPort {
  now(): Date {
    return new Date();
  }
}

export class MemoryPersistence implements PersistencePort {
  private readonly products: Product[];
  private readonly invitations: Invitation[];

  constructor(seed: MemorySeed = {}) {
    this.products = (seed.products ?? SEED_PRODUCTS).map((item) =>
      structuredClone(item)
    );
    this.invitations = (seed.invitations ?? []).map((item) =>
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
}

export function createMemoryPersistence(seed?: MemorySeed): MemoryPersistence {
  return new MemoryPersistence(seed);
}
