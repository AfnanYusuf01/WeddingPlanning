import { describe, expect, it } from "vitest";
import {
  BudgetDomainError,
  EntitlementRequiredError,
  FakeMidtransGateway,
  MemoryPersistence,
  SEED_PRODUCTS,
  createAdansApp,
} from "../src/index";

describe("Seam 1: Wedding Budget Planner Service", () => {
  it("gates planner access by active wedding-budget-planner entitlement (direct or bundle) and exposes delivery_url only when entitled", async () => {
    const customProducts = SEED_PRODUCTS.map((product) =>
      product.slug === "wedding-budget-planner"
        ? {
            ...product,
            metadata: {
              ...product.metadata,
              delivery_url: "https://docs.google.com/spreadsheets/d/adans-budget",
            },
          }
        : product
    );

    const persistence = new MemoryPersistence({ products: customProducts });
    await persistence.upsertProfile({
      id: "user-unentitled",
      email: "unentitled@example.com",
      fullName: "Belum Beli",
    });
    await persistence.upsertProfile({
      id: "user-revoked",
      email: "revoked@example.com",
      fullName: "Revoked User",
    });
    await persistence.upsertProfile({
      id: "user-direct",
      email: "direct@example.com",
      fullName: "Direct Buyer",
    });
    await persistence.upsertProfile({
      id: "user-bundle",
      email: "bundle@example.com",
      fullName: "Bundle Buyer",
    });

    const plannerProduct = customProducts.find(
      (p) => p.slug === "wedding-budget-planner"
    )!;

    await persistence.createEntitlement({
      userId: "user-revoked",
      productId: plannerProduct.id,
      status: "revoked",
      unlockedAt: "2026-06-01T00:00:00.000Z",
    });

    const gateway = new FakeMidtransGateway();
    const app = createAdansApp({
      persistence,
      payment: gateway,
      clock: { now: () => new Date("2026-06-10T10:00:00.000Z") },
    });

    // Unentitled user does not have access and does not receive paid externalDeliveryUrl
    expect(await app.budget.checkPlannerAccess("user-unentitled")).toEqual({
      entitled: false,
      externalDeliveryUrl: null,
    });
    await expect(
      app.budget.getPlannerWorkspace("user-unentitled")
    ).rejects.toBeInstanceOf(EntitlementRequiredError);

    // Revoked entitlement is also rejected with 403
    expect(await app.budget.checkPlannerAccess("user-revoked")).toEqual({
      entitled: false,
      externalDeliveryUrl: null,
    });
    try {
      await app.budget.getPlannerWorkspace("user-revoked");
      expect.unreachable("Expected EntitlementRequiredError");
    } catch (error) {
      expect(error).toBeInstanceOf(EntitlementRequiredError);
      expect((error as EntitlementRequiredError).statusCode).toBe(403);
    }

    // Direct entitlement grants access and exposes externalDeliveryUrl
    await persistence.createEntitlement({
      userId: "user-direct",
      productId: plannerProduct.id,
      status: "active",
      unlockedAt: "2026-06-10T09:00:00.000Z",
    });
    expect(await app.budget.checkPlannerAccess("user-direct")).toEqual({
      entitled: true,
      externalDeliveryUrl: "https://docs.google.com/spreadsheets/d/adans-budget",
    });
    const directWorkspace = await app.budget.getPlannerWorkspace("user-direct");
    expect(directWorkspace).toEqual({
      items: [],
      externalDeliveryUrl: "https://docs.google.com/spreadsheets/d/adans-budget",
      summary: {
        totalItems: 0,
        totalEstimated: 0,
        totalActual: 0,
        remainingVariance: 0,
        byStatus: {
          belum: { count: 0, estimatedAmount: 0, actualAmount: 0 },
          dp: { count: 0, estimatedAmount: 0, actualAmount: 0 },
          lunas: { count: 0, estimatedAmount: 0, actualAmount: 0 },
        },
      },
    });

    // Purchasing bundle-hemat-nikah via commerce checkout + Midtrans webhook unlocks budget planner
    const draft = await app.invitations.createDraft("user-bundle", "modern-minimal");
    const checkout = await app.commerce.createCheckoutOrder({
      userId: "user-bundle",
      invitationId: draft.id,
      requestedSubdomain: "bundle-couple",
      addonSlugs: ["bundle-hemat-nikah"],
    });
    const sig = gateway.signWebhookPayload({
      orderId: checkout.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(checkout.order.totalAmount),
    });
    await app.commerce.handleMidtransWebhook({
      order_id: checkout.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(checkout.order.totalAmount),
      transaction_status: "settlement",
      signature_key: sig,
    });

    expect(await app.budget.checkPlannerAccess("user-bundle")).toEqual({
      entitled: true,
      externalDeliveryUrl: "https://docs.google.com/spreadsheets/d/adans-budget",
    });
  });

  it("supports Budget Item CRUD, exact summary totals, non-negative integer validation, and strict cross-user isolation", async () => {
    const persistence = new MemoryPersistence();
    const plannerProduct = SEED_PRODUCTS.find(
      (p) => p.slug === "wedding-budget-planner"
    )!;

    await persistence.createEntitlement({
      userId: "user-a",
      productId: plannerProduct.id,
      status: "active",
      unlockedAt: "2026-06-01T00:00:00.000Z",
    });
    await persistence.createEntitlement({
      userId: "user-b",
      productId: plannerProduct.id,
      status: "active",
      unlockedAt: "2026-06-01T00:00:00.000Z",
    });

    let tick = 0;
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: {
        now: () => {
          tick += 1;
          return new Date(Date.UTC(2026, 5, 10, 12, 0, tick));
        },
      },
    });

    // Unentitled user cannot mutate items
    await expect(
      app.budget.addBudgetItem("user-no-access", {
        category: "Venue",
        itemName: "Gedung",
        estimatedAmount: 10000000,
        actualAmount: 0,
        status: "belum",
      })
    ).rejects.toBeInstanceOf(EntitlementRequiredError);

    // Non-negative integer & empty string validation
    await expect(
      app.budget.addBudgetItem("user-a", {
        category: "Venue",
        itemName: "Gedung",
        estimatedAmount: -100,
        actualAmount: 0,
        status: "belum",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    await expect(
      app.budget.addBudgetItem("user-a", {
        category: "Venue",
        itemName: "Gedung",
        estimatedAmount: 1000.5,
        actualAmount: 0,
        status: "belum",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    await expect(
      app.budget.addBudgetItem("user-a", {
        category: "   ",
        itemName: "Gedung",
        estimatedAmount: 1000,
        actualAmount: 0,
        status: "belum",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    // Create 3 items for user-a (including a custom category)
    const venue = await app.budget.addBudgetItem("user-a", {
      category: "Venue",
      itemName: "Ballroom Hotel",
      estimatedAmount: 25000000,
      actualAmount: 24500000,
      status: "lunas",
    });
    const catering = await app.budget.addBudgetItem("user-a", {
      category: "Catering",
      itemName: "Prasmanan 500 Pax",
      estimatedAmount: 35000000,
      actualAmount: 15000000,
      status: "dp",
    });
    const musicCustom = await app.budget.addBudgetItem("user-a", {
      category: "Entertainment",
      itemName: "Akustik Band",
      estimatedAmount: 5000000,
      actualAmount: 0,
      status: "belum",
    });

    // Worked summary math check:
    // totalEstimated = 25M + 35M + 5M = 65,000,000
    // totalActual = 24.5M + 15M + 0 = 39,500,000
    // remainingVariance = 65M - 39.5M = 25,500,000
    const workspaceA = await app.budget.getPlannerWorkspace("user-a");
    expect(workspaceA.items).toHaveLength(3);
    expect(workspaceA.summary).toEqual({
      totalItems: 3,
      totalEstimated: 65000000,
      totalActual: 39500000,
      remainingVariance: 25500000,
      byStatus: {
        belum: { count: 1, estimatedAmount: 5000000, actualAmount: 0 },
        dp: { count: 1, estimatedAmount: 35000000, actualAmount: 15000000 },
        lunas: { count: 1, estimatedAmount: 25000000, actualAmount: 24500000 },
      },
    });

    // Cross-user isolation: entitled user-b cannot see, edit, or delete user-a's rows
    const workspaceB = await app.budget.getPlannerWorkspace("user-b");
    expect(workspaceB.items).toHaveLength(0);

    try {
      await app.budget.editBudgetItem("user-b", venue.id, {
        actualAmount: 1000,
      });
      expect.unreachable("Expected FORBIDDEN");
    } catch (error) {
      expect(error).toBeInstanceOf(BudgetDomainError);
      expect((error as BudgetDomainError).statusCode).toBe(403);
      expect((error as BudgetDomainError).code).toBe("FORBIDDEN");
    }

    await expect(
      app.budget.removeBudgetItem("user-b", catering.id)
    ).rejects.toMatchObject({ code: "FORBIDDEN", statusCode: 403 });

    // Nonexistent item -> 404
    await expect(
      app.budget.editBudgetItem("user-a", "nonexistent-id", { status: "lunas" })
    ).rejects.toMatchObject({ code: "NOT_FOUND", statusCode: 404 });

    // Edit catering to exceed estimate (tests negative variance) and delete musicCustom
    const updatedCatering = await app.budget.editBudgetItem("user-a", catering.id, {
      actualAmount: 42000000,
      status: "lunas",
    });
    expect(updatedCatering.actualAmount).toBe(42000000);
    expect(updatedCatering.status).toBe("lunas");

    await expect(
      app.budget.removeBudgetItem("user-a", musicCustom.id)
    ).resolves.toBe(true);

    // Worked math after edit + delete:
    // totalEstimated = 25M + 35M = 60,000,000
    // totalActual = 24.5M + 42M = 66,500,000
    // remainingVariance = 60M - 66.5M = -6,500,000
    const afterMutation = await app.budget.getPlannerWorkspace("user-a");
    expect(afterMutation.items.map((i) => i.id)).toEqual([venue.id, catering.id]);
    expect(afterMutation.summary).toEqual({
      totalItems: 2,
      totalEstimated: 60000000,
      totalActual: 66500000,
      remainingVariance: -6500000,
      byStatus: {
        belum: { count: 0, estimatedAmount: 0, actualAmount: 0 },
        dp: { count: 0, estimatedAmount: 0, actualAmount: 0 },
        lunas: { count: 2, estimatedAmount: 60000000, actualAmount: 66500000 },
      },
    });
  });

  it("exports RFC-4180 CSV with exact columns, quoting for commas/quotes/newlines, formula neutralization, and entitlement check", async () => {
    const persistence = new MemoryPersistence();
    const plannerProduct = SEED_PRODUCTS.find(
      (p) => p.slug === "wedding-budget-planner"
    )!;

    await persistence.createEntitlement({
      userId: "user-csv",
      productId: plannerProduct.id,
      status: "active",
      unlockedAt: "2026-06-01T00:00:00.000Z",
    });

    let tick = 0;
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: {
        now: () => {
          tick += 1;
          return new Date(Date.UTC(2026, 5, 10, 12, 0, tick));
        },
      },
    });

    await expect(
      app.budget.exportBudgetCsv("user-unentitled")
    ).rejects.toBeInstanceOf(EntitlementRequiredError);

    expect(await app.budget.exportBudgetCsv("user-csv")).toBe(
      "Category,Item Name,Estimated (IDR),Actual (IDR),Status,Updated At"
    );

    await app.budget.addBudgetItem("user-csv", {
      category: "Venue, Hall",
      itemName: 'Ballroom "Grand"\nLantai 2',
      estimatedAmount: 25000000,
      actualAmount: 24500000,
      status: "lunas",
    });
    await app.budget.addBudgetItem("user-csv", {
      category: '=HYPERLINK("http://evil.com")',
      itemName: '+cmd|"/C calc"!A0',
      estimatedAmount: 5000000,
      actualAmount: 2000000,
      status: "dp",
    });
    await app.budget.addBudgetItem("user-csv", {
      category: "-1+1",
      itemName: "@SUM(A1)",
      estimatedAmount: 1000000,
      actualAmount: 0,
      status: "belum",
    });

    const csv = await app.budget.exportBudgetCsv("user-csv");
    expect(csv).toBe(
      [
        "Category,Item Name,Estimated (IDR),Actual (IDR),Status,Updated At",
        '"Venue, Hall","Ballroom ""Grand""\nLantai 2",25000000,24500000,Lunas,2026-06-10T12:00:01.000Z',
        '"\'=HYPERLINK(""http://evil.com"")","\'+cmd|""/C calc""!A0",5000000,2000000,DP,2026-06-10T12:00:02.000Z',
        "'-1+1,'@SUM(A1),1000000,0,Belum,2026-06-10T12:00:03.000Z",
      ].join("\r\n")
    );
  });
});
