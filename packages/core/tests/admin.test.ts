import { describe, expect, it } from "vitest";
import {
  CURATED_MUSIC_TRACKS,
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  MAX_GALLERY_PHOTOS,
  type Invitation,
  type Order,
  type Product,
  type Profile,
} from "@adans/shared";
import {
  AdminDomainError,
  AdminForbiddenError,
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
} from "../src/index";

const ADMIN_PROFILE: Profile = {
  id: "admin-1",
  email: "admin@adans.id",
  fullName: "Admin Adans",
  role: "admin",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const USER_PROFILE: Profile = {
  id: "user-1",
  email: "raka@example.com",
  fullName: "Raka Pratama",
  role: "user",
  createdAt: "2026-01-02T00:00:00.000Z",
};

const SECOND_USER_PROFILE: Profile = {
  id: "user-2",
  email: "dimas@example.com",
  fullName: "Dimas Wijaya",
  role: "user",
  createdAt: "2026-01-03T00:00:00.000Z",
};

function makeInvitation(overrides: Partial<Invitation>): Invitation {
  return {
    id: "inv-default",
    userId: "user-1",
    productId: "00000000-0000-4000-8000-000000000001",
    templateSlug: "modern-minimal",
    subdomain: null,
    status: "draft",
    expiresAt: null,
    schemaVersion: 1,
    contentData: structuredClone(DUMMY_INVITATION_DATA),
    activeSections: { ...DEFAULT_SECTIONS },
    features: { ...DEFAULT_FEATURES },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Core Admin Service, Catalog Governance & Terima Beres Impersonation", () => {
  it("rejects standard users and unknown actors with AdminForbiddenError across admin operations", async () => {
    const persistence = new MemoryPersistence({
      profiles: [ADMIN_PROFILE, USER_PROFILE],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    await expect(app.admin.assertAdmin("user-1")).rejects.toThrowError(
      AdminForbiddenError
    );
    await expect(app.admin.assertAdmin("unknown-user")).rejects.toMatchObject({
      name: "AdminForbiddenError",
      code: "FORBIDDEN",
      statusCode: 403,
    });

    await expect(app.admin.getDashboardOverview("user-1")).rejects.toThrowError(
      AdminForbiddenError
    );
    await expect(app.admin.listTransactions("user-1")).rejects.toThrowError(
      AdminForbiddenError
    );
    await expect(app.admin.listCatalogProducts("user-1")).rejects.toThrowError(
      AdminForbiddenError
    );
    await expect(
      app.admin.listClientInvitations("unknown-user")
    ).rejects.toThrowError(AdminForbiddenError);

    const verifiedAdmin = await app.admin.assertAdmin("admin-1");
    expect(verifiedAdmin.role).toBe("admin");
    expect(verifiedAdmin.email).toBe("admin@adans.id");
  });

  it("aggregates paid revenue accurately and lists transactions with status filtering, item snapshots, and checkoutContext", async () => {
    const orders: Order[] = [
      {
        id: "ord-paid-1",
        userId: "user-1",
        midtransOrderId: "ADANS-101",
        snapToken: "snap-101",
        totalAmount: 99000,
        status: "paid",
        checkoutContext: {
          invitation_id: "inv-active-1",
          subdomain: "raka-nadia",
        },
        paidAt: "2026-06-02T10:00:00.000Z",
        createdAt: "2026-06-02T09:55:00.000Z",
      },
      {
        id: "ord-paid-2",
        userId: "user-2",
        midtransOrderId: "ADANS-102",
        snapToken: "snap-102",
        totalAmount: 183000,
        status: "paid",
        checkoutContext: {
          invitation_id: "inv-active-2",
          subdomain: "dimas-tari",
        },
        paidAt: "2026-06-03T11:00:00.000Z",
        createdAt: "2026-06-03T10:55:00.000Z",
      },
      {
        id: "ord-pending-3",
        userId: "user-1",
        midtransOrderId: "ADANS-103",
        snapToken: "snap-103",
        totalAmount: 49000,
        status: "pending",
        checkoutContext: {
          invitation_id: "inv-draft-3",
          subdomain: "cadangan-raka",
        },
        paidAt: null,
        createdAt: "2026-06-04T08:00:00.000Z",
      },
      {
        id: "ord-failed-4",
        userId: "user-2",
        midtransOrderId: "ADANS-104",
        snapToken: "snap-104",
        totalAmount: 129000,
        status: "failed",
        checkoutContext: {
          invitation_id: "inv-draft-4",
          subdomain: "batal-dimas",
        },
        paidAt: null,
        createdAt: "2026-06-01T07:00:00.000Z",
      },
      {
        id: "ord-expired-5",
        userId: "user-2",
        midtransOrderId: "ADANS-105",
        snapToken: "snap-105",
        totalAmount: 35000,
        status: "expired",
        checkoutContext: {},
        paidAt: null,
        createdAt: "2026-06-01T06:00:00.000Z",
      },
    ];

    const persistence = new MemoryPersistence({
      profiles: [ADMIN_PROFILE, USER_PROFILE, SECOND_USER_PROFILE],
      invitations: [
        makeInvitation({
          id: "inv-active-1",
          userId: "user-1",
          status: "active",
          subdomain: "raka-nadia",
          expiresAt: "2027-06-02T10:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-active-2",
          userId: "user-2",
          status: "active",
          subdomain: "dimas-tari",
          expiresAt: "2027-06-03T11:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-draft-3",
          userId: "user-1",
          status: "draft",
          subdomain: null,
        }),
        makeInvitation({
          id: "inv-expired-4",
          userId: "user-2",
          status: "expired",
          subdomain: "lama-dimas",
          expiresAt: "2025-01-01T00:00:00.000Z",
        }),
      ],
      orders,
      orderItems: [
        {
          id: "oi-1",
          orderId: "ord-paid-1",
          productId: "00000000-0000-4000-8000-000000000001",
          quantity: 1,
          unitPrice: 99000,
          productSnapshot: {
            slug: "modern-minimal",
            name: "Modern Minimal",
            type: "template",
          },
        },
        {
          id: "oi-2",
          orderId: "ord-paid-2",
          productId: "00000000-0000-4000-8000-000000000001",
          quantity: 1,
          unitPrice: 99000,
          productSnapshot: {
            slug: "modern-minimal",
            name: "Modern Minimal",
            type: "template",
          },
        },
        {
          id: "oi-3",
          orderId: "ord-paid-2",
          productId: "00000000-0000-4000-8000-000000000104",
          quantity: 1,
          unitPrice: 84000,
          productSnapshot: {
            slug: "jasa-terima-beres",
            name: "Jasa Terima Beres",
            type: "service",
          },
        },
        {
          id: "oi-4",
          orderId: "ord-pending-3",
          productId: "00000000-0000-4000-8000-000000000101",
          quantity: 1,
          unitPrice: 49000,
          productSnapshot: {
            slug: "wedding-budget-planner",
            name: "Wedding Budget Planner",
            type: "digital_product",
          },
        },
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const overview = await app.admin.getDashboardOverview("admin-1");
    expect(overview.totalRevenuePaid).toBe(282000);
    expect(overview.activeUsersCount).toBe(2);
    expect(overview.activeInvitationsCount).toBe(2);
    expect(overview.totalOrdersCount).toBe(5);
    expect(overview.recentOrders).toHaveLength(5);
    expect(overview.recentOrders[0]!.order.midtransOrderId).toBe("ADANS-103");
    expect(overview.recentOrders[0]!.user?.email).toBe("raka@example.com");
    expect(overview.recentOrders[0]!.checkoutContext.subdomain).toBe(
      "cadangan-raka"
    );
    expect(overview.recentOrders[0]!.orderItems[0]!.productSnapshot.slug).toBe(
      "wedding-budget-planner"
    );

    const allTx = await app.admin.listTransactions("admin-1");
    expect(allTx).toHaveLength(5);

    const paidTx = await app.admin.listTransactions("admin-1", "paid");
    expect(paidTx.map((row) => row.order.midtransOrderId)).toEqual([
      "ADANS-102",
      "ADANS-101",
    ]);
    expect(paidTx[0]!.orderItems).toHaveLength(2);
    expect(paidTx[0]!.user?.fullName).toBe("Dimas Wijaya");

    const pendingTx = await app.admin.listTransactions("admin-1", "pending");
    expect(pendingTx).toHaveLength(1);
    expect(pendingTx[0]!.order.id).toBe("ord-pending-3");

    const expiredTx = await app.admin.listTransactions("admin-1", "expired");
    expect(expiredTx).toHaveLength(1);
    expect(expiredTx[0]!.order.id).toBe("ord-expired-5");
  });

  it("creates and updates universal catalog products including delivery_url, toggles, and validation", async () => {
    const persistence = new MemoryPersistence({
      profiles: [ADMIN_PROFILE, USER_PROFILE],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: {
        now: () => new Date("2026-07-01T12:00:00.000Z"),
      },
    });

    await expect(
      app.admin.createCatalogProduct("user-1", {
        slug: "illegal-product",
        type: "digital_product",
        name: "Illegal",
        price: 10000,
      })
    ).rejects.toThrowError(AdminForbiddenError);

    const createdDigital = await app.admin.createCatalogProduct("admin-1", {
      slug: "panduan-persiapan-nikah",
      type: "digital_product",
      name: "Panduan Persiapan Nikah",
      description: "E-book & checklist vendor lengkap",
      price: 59000,
      thumbnailUrl: "https://cdn.example.com/ebook.png",
      isPublic: true,
      isActive: true,
      metadata: {
        delivery_url: "https://notion.so/adans/panduan-nikah",
      },
    });
    expect(createdDigital.slug).toBe("panduan-persiapan-nikah");
    expect(createdDigital.type).toBe("digital_product");
    expect(createdDigital.metadata.delivery_url).toBe(
      "https://notion.so/adans/panduan-nikah"
    );

    const createdService = await app.admin.createCatalogProduct("admin-1", {
      slug: "jasa-foto-edit",
      type: "service",
      name: "Jasa Retouch Foto",
      price: 75000,
      isPublic: false,
      isActive: true,
    });
    expect(createdService.isPublic).toBe(false);

    // Duplicate slug rejected with 409 CONFLICT
    await expect(
      app.admin.createCatalogProduct("admin-1", {
        slug: "panduan-persiapan-nikah",
        type: "digital_product",
        name: "Duplikat",
        price: 20000,
      })
    ).rejects.toMatchObject({
      code: "CONFLICT",
      statusCode: 409,
    });

    // Negative price rejected with 400 VALIDATION_ERROR
    await expect(
      app.admin.createCatalogProduct("admin-1", {
        slug: "harga-minus",
        type: "bundle",
        name: "Minus",
        price: -5000,
      })
    ).rejects.toBeInstanceOf(AdminDomainError);

    // Update seeded Wedding Budget Planner delivery_url while preserving internal_route
    const planner = await persistence.getProductBySlug("wedding-budget-planner");
    expect(planner).not.toBeNull();
    const updatedPlanner = await app.admin.updateCatalogProduct(
      "admin-1",
      planner!.id,
      {
        price: 69000,
        isActive: false,
        metadata: {
          delivery_url: "https://docs.google.com/spreadsheets/d/budget-pro",
        },
      }
    );
    expect(updatedPlanner.price).toBe(69000);
    expect(updatedPlanner.isActive).toBe(false);
    expect(updatedPlanner.metadata.internal_route).toBe(
      "/dashboard/addons/budget-planner"
    );
    expect(updatedPlanner.metadata.delivery_url).toBe(
      "https://docs.google.com/spreadsheets/d/budget-pro"
    );

    const catalogProducts = await app.admin.listCatalogProducts("admin-1");
    expect(catalogProducts.some((p) => p.slug === "panduan-persiapan-nikah")).toBe(
      true
    );
    expect(catalogProducts.some((p) => p.slug === "jasa-foto-edit")).toBe(true);
  });

  it("isolates private Templates and assigns a private Template to a specific user cleanly without exposing it to others", async () => {
    const persistence = new MemoryPersistence({
      profiles: [ADMIN_PROFILE, USER_PROFILE, SECOND_USER_PROFILE],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const privateTemplate = await app.admin.createCatalogProduct("admin-1", {
      slug: "royal-custom",
      type: "template",
      name: "Royal Custom VIP",
      description: "Desain khusus klien VIP",
      price: 450000,
      isPublic: false,
      isActive: true,
      metadata: {
        category: "royal",
        tagline: "Custom VIP Commission",
        default_sections: { ...DEFAULT_SECTIONS },
      },
    });

    // Public catalog and standard users cannot see or use the private template
    const publicTemplatesBefore = await app.catalog.listPublicTemplates();
    expect(publicTemplatesBefore.some((t) => t.slug === "royal-custom")).toBe(
      false
    );
    expect(
      (await app.invitations.listAvailableTemplates("user-1")).some(
        (t) => t.slug === "royal-custom"
      )
    ).toBe(false);
    expect(
      (await app.invitations.listAvailableTemplates("user-2")).some(
        (t) => t.slug === "royal-custom"
      )
    ).toBe(false);
    await expect(
      app.invitations.createDraft("user-1", "royal-custom")
    ).rejects.toMatchObject({ code: "TEMPLATE_UNAVAILABLE" });

    // Reject assigning non-template product or unknown target user
    const addon = await persistence.getProductBySlug("wedding-budget-planner");
    await expect(
      app.admin.assignPrivateTemplateToUser("admin-1", {
        productId: addon!.id,
        targetUserId: "user-1",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    await expect(
      app.admin.assignPrivateTemplateToUser("admin-1", {
        productId: privateTemplate.id,
        targetUserId: "missing-user",
      })
    ).rejects.toMatchObject({ code: "NOT_FOUND", statusCode: 404 });

    // Assign private template to user-1 (and verify deduplication on repeat)
    await app.admin.assignPrivateTemplateToUser("admin-1", {
      productId: privateTemplate.id,
      targetUserId: "user-1",
    });
    const assigned = await app.admin.assignPrivateTemplateToUser("admin-1", {
      productId: privateTemplate.id,
      targetUserId: "user-1",
    });
    expect(assigned.isPublic).toBe(false);
    expect(assigned.metadata.assigned_user_ids).toEqual(["user-1"]);

    // user-1 immediately sees & can draft with the private template; user-2 & public catalog stay isolated
    const user1Templates = await app.invitations.listAvailableTemplates("user-1");
    expect(user1Templates.some((t) => t.slug === "royal-custom")).toBe(true);

    const draft = await app.invitations.createDraft("user-1", "royal-custom");
    expect(draft.templateSlug).toBe("royal-custom");
    expect(draft.productId).toBe(privateTemplate.id);

    const user2Templates = await app.invitations.listAvailableTemplates("user-2");
    expect(user2Templates.some((t) => t.slug === "royal-custom")).toBe(false);

    const publicTemplatesAfter = await app.catalog.listPublicTemplates();
    expect(publicTemplatesAfter.some((t) => t.slug === "royal-custom")).toBe(
      false
    );
  });

  it("lists client invitations and impersonate-updates active client Invitations for Terima Beres without violating template lock", async () => {
    const activeClientInv = makeInvitation({
      id: "inv-client-active",
      userId: "user-1",
      productId: "00000000-0000-4000-8000-000000000002",
      templateSlug: "classic-paper",
      subdomain: "raka-nadia",
      status: "active",
      expiresAt: "2027-07-01T00:00:00.000Z",
      features: { remove_watermark: true },
    });

    const persistence = new MemoryPersistence({
      profiles: [ADMIN_PROFILE, USER_PROFILE, SECOND_USER_PROFILE],
      invitations: [activeClientInv],
      orders: [
        {
          id: "ord-tb-1",
          userId: "user-1",
          midtransOrderId: "ADANS-TB-1",
          snapToken: "snap-tb-1",
          totalAmount: 99000,
          status: "paid",
          checkoutContext: {
            invitation_id: activeClientInv.id,
            subdomain: "raka-nadia",
          },
          paidAt: "2026-06-15T10:00:00.000Z",
          createdAt: "2026-06-15T09:58:00.000Z",
        },
      ],
      orderItems: [
        {
          id: "oi-tb-1",
          orderId: "ord-tb-1",
          productId: "00000000-0000-4000-8000-000000000104",
          quantity: 1,
          unitPrice: 99000,
          productSnapshot: {
            slug: "jasa-terima-beres",
            name: "Jasa Terima Beres",
            type: "service",
          },
        },
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: {
        now: () => new Date("2026-07-02T14:00:00.000Z"),
      },
    });

    const clientInvitations = await app.admin.listClientInvitations("admin-1");
    expect(clientInvitations).toHaveLength(1);
    expect(clientInvitations[0]!.invitation.id).toBe(activeClientInv.id);
    expect(clientInvitations[0]!.owner?.email).toBe("raka@example.com");
    expect(clientInvitations[0]!.hasTerimaBeres).toBe(true);

    const customers = await app.admin.listCustomers("admin-1");
    expect(customers).toHaveLength(2);
    const rakaCustomer = customers.find((c) => c.profile.id === "user-1");
    expect(rakaCustomer?.invitations).toHaveLength(1);
    expect(rakaCustomer?.paidTotal).toBe(99000);
    expect(rakaCustomer?.hasTerimaBeres).toBe(true);

    // Non-admin cannot impersonate edit
    await expect(
      app.admin.impersonateUpdateInvitation("user-2", activeClientInv.id, {
        activeSections: { ...DEFAULT_SECTIONS, gallery: false },
      })
    ).rejects.toThrowError(AdminForbiddenError);

    // Invalid gallery (> 12) or unapproved musicUrl rejected with 400 VALIDATION_ERROR
    await expect(
      app.admin.impersonateUpdateInvitation("admin-1", activeClientInv.id, {
        contentData: {
          ...activeClientInv.contentData,
          gallery: Array.from(
            { length: MAX_GALLERY_PHOTOS + 1 },
            (_, idx) => `https://cdn.example.com/${idx}.webp`
          ),
        },
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    await expect(
      app.admin.impersonateUpdateInvitation("admin-1", activeClientInv.id, {
        contentData: {
          ...activeClientInv.contentData,
          musicUrl: "https://evil.example.com/music.mp3",
        },
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    // Valid Terima Beres impersonation edit on active invitation
    const updatedContent = structuredClone(activeClientInv.contentData);
    updatedContent.groom.fullName = "Raka Pratama Putra, S.T.";
    updatedContent.groom.nickName = "Raka P.";
    updatedContent.musicUrl = CURATED_MUSIC_TRACKS[2]!.url ?? undefined;

    const impersonated = await app.admin.impersonateUpdateInvitation(
      "admin-1",
      activeClientInv.id,
      {
        contentData: updatedContent,
        activeSections: { ...DEFAULT_SECTIONS, gifts: false, quote: false },
      }
    );

    expect(impersonated.contentData.groom.fullName).toBe(
      "Raka Pratama Putra, S.T."
    );
    expect(impersonated.contentData.musicUrl).toBe("/audio/canon-senja.wav");
    expect(impersonated.activeSections.gifts).toBe(false);
    expect(impersonated.activeSections.quote).toBe(false);
    // Template lock, status, subdomain, and features remain intact
    expect(impersonated.templateSlug).toBe("classic-paper");
    expect(impersonated.productId).toBe(
      "00000000-0000-4000-8000-000000000002"
    );
    expect(impersonated.status).toBe("active");
    expect(impersonated.subdomain).toBe("raka-nadia");
    expect(impersonated.features.remove_watermark).toBe(true);
    expect(impersonated.updatedAt).toBe("2026-07-02T14:00:00.000Z");

    // Client sees the updated invitation immediately
    const userInvitations = await app.invitations.listByUser("user-1");
    expect(userInvitations[0]!.contentData.groom.nickName).toBe("Raka P.");
  });
});
