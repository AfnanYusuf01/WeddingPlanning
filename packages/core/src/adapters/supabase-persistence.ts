import type { Database, TypedSupabaseClient } from "@adans/database";
import type { Invitation, Product, Profile } from "@adans/shared";
import type {
  CreateDraftInvitationInput,
  PersistencePort,
  ProductFilter,
  UpdateInvitationPatch,
  UpsertProfileInput,
} from "../ports";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type InvitationRow = Database["public"]["Tables"]["invitations"]["Row"];
type InvitationUpdate = Database["public"]["Tables"]["invitations"]["Update"];

function mapProfileRow(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    createdAt: row.created_at,
  };
}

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

  async getProfileById(userId: string): Promise<Profile | null> {
    const { data, error } = await this.client
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load profile '${userId}': ${error.message}`);
    }

    return data ? mapProfileRow(data) : null;
  }

  async upsertProfile(input: UpsertProfileInput): Promise<Profile> {
    const existing = await this.getProfileById(input.id);

    if (existing) {
      const updatePayload: Database["public"]["Tables"]["profiles"]["Update"] =
        {
          email: input.email,
          ...(input.fullName !== undefined ? { full_name: input.fullName } : {}),
          ...(input.role !== undefined ? { role: input.role } : {}),
        };

      const { data, error } = await this.client
        .from("profiles")
        .update(updatePayload)
        .eq("id", input.id)
        .select("*")
        .single();

      if (error) {
        throw new Error(
          `Failed to update profile '${input.id}': ${error.message}`
        );
      }
      return mapProfileRow(data);
    }

    const { data, error } = await this.client
      .from("profiles")
      .insert({
        id: input.id,
        email: input.email,
        full_name: input.fullName ?? null,
        role: input.role ?? "user",
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to create profile '${input.id}': ${error.message}`);
    }
    return mapProfileRow(data);
  }

  async listTemplatesForUser(userId: string): Promise<Product[]> {
    const templates = await this.listProducts({
      type: "template",
      isActive: true,
    });

    return templates.filter((product) => {
      if (product.isPublic) {
        return true;
      }
      const assigned = product.metadata?.assigned_user_ids;
      return Array.isArray(assigned) && assigned.includes(userId);
    });
  }

  async listInvitationsByUser(userId: string): Promise<Invitation[]> {
    const { data, error } = await this.client
      .from("invitations")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(
        `Failed to list invitations for user '${userId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapInvitationRow);
  }

  async getInvitationById(id: string): Promise<Invitation | null> {
    const { data, error } = await this.client
      .from("invitations")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load invitation '${id}': ${error.message}`);
    }

    return data ? mapInvitationRow(data) : null;
  }

  async createDraftInvitation(
    input: CreateDraftInvitationInput
  ): Promise<Invitation> {
    const { data, error } = await this.client
      .from("invitations")
      .insert({
        user_id: input.userId,
        product_id: input.productId,
        template_slug: input.templateSlug,
        subdomain: null,
        status: "draft",
        expires_at: null,
        schema_version: input.schemaVersion ?? 1,
        content_data: input.contentData,
        active_sections: input.activeSections,
        features: input.features,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to create draft invitation: ${error.message}`);
    }

    return mapInvitationRow(data);
  }

  async updateInvitation(
    id: string,
    patch: UpdateInvitationPatch
  ): Promise<Invitation> {
    const updatePayload: InvitationUpdate = {
      ...(patch.productId !== undefined ? { product_id: patch.productId } : {}),
      ...(patch.templateSlug !== undefined
        ? { template_slug: patch.templateSlug }
        : {}),
      ...(patch.contentData !== undefined
        ? { content_data: patch.contentData }
        : {}),
      ...(patch.activeSections !== undefined
        ? { active_sections: patch.activeSections }
        : {}),
      ...(patch.features !== undefined ? { features: patch.features } : {}),
      ...(patch.subdomain !== undefined ? { subdomain: patch.subdomain } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.expiresAt !== undefined
        ? { expires_at: patch.expiresAt }
        : {}),
      ...(patch.updatedAt !== undefined ? { updated_at: patch.updatedAt } : {}),
    };

    const { data, error } = await this.client
      .from("invitations")
      .update(updatePayload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to update invitation '${id}': ${error.message}`);
    }

    return mapInvitationRow(data);
  }
}

export function createSupabasePersistence(
  client: TypedSupabaseClient
): SupabasePersistence {
  return new SupabasePersistence(client);
}
