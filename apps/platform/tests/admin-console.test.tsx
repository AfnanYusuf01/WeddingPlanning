import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
  type Product,
} from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
} from "@adans/core";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
  usePathname: () => "/admin",
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
}));

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get(name: string) {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    getAll() {
      return Array.from(cookieJar.entries()).map(([name, value]) => ({
        name,
        value,
      }));
    },
    set(name: string, value: string) {
      cookieJar.set(name, value);
    },
    delete(name: string) {
      cookieJar.delete(name);
    },
  }),
}));

import { POST as demoLoginPost } from "@/app/api/auth/demo/route";
import { GET as adminOverviewGet } from "@/app/api/admin/overview/route";
import { GET as adminOrdersGet } from "@/app/api/admin/orders/route";
import {
  GET as adminProductsGet,
  POST as adminProductsPost,
} from "@/app/api/admin/products/route";
import { PATCH as adminProductPatch } from "@/app/api/admin/products/[id]/route";
import {
  GET as adminInvitationGet,
  PATCH as adminInvitationPatch,
} from "@/app/api/admin/invitations/[id]/route";
import AdminConsolePage from "@/app/admin/page";
import AdminImpersonateInvitationPage from "@/app/admin/invitations/[id]/page";
import { deriveDemoUserId } from "@/lib/auth-session";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

