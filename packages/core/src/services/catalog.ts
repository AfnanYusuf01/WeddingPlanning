import type { Product, ProductType } from "@adans/shared";
import type { PersistencePort } from "../ports";

export interface CatalogService {
  listPublicTemplates(): Promise<Product[]>;
  listPublicProducts(type?: ProductType): Promise<Product[]>;
  getPublicTemplateBySlug(slug: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
}

export function createCatalogService(
  persistence: PersistencePort
): CatalogService {
  return {
    async listPublicTemplates(): Promise<Product[]> {
      return persistence.listProducts({
        type: "template",
        isPublic: true,
        isActive: true,
      });
    },

    async listPublicProducts(type?: ProductType): Promise<Product[]> {
      return persistence.listProducts({
        type,
        isPublic: true,
        isActive: true,
      });
    },

    async getPublicTemplateBySlug(slug: string): Promise<Product | null> {
      const product = await persistence.getProductBySlug(slug);
      if (
        !product ||
        product.type !== "template" ||
        !product.isPublic ||
        !product.isActive
      ) {
        return null;
      }
      return product;
    },

    async getProductBySlug(slug: string): Promise<Product | null> {
      return persistence.getProductBySlug(slug);
    },
  };
}
