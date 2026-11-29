import type { Database, TypedSupabaseClient } from "@adans/database";
import type { Invitation, Product } from "@adans/shared";
import type { PersistencePort, ProductFilter } from "../ports";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type InvitationRow = Database["public"]["Tables"]["invitations"]["Row"];

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    name: row.name,
    description: row.description,
    price: row.price,
    thumbnailUrl: row.thumbnail_url,
    isPublic: row.is_public,
    isActive: row.is_active,
    metadata: row.metadata ?? {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapInvitationRow(row: InvitationRow): Invitation {
  return {
    id: row.id,
    userId: row.user_id,
    productId: row.product_id,
    templateSlug: row.template_slug,
    subdomain: row.subdomain,
    status: row.status,
    expiresAt: row.expires_at,
    schemaVersion: row.schema_version,
    contentData: row.content_data,
    activeSections: row.active_sections,
    features: row.features,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabasePersistence implements PersistencePort {
  constructor(private readonly client: TypedSupabaseClient) {}

  async listProducts(filter?: ProductFilter): Promise<Product[]> {
    let query = this.client
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });

    if (filter?.type !== undefined) {
      query = query.eq("type", filter.type);
    }
    if (filter?.isPublic !== undefined) {
      query = query.eq("is_public", filter.isPublic);
    }
    if (filter?.isActive !== undefined) {
      query = query.eq("is_active", filter.isActive);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to list products: ${error.message}`);
    }

    return (data ?? []).map(mapProductRow);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await this.client
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load product '${slug}': ${error.message}`);
    }

    return data ? mapProductRow(data) : null;
  }

  async findInvitationBySubdomain(
    subdomain: string
  ): Promise<Invitation | null> {
    const normalized = subdomain.trim().toLowerCase();
    const { data, error } = await this.client
      .from("invitations")
      .select("*")
      .ilike("subdomain", normalized)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to find invitation '${normalized}': ${error.message}`
      );
    }

    return data ? mapInvitationRow(data) : null;
  }
}

export function createSupabasePersistence(
  client: TypedSupabaseClient
): SupabasePersistence {
  return new SupabasePersistence(client);
}
