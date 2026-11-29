import type { Database, TypedSupabaseClient } from "@adans/database";
import type {
  BudgetItem,
  Entitlement,
  Guest,
  Invitation,
  Order,
  OrderItem,
  Product,
  ProductType,
  Profile,
  Rsvp,
  VisitLog,
} from "@adans/shared";
import {
  allocateUniqueGuestSlug,
  type CreateBudgetItemInput,
  type CreateDraftInvitationInput,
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
  type UpdateInvitationPatch,
  type UpdateOrderStatusPatch,
  type UpdateProductPatch,
  type UpsertProfileInput,
} from "../ports";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];
type InvitationRow = Database["public"]["Tables"]["invitations"]["Row"];
type InvitationUpdate = Database["public"]["Tables"]["invitations"]["Update"];
type GuestRow = Database["public"]["Tables"]["guests"]["Row"];
type RsvpRow = Database["public"]["Tables"]["rsvps"]["Row"];
type VisitLogRow = Database["public"]["Tables"]["visit_logs"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type OrderUpdate = Database["public"]["Tables"]["orders"]["Update"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type EntitlementRow = Database["public"]["Tables"]["entitlements"]["Row"];
type BudgetItemRow = Database["public"]["Tables"]["budget_items"]["Row"];
type BudgetItemUpdate = Database["public"]["Tables"]["budget_items"]["Update"];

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

function mapGuestRow(row: GuestRow): Guest {
  return {
    id: row.id,
    invitationId: row.invitation_id,
    name: row.name,
    slugName: row.slug_name,
    phoneNumber: row.phone_number,
    visitCount: row.visit_count,
    lastVisitedAt: row.last_visited_at,
    createdAt: row.created_at,
  };
}

function mapVisitLogRow(row: VisitLogRow): VisitLog {
  return {
    id: row.id,
    invitationId: row.invitation_id,
    guestId: row.guest_id,
    visitedAt: row.visited_at,
    deviceType: row.device_type,
    userAgent: row.user_agent,
  };
}

function mapRsvpRow(row: RsvpRow): Rsvp {
  return {
    id: row.id,
    invitationId: row.invitation_id,
    guestName: row.guest_name,
    attendance: row.attendance,
    pax: row.pax,
    message: row.message,
    isHidden: row.is_hidden,
    createdAt: row.created_at,
  };
}

function mapOrderRow(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    midtransOrderId: row.midtrans_order_id,
    snapToken: row.snap_token,
    totalAmount: row.total_amount,
    status: row.status,
    checkoutContext: row.checkout_context ?? {},
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

function mapOrderItemRow(row: OrderItemRow): OrderItem {
  const snapshot = row.product_snapshot ?? {};
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    quantity: row.quantity,
    unitPrice: row.unit_price,
    productSnapshot: {
      ...snapshot,
      slug: typeof snapshot.slug === "string" ? snapshot.slug : "",
      name: typeof snapshot.name === "string" ? snapshot.name : "",
      type:
        typeof snapshot.type === "string"
          ? (snapshot.type as ProductType)
          : "digital_product",
    },
  };
}

function mapEntitlementRow(row: EntitlementRow): Entitlement {
  return {
    id: row.id,
    userId: row.user_id,
    productId: row.product_id,
    invitationId: row.invitation_id,
    orderId: row.order_id,
    status: row.status,
    unlockedAt: row.unlocked_at,
  };
}

function mapBudgetItemRow(row: BudgetItemRow): BudgetItem {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    itemName: row.item_name,
    estimatedAmount: row.estimated_amount,
    actualAmount: row.actual_amount,
    status: row.status,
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

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await this.client
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load product '${id}': ${error.message}`);
    }

    return data ? mapProductRow(data) : null;
  }

  async createProduct(input: CreateProductInput): Promise<Product> {
    const { data, error } = await this.client
      .from("products")
      .insert({
        slug: input.slug.trim().toLowerCase(),
        type: input.type,
        name: input.name,
        description: input.description ?? null,
        price: input.price,
        thumbnail_url: input.thumbnailUrl ?? null,
        is_public: input.isPublic ?? true,
        is_active: input.isActive ?? true,
        metadata: input.metadata ?? {},
        ...(input.createdAt ? { created_at: input.createdAt } : {}),
      })
      .select("*")
      .single();

    if (error) {
      const err = new Error(
        `Failed to create product '${input.slug}': ${error.message}`
      ) as Error & { code?: string };
      if (error.code === "23505") {
        err.code = "PRODUCT_SLUG_CONFLICT";
      } else if (error.code) {
        err.code = error.code;
      }
      throw err;
    }

    return mapProductRow(data);
  }

  async updateProduct(id: string, patch: UpdateProductPatch): Promise<Product> {
    const updatePayload: ProductUpdate = {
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
        ? { thumbnail_url: patch.thumbnailUrl }
        : {}),
      ...(patch.isPublic !== undefined ? { is_public: patch.isPublic } : {}),
      ...(patch.isActive !== undefined ? { is_active: patch.isActive } : {}),
      ...(patch.metadata !== undefined ? { metadata: patch.metadata } : {}),
      ...(patch.updatedAt !== undefined ? { updated_at: patch.updatedAt } : {}),
    };

    const { data, error } = await this.client
      .from("products")
      .update(updatePayload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      const err = new Error(
        `Failed to update product '${id}': ${error.message}`
      ) as Error & { code?: string };
      if (error.code === "23505") {
        err.code = "PRODUCT_SLUG_CONFLICT";
      } else if (error.code) {
        err.code = error.code;
      }
      throw err;
    }

    return mapProductRow(data);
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

  async listAllProfiles(): Promise<Profile[]> {
    const { data, error } = await this.client
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to list all profiles: ${error.message}`);
    }

    return (data ?? []).map(mapProfileRow);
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

  async listAllInvitations(): Promise<Invitation[]> {
    const { data, error } = await this.client
      .from("invitations")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to list all invitations: ${error.message}`);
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
      const err = new Error(
        `Failed to update invitation '${id}': ${error.message}`
      ) as Error & { code?: string };
      if (error.code) {
        err.code = error.code;
      }
      throw err;
    }

    return mapInvitationRow(data);
  }

  async listGuestsByInvitation(invitationId: string): Promise<Guest[]> {
    const { data, error } = await this.client
      .from("guests")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(
        `Failed to list guests for invitation '${invitationId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapGuestRow);
  }

  async findGuestBySlug(
    invitationId: string,
    slugName: string
  ): Promise<Guest | null> {
    const normalized = slugName.trim().toLowerCase();
    const { data, error } = await this.client
      .from("guests")
      .select("*")
      .eq("invitation_id", invitationId)
      .eq("slug_name", normalized)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to find guest '${normalized}' on '${invitationId}': ${error.message}`
      );
    }

    return data ? mapGuestRow(data) : null;
  }

  async createGuests(
    invitationId: string,
    items: CreateGuestItemInput[]
  ): Promise<Guest[]> {
    if (items.length === 0) return [];

    const { data: existingRows, error: listError } = await this.client
      .from("guests")
      .select("slug_name")
      .eq("invitation_id", invitationId);

    if (listError) {
      throw new Error(
        `Failed to inspect existing guests for '${invitationId}': ${listError.message}`
      );
    }

    const usedSlugs = new Set(
      (existingRows ?? []).map((row) => row.slug_name.toLowerCase())
    );

    const payload = items.map((item) => ({
      invitation_id: invitationId,
      name: item.name,
      slug_name: allocateUniqueGuestSlug(item.slugName, usedSlugs),
      phone_number: item.phoneNumber ?? null,
    }));

    const { data, error } = await this.client
      .from("guests")
      .insert(payload)
      .select("*");

    if (error) {
      throw new Error(
        `Failed to create guests for '${invitationId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapGuestRow);
  }

  async deleteGuest(invitationId: string, guestId: string): Promise<boolean> {
    const { data, error } = await this.client
      .from("guests")
      .delete()
      .eq("invitation_id", invitationId)
      .eq("id", guestId)
      .select("id");

    if (error) {
      throw new Error(
        `Failed to delete guest '${guestId}': ${error.message}`
      );
    }

    return (data ?? []).length > 0;
  }

  async recordVisit(input: RecordVisitInput): Promise<VisitLog> {
    const { data, error } = await this.client
      .from("visit_logs")
      .insert({
        invitation_id: input.invitationId,
        guest_id: input.guestId,
        device_type: input.deviceType,
        user_agent: input.userAgent,
        visited_at: input.visitedAt,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to record visit log: ${error.message}`);
    }

    if (input.guestId) {
      // Optimistic compare-and-set retry so concurrent opens increment visit_count reliably
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const { data: currentGuest, error: loadError } = await this.client
          .from("guests")
          .select("visit_count")
          .eq("id", input.guestId)
          .eq("invitation_id", input.invitationId)
          .maybeSingle();

        if (loadError || !currentGuest) {
          break;
        }

        const { data: updatedGuest, error: updateError } = await this.client
          .from("guests")
          .update({
            visit_count: currentGuest.visit_count + 1,
            last_visited_at: input.visitedAt,
          })
          .eq("id", input.guestId)
          .eq("invitation_id", input.invitationId)
          .eq("visit_count", currentGuest.visit_count)
          .select("id")
          .maybeSingle();

        if (!updateError && updatedGuest) {
          break;
        }
      }
    }

    return mapVisitLogRow(data);
  }

  async listVisitLogsByInvitation(invitationId: string): Promise<VisitLog[]> {
    const { data, error } = await this.client
      .from("visit_logs")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("visited_at", { ascending: false });

    if (error) {
      throw new Error(
        `Failed to list visit logs for '${invitationId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapVisitLogRow);
  }

  async listRsvpsByInvitation(
    invitationId: string,
    options: ListRsvpsOptions
  ): Promise<Rsvp[]> {
    let query = this.client
      .from("rsvps")
      .select("*")
      .eq("invitation_id", invitationId)
      .order("created_at", { ascending: false });

    if (!options.includeHidden) {
      query = query.eq("is_hidden", false);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(
        `Failed to list RSVPs for '${invitationId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapRsvpRow);
  }

  async createRsvp(input: CreateRsvpInput): Promise<Rsvp> {
    const { data, error } = await this.client
      .from("rsvps")
      .insert({
        invitation_id: input.invitationId,
        guest_name: input.guestName,
        attendance: input.attendance,
        pax: input.pax,
        message: input.message ?? null,
        is_hidden: input.isHidden ?? false,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to create RSVP: ${error.message}`);
    }

    return mapRsvpRow(data);
  }

  async setRsvpHidden(
    invitationId: string,
    rsvpId: string,
    isHidden: boolean
  ): Promise<Rsvp | null> {
    const { data, error } = await this.client
      .from("rsvps")
      .update({ is_hidden: isHidden })
      .eq("invitation_id", invitationId)
      .eq("id", rsvpId)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to moderate RSVP '${rsvpId}': ${error.message}`);
    }

    return data ? mapRsvpRow(data) : null;
  }

  async createOrderWithItems(
    input: CreateOrderWithItemsInput
  ): Promise<{ order: Order; items: OrderItem[] }> {
    const { data: orderData, error: orderError } = await this.client
      .from("orders")
      .insert({
        user_id: input.order.userId,
        midtrans_order_id: input.order.midtransOrderId,
        snap_token: input.order.snapToken ?? null,
        total_amount: input.order.totalAmount,
        status: input.order.status ?? "pending",
        checkout_context: input.order.checkoutContext ?? {},
        paid_at: input.order.paidAt ?? null,
        ...(input.order.createdAt ? { created_at: input.order.createdAt } : {}),
      })
      .select("*")
      .single();

    if (orderError) {
      throw new Error(`Failed to create order: ${orderError.message}`);
    }

    if (input.items.length === 0) {
      return { order: mapOrderRow(orderData), items: [] };
    }

    const { data: itemData, error: itemError } = await this.client
      .from("order_items")
      .insert(
        input.items.map((item) => ({
          order_id: orderData.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          product_snapshot: item.productSnapshot,
        }))
      )
      .select("*");

    if (itemError) {
      throw new Error(`Failed to create order items: ${itemError.message}`);
    }

    return {
      order: mapOrderRow(orderData),
      items: (itemData ?? []).map(mapOrderItemRow),
    };
  }

  async getOrderByMidtransOrderId(
    midtransOrderId: string
  ): Promise<Order | null> {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .eq("midtrans_order_id", midtransOrderId)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to load order '${midtransOrderId}': ${error.message}`
      );
    }

    return data ? mapOrderRow(data) : null;
  }

  async getOrderById(orderId: string): Promise<Order | null> {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load order '${orderId}': ${error.message}`);
    }

    return data ? mapOrderRow(data) : null;
  }

  async listOrdersByUser(userId: string): Promise<Order[]> {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(
        `Failed to list orders for user '${userId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapOrderRow);
  }

  async listAllOrders(): Promise<Order[]> {
    const { data, error } = await this.client
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to list all orders: ${error.message}`);
    }

    return (data ?? []).map(mapOrderRow);
  }

  async listOrderItems(orderId: string): Promise<OrderItem[]> {
    const { data, error } = await this.client
      .from("order_items")
      .select("*")
      .eq("order_id", orderId);

    if (error) {
      throw new Error(
        `Failed to list items for order '${orderId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapOrderItemRow);
  }

  async updateOrderStatus(
    orderId: string,
    patch: UpdateOrderStatusPatch
  ): Promise<Order> {
    const updatePayload: OrderUpdate = {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.snapToken !== undefined ? { snap_token: patch.snapToken } : {}),
      ...(patch.paidAt !== undefined ? { paid_at: patch.paidAt } : {}),
      ...(patch.checkoutContext !== undefined
        ? { checkout_context: patch.checkoutContext }
        : {}),
    };

    const { data, error } = await this.client
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId)
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to update order '${orderId}': ${error.message}`);
    }

    return mapOrderRow(data);
  }

  async listEntitlementsByUser(userId: string): Promise<Entitlement[]> {
    const { data, error } = await this.client
      .from("entitlements")
      .select("*")
      .eq("user_id", userId)
      .order("unlocked_at", { ascending: false });

    if (error) {
      throw new Error(
        `Failed to list entitlements for user '${userId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapEntitlementRow);
  }

  async createEntitlement(
    input: CreateEntitlementInput
  ): Promise<Entitlement> {
    const { data, error } = await this.client
      .from("entitlements")
      .insert({
        user_id: input.userId,
        product_id: input.productId,
        invitation_id: input.invitationId ?? null,
        order_id: input.orderId ?? null,
        status: input.status ?? "active",
        ...(input.unlockedAt ? { unlocked_at: input.unlockedAt } : {}),
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to create entitlement: ${error.message}`);
    }

    return mapEntitlementRow(data);
  }

  async listBudgetItemsByUser(userId: string): Promise<BudgetItem[]> {
    const { data, error } = await this.client
      .from("budget_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(
        `Failed to list budget items for user '${userId}': ${error.message}`
      );
    }

    return (data ?? []).map(mapBudgetItemRow);
  }

  async getBudgetItemById(itemId: string): Promise<BudgetItem | null> {
    const { data, error } = await this.client
      .from("budget_items")
      .select("*")
      .eq("id", itemId)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Failed to load budget item '${itemId}': ${error.message}`
      );
    }

    return data ? mapBudgetItemRow(data) : null;
  }

  async createBudgetItem(input: CreateBudgetItemInput): Promise<BudgetItem> {
    const { data, error } = await this.client
      .from("budget_items")
      .insert({
        user_id: input.userId,
        category: input.category,
        item_name: input.itemName,
        estimated_amount: input.estimatedAmount,
        actual_amount: input.actualAmount,
        status: input.status,
        ...(input.createdAt
          ? { created_at: input.createdAt, updated_at: input.createdAt }
          : {}),
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Failed to create budget item: ${error.message}`);
    }

    return mapBudgetItemRow(data);
  }

  async updateBudgetItem(
    itemId: string,
    patch: UpdateBudgetItemPatch
  ): Promise<BudgetItem> {
    const updatePayload: BudgetItemUpdate = {
      ...(patch.category !== undefined ? { category: patch.category } : {}),
      ...(patch.itemName !== undefined ? { item_name: patch.itemName } : {}),
      ...(patch.estimatedAmount !== undefined
        ? { estimated_amount: patch.estimatedAmount }
        : {}),
      ...(patch.actualAmount !== undefined
        ? { actual_amount: patch.actualAmount }
        : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.updatedAt !== undefined ? { updated_at: patch.updatedAt } : {}),
    };

    const { data, error } = await this.client
      .from("budget_items")
      .update(updatePayload)
      .eq("id", itemId)
      .select("*")
      .single();

    if (error) {
      throw new Error(
        `Failed to update budget item '${itemId}': ${error.message}`
      );
    }

    return mapBudgetItemRow(data);
  }

  async deleteBudgetItem(itemId: string): Promise<boolean> {
    const { data, error } = await this.client
      .from("budget_items")
      .delete()
      .eq("id", itemId)
      .select("id");

    if (error) {
      throw new Error(
        `Failed to delete budget item '${itemId}': ${error.message}`
      );
    }

    return (data ?? []).length > 0;
  }
}

export function createSupabasePersistence(
  client: TypedSupabaseClient
): SupabasePersistence {
  return new SupabasePersistence(client);
}