describe("Core Platform Admin Console, Private Template Assignment & Terima Beres Seams", () => {
  beforeEach(() => {
    cookieJar.clear();
    pushMock.mockReset();
    refreshMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    resetGlobalAdansApp();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("blocks unauthenticated (401) and non-admin users (403) on /api/admin/* and renders 403 notice on /admin", async () => {
    expect((await adminOverviewGet()).status).toBe(401);
    expect(
      (
        await adminOrdersGet(
          new Request("http://localhost:3000/api/admin/orders")
        )
      ).status
    ).toBe(401);
    expect((await adminProductsGet()).status).toBe(401);
    expect(
      (
        await adminInvitationPatch(
          new Request("http://localhost:3000/api/admin/invitations/inv-1", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }),
          { params: Promise.resolve({ id: "inv-1" }) }
        )
      ).status
    ).toBe(401);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "regular.couple@example.com",
          fullName: "Regular Couple",
          role: "user",
        }),
      })
    );

    expect((await adminOverviewGet()).status).toBe(403);
    expect(
      (
        await adminProductsPost(
          new Request("http://localhost:3000/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slug: "blocked-tpl",
              type: "template",
              name: "Blocked",
              price: 100000,
            }),
          })
        )
      ).status
    ).toBe(403);
    expect(
      (
        await adminProductPatch(
          new Request("http://localhost:3000/api/admin/products/prod-1", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isPublic: false }),
          }),
          { params: Promise.resolve({ id: "prod-1" }) }
        )
      ).status
    ).toBe(403);

    const pageEl = await AdminConsolePage();
    render(pageEl);
    expect(screen.getByText(/Akses Ditolak \(403\)/i)).toBeInTheDocument();
  });

  it("supports admin overview, order filtering, private template assignment, and Terima Beres impersonation via API & UI", async () => {
    const clientAId = deriveDemoUserId("client.a@example.com");
    const clientBId = deriveDemoUserId("client.b@example.com");
    const adminId = deriveDemoUserId("admin@adans.id");

    const clientActiveInv: Invitation = {
      id: "inv-client-a",
      userId: clientAId,
      productId: "00000000-0000-4000-8000-000000000001",
      templateSlug: "modern-minimal",
      subdomain: "client-a-wedding",
      status: "active",
      expiresAt: "2027-08-01T00:00:00.000Z",
      schemaVersion: 1,
      contentData: structuredClone(DUMMY_INVITATION_DATA),
      activeSections: { ...DEFAULT_SECTIONS },
      features: { ...DEFAULT_FEATURES },
      createdAt: "2026-08-01T00:00:00.000Z",
      updatedAt: "2026-08-01T00:00:00.000Z",
    };

    const persistence = new MemoryPersistence({
      profiles: [
        {
          id: adminId,
          email: "admin@adans.id",
          fullName: "Admin Adans",
          role: "admin",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        {
          id: clientAId,
          email: "client.a@example.com",
          fullName: "Client A",
          role: "user",
          createdAt: "2026-01-02T00:00:00.000Z",
        },
        {
          id: clientBId,
          email: "client.b@example.com",
          fullName: "Client B",
          role: "user",
          createdAt: "2026-01-03T00:00:00.000Z",
        },
      ],
      invitations: [clientActiveInv],
      orders: [
        {
          id: "ord-client-a",
          userId: clientAId,
          midtransOrderId: "ADANS-PAID-900",
          snapToken: "snap-900",
          totalAmount: 198000,
          status: "paid",
          checkoutContext: {
            invitation_id: clientActiveInv.id,
            subdomain: "client-a-wedding",
          },
          paidAt: "2026-08-01T01:00:00.000Z",
          createdAt: "2026-08-01T00:55:00.000Z",
        },
      ],
      orderItems: [
        {
          id: "oi-client-a-1",
          orderId: "ord-client-a",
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
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "admin@adans.id",
          fullName: "Admin Adans",
          role: "admin",
        }),
      })
    );

    const overviewRes = await adminOverviewGet();
    expect(overviewRes.status).toBe(200);
    const overviewJson = (await overviewRes.json()) as {
      overview: { totalRevenuePaid: number; activeInvitationsCount: number };
    };
    expect(overviewJson.overview.totalRevenuePaid).toBe(198000);
    expect(overviewJson.overview.activeInvitationsCount).toBe(1);

    const paidOrdersRes = await adminOrdersGet(
      new Request("http://localhost:3000/api/admin/orders?status=paid")
    );
    expect(paidOrdersRes.status).toBe(200);
    const paidOrdersJson = (await paidOrdersRes.json()) as {
      transactions: Array<{ order: { midtransOrderId: string } }>;
    };
    expect(paidOrdersJson.transactions[0]?.order.midtransOrderId).toBe(
      "ADANS-PAID-900"
    );

    // Create private template & assign to clientAId
    const createProdRes = await adminProductsPost(
      new Request("http://localhost:3000/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: "vip-heritage",
          type: "template",
          name: "VIP Heritage",
          price: 350000,
          isPublic: false,
          isActive: true,
        }),
      })
    );
    expect(createProdRes.status).toBe(201);
    const { product: createdTpl } = (await createProdRes.json()) as {
      product: Product;
    };

    const assignRes = await adminProductPatch(
      new Request(`http://localhost:3000/api/admin/products/${createdTpl.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignToUserId: clientAId }),
      }),
      { params: Promise.resolve({ id: createdTpl.id }) }
    );
    expect(assignRes.status).toBe(200);

    const app = (
      globalThis as unknown as {
        __adansDefaultApp: ReturnType<typeof createAdansApp>;
      }
    ).__adansDefaultApp;
    expect(
      (await app.invitations.listAvailableTemplates(clientAId)).some(
        (t) => t.slug === "vip-heritage"
      )
    ).toBe(true);
    expect(
      (await app.invitations.listAvailableTemplates(clientBId)).some(
        (t) => t.slug === "vip-heritage"
      )
    ).toBe(false);

    // Stub fetch for UI interactive actions
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.startsWith("/api/admin/invitations/") && init?.method === "PATCH") {
        const id = url.split("/").pop()!;
        return adminInvitationPatch(
          new Request(`http://localhost:3000${url}`, init),
          { params: Promise.resolve({ id }) }
        );
      }
      if (url.startsWith("/api/admin/orders")) {
        return adminOrdersGet(new Request(`http://localhost:3000${url}`));
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });

    // Render AdminConsolePage
    const consolePage = await AdminConsolePage();
    const { unmount } = render(consolePage);
    expect(screen.getByText(/Panel Kendali Adans Organizer/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Rp198\.000/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/ADANS-PAID-900/)).toBeInTheDocument();
    unmount();

    // Render AdminImpersonateInvitationPage and save changes via PATCH /api/admin/invitations/[id]
    const invGetRes = await adminInvitationGet(
      new Request(`http://localhost:3000/api/admin/invitations/${clientActiveInv.id}`),
      { params: Promise.resolve({ id: clientActiveInv.id }) }
    );
    expect(invGetRes.status).toBe(200);

    const editorPage = await AdminImpersonateInvitationPage({
      params: Promise.resolve({ id: clientActiveInv.id }),
    });
    render(editorPage);
    expect(screen.getByText(/Layanan Terima Beres/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nama Panggilan Mempelai Pria/i), {
      target: { value: "Raka Edited" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Simpan Bantu Edit/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Perubahan konten dan section undangan klien berhasil disimpan/i)
      ).toBeInTheDocument();
    });

    const refreshed = await persistence.getInvitationById(clientActiveInv.id);
    expect(refreshed?.contentData.groom.nickName).toBe("Raka Edited");
    expect(refreshed?.templateSlug).toBe("modern-minimal");
  });
});
