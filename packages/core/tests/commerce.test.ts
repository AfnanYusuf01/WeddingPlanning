import { describe, expect, it } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
} from "@adans/shared";
import {
  CommerceDomainError,
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
} from "../src/index";

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: "inv-active-seed",
    userId: "user-1",
    productId: "00000000-0000-4000-8000-000000000001",
    templateSlug: "modern-minimal",
    subdomain: "claimed-couple",
    status: "active",
    expiresAt: "2027-06-01T00:00:00.000Z",
    schemaVersion: 1,
    contentData: structuredClone(DUMMY_INVITATION_DATA),
    activeSections: { ...DEFAULT_SECTIONS },
    features: { ...DEFAULT_FEATURES },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Core Commerce, Checkout, Midtrans Webhook & Entitlements", () => {
  it("lists all 5 seeded MVP Add-on products across digital_product, feature_upgrade, service, and bundle types", async () => {
    const app = createAdansApp({
      persistence: new MemoryPersistence(),
      payment: new FakeMidtransGateway(),
    });

    const addons = await app.commerce.listAddonStoreProducts();
    expect(addons.map((item) => item.slug)).toEqual([
      "wedding-budget-planner",
      "remove-watermark",
      "extend-1-year",
      "jasa-terima-beres",
      "bundle-hemat-nikah",
    ]);

    const bySlug = new Map(addons.map((item) => [item.slug, item]));

    expect(bySlug.get("wedding-budget-planner")).toMatchObject({
      type: "digital_product",
      price: 49000,
      metadata: {
        internal_route: "/dashboard/addons/budget-planner",
        delivery_url: null,
      },
    });
    expect(bySlug.get("remove-watermark")).toMatchObject({
      type: "feature_upgrade",
      price: 35000,
      metadata: {
        feature_key: "remove_watermark",
      },
    });
    expect(bySlug.get("extend-1-year")).toMatchObject({
      type: "feature_upgrade",
      price: 45000,
      metadata: {
        feature_key: "extend_1_year",
      },
    });
    expect(bySlug.get("jasa-terima-beres")).toMatchObject({
      type: "service",
      price: 99000,
      metadata: {
        service_key: "terima_beres",
        whatsapp_number: "6281234567890",
      },
    });
    expect(bySlug.get("bundle-hemat-nikah")).toMatchObject({
      type: "bundle",
      price: 119000,
      metadata: {
        included_slugs: [
          "wedding-budget-planner",
          "remove-watermark",
          "extend-1-year",
        ],
      },
    });
  });

  it("creates pending Snap order + item snapshots for Case A draft activation and validates subdomain & ownership", async () => {
    const persistence = new MemoryPersistence({
      invitations: [
        makeInvitation({
          id: "inv-taken",
          userId: "user-other",
          subdomain: "raka-nadia",
          status: "active",
        }),
      ],
    });
    await persistence.upsertProfile({
      id: "user-1",
      email: "dimas@example.com",
      fullName: "Dimas & Tari",
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: { now: () => new Date("2026-06-01T10:00:00.000Z") },
    });

    const draft = await app.invitations.createDraft("user-1", "classic-paper");

    // Rejects wrong owner
    await expect(
      app.commerce.createCheckoutOrder({
        userId: "user-other",
        invitationId: draft.id,
        requestedSubdomain: "dimas-tari",
        addonSlugs: [],
      })
    ).rejects.toMatchObject({
      name: "CommerceDomainError",
      code: "FORBIDDEN",
    });

    // Rejects reserved and taken subdomains
    await expect(
      app.commerce.createCheckoutOrder({
        userId: "user-1",
        invitationId: draft.id,
        requestedSubdomain: "admin",
        addonSlugs: [],
      })
    ).rejects.toBeInstanceOf(CommerceDomainError);

    await expect(
      app.commerce.createCheckoutOrder({
        userId: "user-1",
        invitationId: draft.id,
        requestedSubdomain: "RAKA-NADIA",
        addonSlugs: [],
      })
    ).rejects.toMatchObject({
      code: "SUBDOMAIN_UNAVAILABLE",
    });

    // Valid activation checkout: Classic Paper (129.000) + Budget Planner (49.000) + Hapus Watermark (35.000) = 213.000
    const checkout = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draft.id,
      requestedSubdomain: "  Dimas-Tari  ",
      addonSlugs: ["wedding-budget-planner", "remove-watermark"],
    });

    expect(checkout.order.status).toBe("pending");
    expect(checkout.order.totalAmount).toBe(213000);
    expect(checkout.order.checkoutContext).toEqual({
      invitation_id: draft.id,
      subdomain: "dimas-tari",
    });
    expect(checkout.snapToken).toBe(
      `fake-snap-${checkout.order.midtransOrderId}`
    );
    expect(checkout.order.snapToken).toBe(checkout.snapToken);
    expect(checkout.items).toHaveLength(3);
    expect(checkout.items.map((item) => item.productSnapshot.slug)).toEqual([
      "classic-paper",
      "wedding-budget-planner",
      "remove-watermark",
    ]);

    const userOrders = await app.commerce.listOrdersByUser("user-1");
    expect(userOrders).toHaveLength(1);
    expect(userOrders[0]?.id).toBe(checkout.order.id);
  });

  it("creates standalone and post-activation Add-on orders (Case B) while enforcing invitationId for feature upgrades", async () => {
    const activeInv = makeInvitation({
      id: "inv-active-1",
      userId: "user-1",
      subdomain: "adi-putri",
      status: "active",
    });
    const persistence = new MemoryPersistence({
      invitations: [activeInv],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    // Rejects empty addonSlugs when no draft activation
    await expect(
      app.commerce.createCheckoutOrder({
        userId: "user-1",
        addonSlugs: [],
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });

    // Rejects feature_upgrade without invitationId
    await expect(
      app.commerce.createCheckoutOrder({
        userId: "user-1",
        addonSlugs: ["remove-watermark"],
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });

    // Allows standalone digital_product + service without invitationId
    const standalone = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      addonSlugs: ["wedding-budget-planner", "jasa-terima-beres"],
    });
    expect(standalone.order.totalAmount).toBe(148000);
    expect(standalone.items).toHaveLength(2);
    expect(standalone.order.checkoutContext).toEqual({});

    // Allows post-activation feature upgrades targeting an active invitation without re-charging Template
    const postUpgrade = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: activeInv.id,
      addonSlugs: ["remove-watermark", "extend-1-year"],
    });
    expect(postUpgrade.order.totalAmount).toBe(80000);
    expect(postUpgrade.order.checkoutContext).toEqual({
      invitation_id: activeInv.id,
    });
    expect(postUpgrade.items.map((item) => item.productSnapshot.slug)).toEqual([
      "remove-watermark",
      "extend-1-year",
    ]);
  });

  it("rejects tampered Midtrans signatures, marks expire/deny statuses, activates Invitation for 1 year, locks Template switching, and stays idempotent on replay", async () => {
    const gateway = new FakeMidtransGateway();
    let currentTime = new Date("2026-06-01T10:00:00.000Z");
    const app = createAdansApp({
      persistence: new MemoryPersistence(),
      payment: gateway,
      clock: { now: () => currentTime },
    });

    const draft = await app.invitations.createDraft("user-1", "modern-minimal");
    const draftForCancel = await app.invitations.createDraft(
      "user-1",
      "floral-garden"
    );

    const cancelOrder = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draftForCancel.id,
      requestedSubdomain: "budi-sari",
      addonSlugs: [],
    });

    const cancelSig = gateway.signWebhookPayload({
      orderId: cancelOrder.order.midtransOrderId,
      statusCode: "202",
      grossAmount: String(cancelOrder.order.totalAmount),
    });

    const denied = await app.commerce.handleMidtransWebhook({
      order_id: cancelOrder.order.midtransOrderId,
      status_code: "202",
      gross_amount: String(cancelOrder.order.totalAmount),
      transaction_status: "deny",
      signature_key: cancelSig,
    });
    expect(denied.order.status).toBe("failed");
    expect(
      (await app.persistence.getInvitationById(draftForCancel.id))?.status
    ).toBe("draft");

    const expireOrder = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draftForCancel.id,
      requestedSubdomain: "budi-sari-2",
      addonSlugs: [],
    });
    const expireSig = gateway.signWebhookPayload({
      orderId: expireOrder.order.midtransOrderId,
      statusCode: "202",
      grossAmount: String(expireOrder.order.totalAmount),
    });
    const expiredResult = await app.commerce.handleMidtransWebhook({
      order_id: expireOrder.order.midtransOrderId,
      status_code: "202",
      gross_amount: String(expireOrder.order.totalAmount),
      transaction_status: "expire",
      signature_key: expireSig,
    });
    expect(expiredResult.order.status).toBe("expired");
    expect(
      (await app.persistence.getInvitationById(draftForCancel.id))?.status
    ).toBe("draft");

    // Main activation checkout with extend-1-year + wedding-budget-planner
    const checkout = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draft.id,
      requestedSubdomain: "raka-nadia",
      addonSlugs: ["wedding-budget-planner", "extend-1-year"],
    });

    // Tampered signature must throw explicit Unauthorized error
    await expect(
      app.commerce.handleMidtransWebhook({
        order_id: checkout.order.midtransOrderId,
        status_code: "200",
        gross_amount: String(checkout.order.totalAmount),
        transaction_status: "settlement",
        signature_key: "tampered-invalid-signature",
      })
    ).rejects.toMatchObject({
      name: "CommerceDomainError",
      code: "UNAUTHORIZED",
      statusCode: 401,
    });

    // Still draft before valid settlement
    expect((await app.persistence.getInvitationById(draft.id))?.status).toBe(
      "draft"
    );

    const validSignature = gateway.signWebhookPayload({
      orderId: checkout.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(checkout.order.totalAmount),
    });

    const firstSettlement = await app.commerce.handleMidtransWebhook({
      order_id: checkout.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(checkout.order.totalAmount),
      transaction_status: "settlement",
      signature_key: validSignature,
    });

    expect(firstSettlement.alreadyProcessed).toBe(false);
    expect(firstSettlement.order.status).toBe("paid");
    expect(firstSettlement.subdomainConflict).toBe(false);
    expect(firstSettlement.activatedInvitation?.status).toBe("active");
    expect(firstSettlement.activatedInvitation?.subdomain).toBe("raka-nadia");
    // 1 year base activation + 1 year extend-1-year = 2028-06-01
    expect(firstSettlement.activatedInvitation?.expiresAt).toBe(
      "2028-06-01T10:00:00.000Z"
    );
    expect(firstSettlement.grantedEntitlements).toHaveLength(2);

    // Template switching is now locked on the activated Invitation
    await expect(
      app.invitations.switchDraftTemplate("user-1", draft.id, "classic-paper")
    ).rejects.toMatchObject({
      name: "InvitationDomainError",
      code: "TEMPLATE_LOCKED",
    });

    // Replay the exact webhook later -> idempotent, never re-extends expiresAt or duplicates Entitlement rows
    currentTime = new Date("2026-06-02T10:00:00.000Z");
    const replay = await app.commerce.handleMidtransWebhook({
      order_id: checkout.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(checkout.order.totalAmount),
      transaction_status: "settlement",
      signature_key: validSignature,
    });

    expect(replay.alreadyProcessed).toBe(true);
    expect(replay.grantedEntitlements).toHaveLength(0);
    expect((await app.persistence.getInvitationById(draft.id))?.expiresAt).toBe(
      "2028-06-01T10:00:00.000Z"
    );
    expect(await app.commerce.listUserEntitlements("user-1")).toHaveLength(2);
  });

  it("handles concurrent Subdomain races without overwriting the winner and recovers cleanly via resolveSubdomainConflict", async () => {
    const gateway = new FakeMidtransGateway();
    const app = createAdansApp({
      persistence: new MemoryPersistence(),
      payment: gateway,
      clock: { now: () => new Date("2026-06-10T08:00:00.000Z") },
    });

    const draftA = await app.invitations.createDraft("user-a", "modern-minimal");
    const draftB = await app.invitations.createDraft("user-b", "classic-paper");

    // Both drafts reserve nothing pre-payment, so both checkout orders succeed while pending
    const orderA = await app.commerce.createCheckoutOrder({
      userId: "user-a",
      invitationId: draftA.id,
      requestedSubdomain: "budi-ani",
      addonSlugs: [],
    });
    const orderB = await app.commerce.createCheckoutOrder({
      userId: "user-b",
      invitationId: draftB.id,
      requestedSubdomain: "budi-ani",
      addonSlugs: ["extend-1-year"],
    });

    const sigA = gateway.signWebhookPayload({
      orderId: orderA.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(orderA.order.totalAmount),
    });
    const sigB = gateway.signWebhookPayload({
      orderId: orderB.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(orderB.order.totalAmount),
    });

    const [resA, resB] = await Promise.all([
      app.commerce.handleMidtransWebhook({
        order_id: orderA.order.midtransOrderId,
        status_code: "200",
        gross_amount: String(orderA.order.totalAmount),
        transaction_status: "settlement",
        signature_key: sigA,
      }),
      app.commerce.handleMidtransWebhook({
        order_id: orderB.order.midtransOrderId,
        status_code: "200",
        gross_amount: String(orderB.order.totalAmount),
        transaction_status: "settlement",
        signature_key: sigB,
      }),
    ]);

    // Winner claims budi-ani; loser gets recoverable conflict without overwriting winner
    expect(resA.subdomainConflict).toBe(false);
    expect(resA.activatedInvitation?.subdomain).toBe("budi-ani");
    expect(resB.subdomainConflict).toBe(true);
    expect(resB.order.status).toBe("paid");
    expect(resB.order.checkoutContext.subdomain_conflict).toBe(true);
    expect(resB.order.checkoutContext.conflict_subdomain).toBe("budi-ani");

    // Winner's subdomain was never overwritten
    const winnerInv = await app.persistence.getInvitationById(draftA.id);
    expect(winnerInv?.status).toBe("active");
    expect(winnerInv?.subdomain).toBe("budi-ani");
    expect(winnerInv?.userId).toBe("user-a");

    // Loser remains in draft until conflict is resolved
    const loserInvBefore = await app.persistence.getInvitationById(draftB.id);
    expect(loserInvBefore?.status).toBe("draft");
    expect(loserInvBefore?.subdomain).toBeNull();

    // Recover by claiming a replacement subdomain (still honoring extend-1-year from orderB)
    const recovered = await app.commerce.resolveSubdomainConflict({
      userId: "user-b",
      orderId: orderB.order.id,
      newSubdomain: "budi-ani-2026",
    });

    expect(recovered.invitation.status).toBe("active");
    expect(recovered.invitation.subdomain).toBe("budi-ani-2026");
    expect(recovered.invitation.expiresAt).toBe("2028-06-10T08:00:00.000Z");
    expect(recovered.order.checkoutContext.subdomain_conflict).toBe(false);
  });

  it("unpacks bundle-hemat-nikah, applies remove_watermark, stacks +1 year validity on active & expired Invitations, and enriches entitlements", async () => {
    const gateway = new FakeMidtransGateway();
    let currentTime = new Date("2026-06-01T00:00:00.000Z");

    const expiredInvitation = makeInvitation({
      id: "inv-expired-1",
      userId: "user-2",
      subdomain: "lama-sekali",
      status: "expired",
      expiresAt: "2025-01-01T00:00:00.000Z",
    });

    const app = createAdansApp({
      persistence: new MemoryPersistence({
        invitations: [expiredInvitation],
      }),
      payment: gateway,
      clock: { now: () => currentTime },
    });

    // User 1 activates draft with bundle-hemat-nikah + jasa-terima-beres via capture+accept
    const draft = await app.invitations.createDraft("user-1", "modern-minimal");
    const bundleOrder = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draft.id,
      requestedSubdomain: "ilham-aulia",
      addonSlugs: ["bundle-hemat-nikah", "jasa-terima-beres"],
    });
    // 99.000 + 119.000 + 99.000 = 317.000
    expect(bundleOrder.order.totalAmount).toBe(317000);

    const sig1 = gateway.signWebhookPayload({
      orderId: bundleOrder.order.midtransOrderId,
      statusCode: "200",
      grossAmount: "317000.00",
    });

    const settled = await app.commerce.handleMidtransWebhook({
      order_id: bundleOrder.order.midtransOrderId,
      status_code: "200",
      gross_amount: "317000.00",
      transaction_status: "capture",
      fraud_status: "accept",
      signature_key: sig1,
    });

    // Unpacked 3 bundle items + 1 jasa-terima-beres = 4 active Entitlements
    expect(settled.grantedEntitlements).toHaveLength(4);
    expect(settled.activatedInvitation?.features.remove_watermark).toBe(true);
    // 1 year base activation + 1 year from bundle = 2028-06-01
    expect(settled.activatedInvitation?.expiresAt).toBe(
      "2028-06-01T00:00:00.000Z"
    );

    const enrichedEntitlements = await app.commerce.listUserEntitlements("user-1");
    expect(enrichedEntitlements).toHaveLength(4);
    expect(
      enrichedEntitlements.map((item) => item.product?.slug).sort()
    ).toEqual([
      "extend-1-year",
      "jasa-terima-beres",
      "remove-watermark",
      "wedding-budget-planner",
    ]);

    // Post-activation +1 year stacking on top of 2028-06-01 -> 2029-06-01
    currentTime = new Date("2026-07-15T12:00:00.000Z");
    const stackOrder = await app.commerce.createCheckoutOrder({
      userId: "user-1",
      invitationId: draft.id,
      addonSlugs: ["extend-1-year"],
    });
    const stackSig = gateway.signWebhookPayload({
      orderId: stackOrder.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(stackOrder.order.totalAmount),
    });
    await app.commerce.handleMidtransWebhook({
      order_id: stackOrder.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(stackOrder.order.totalAmount),
      transaction_status: "settlement",
      signature_key: stackSig,
    });

    const stackedInv = await app.persistence.getInvitationById(draft.id);
    expect(stackedInv?.expiresAt).toBe("2029-06-01T00:00:00.000Z");

    // Expired invitation receiving extend-1-year renews from max(past, now) = now -> 2027-07-15 & reactivates
    const renewOrder = await app.commerce.createCheckoutOrder({
      userId: "user-2",
      invitationId: expiredInvitation.id,
      addonSlugs: ["extend-1-year", "remove-watermark"],
    });
    const renewSig = gateway.signWebhookPayload({
      orderId: renewOrder.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(renewOrder.order.totalAmount),
    });
    await app.commerce.handleMidtransWebhook({
      order_id: renewOrder.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(renewOrder.order.totalAmount),
      transaction_status: "settlement",
      signature_key: renewSig,
    });

    const renewedInv = await app.persistence.getInvitationById(
      expiredInvitation.id
    );
    expect(renewedInv?.status).toBe("active");
    expect(renewedInv?.expiresAt).toBe("2027-07-15T12:00:00.000Z");
    expect(renewedInv?.features.remove_watermark).toBe(true);
  });
});
