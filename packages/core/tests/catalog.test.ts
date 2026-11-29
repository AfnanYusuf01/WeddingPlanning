import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { DEFAULT_SECTIONS, type Product } from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  MidtransGateway,
  createAdansApp,
  getAdansApp,
} from "../src/index";

function makeProduct(overrides: Partial<Product>): Product {
  return {
    id: "prod-1",
    slug: "custom-product",
    type: "template",
    name: "Custom Product",
    description: "Deskripsi produk",
    price: 99000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {},
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Core Application Module (Catalog & Adapters)", () => {
  it("lists the seeded public active modern-minimal Template with default sections", async () => {
    const app = createAdansApp({
      persistence: new MemoryPersistence(),
      payment: new FakeMidtransGateway(),
    });

    const templates = await app.catalog.listPublicTemplates();
    const modernMinimal = templates.find((item) => item.slug === "modern-minimal");

    expect(modernMinimal).toBeDefined();
    expect(modernMinimal?.type).toBe("template");
    expect(modernMinimal?.name).toBe("Modern Minimal");
    expect(modernMinimal?.price).toBe(99000);
    expect(modernMinimal?.isPublic).toBe(true);
    expect(modernMinimal?.isActive).toBe(true);
    expect(modernMinimal?.metadata.default_sections).toEqual(DEFAULT_SECTIONS);

    const bySlug = await app.catalog.getPublicTemplateBySlug("modern-minimal");
    expect(bySlug?.id).toBe(modernMinimal?.id);
  });

  it("filters out private, inactive, and non-template products from public template queries", async () => {
    const persistence = new MemoryPersistence({
      products: [
        makeProduct({ id: "t-public", slug: "modern-minimal", type: "template" }),
        makeProduct({
          id: "t-private",
          slug: "vip-royal",
          type: "template",
          isPublic: false,
        }),
        makeProduct({
          id: "t-inactive",
          slug: "retired-template",
          type: "template",
          isActive: false,
        }),
        makeProduct({
          id: "a-planner",
          slug: "wedding-budget-planner",
          type: "digital_product",
          price: 49000,
        }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const templates = await app.catalog.listPublicTemplates();
    expect(templates.map((item) => item.slug)).toEqual(["modern-minimal"]);

    expect(await app.catalog.getPublicTemplateBySlug("vip-royal")).toBeNull();
    expect(await app.catalog.getPublicTemplateBySlug("retired-template")).toBeNull();

    const allPublicProducts = await app.catalog.listPublicProducts();
    expect(allPublicProducts.map((item) => item.slug)).toEqual([
      "modern-minimal",
      "wedding-budget-planner",
    ]);
  });

  it("selects in-memory fallback via getAdansApp() when external env vars are absent", async () => {
    const previousUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const previousServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    try {
      const app = getAdansApp();
      const templates = await app.catalog.listPublicTemplates();
      expect(templates.some((item) => item.slug === "modern-minimal")).toBe(true);
    } finally {
      if (previousUrl !== undefined) {
        process.env.NEXT_PUBLIC_SUPABASE_URL = previousUrl;
      }
      if (previousServiceKey !== undefined) {
        process.env.SUPABASE_SERVICE_ROLE_KEY = previousServiceKey;
      }
    }
  });

  it("verifies Midtrans SHA-512 webhook signatures across FakeMidtransGateway and MidtransGateway", async () => {
    const fakePayment = new FakeMidtransGateway();
    const snap = await fakePayment.createSnapTransaction({
      orderId: "ORD-1001",
      grossAmount: 99000,
      customerEmail: "raka@example.com",
      customerName: "Raka",
    });
    expect(snap.token).toBe("fake-snap-ORD-1001");

    const serverKey = "SB-Mid-server-test-key";
    const signatureKey = crypto
      .createHash("sha512")
      .update(`ORD-100120099000${serverKey}`)
      .digest("hex");

    const realGateway = new MidtransGateway({ serverKey, isProduction: false });
    expect(
      realGateway.verifyWebhookSignature({
        order_id: "ORD-1001",
        status_code: "200",
        gross_amount: "99000",
        signature_key: signatureKey,
      })
    ).toBe(true);

    expect(
      realGateway.verifyWebhookSignature({
        order_id: "ORD-1001",
        status_code: "200",
        gross_amount: "99000",
        signature_key: "tampered-signature",
      })
    ).toBe(false);
  });
});
