import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BudgetItem } from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  SEED_PRODUCTS,
  createAdansApp,
  type BudgetSummary,
} from "@adans/core";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
  usePathname: () => "/dashboard/addons/budget-planner",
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
import {
  GET as getBudgetWorkspace,
  POST as createBudgetItemPost,
} from "@/app/api/addons/budget-planner/route";
import {
  DELETE as deleteBudgetItem,
  PATCH as patchBudgetItem,
} from "@/app/api/addons/budget-planner/[itemId]/route";
import { GET as exportBudgetCsvGet } from "@/app/api/addons/budget-planner/export/route";
import DashboardBudgetPlannerPage from "@/app/dashboard/addons/budget-planner/page";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

describe("Core Platform Wedding Budget Planner API & UI Seams", () => {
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

  it("enforces auth, entitlement, ownership, CRUD, and CSV headers across /api/addons/budget-planner endpoints", async () => {
    // 1. Unauthenticated -> 401
    expect(
      (
        await getBudgetWorkspace(
          new Request("http://localhost:3000/api/addons/budget-planner")
        )
      ).status
    ).toBe(401);
    expect(
      (
        await createBudgetItemPost(
          new Request("http://localhost:3000/api/addons/budget-planner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              category: "Venue",
              itemName: "Gedung",
              estimatedAmount: 10000000,
              actualAmount: 0,
              status: "belum",
            }),
          })
        )
      ).status
    ).toBe(401);
    expect(
      (
        await exportBudgetCsvGet(
          new Request("http://localhost:3000/api/addons/budget-planner/export")
        )
      ).status
    ).toBe(401);

    // 2. Authenticated without entitlement -> 403
    const persistence = new MemoryPersistence();
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "locked.couple@example.com",
          fullName: "Locked Couple",
        }),
      })
    );

    expect(
      (
        await getBudgetWorkspace(
          new Request("http://localhost:3000/api/addons/budget-planner")
        )
      ).status
    ).toBe(403);
    expect(
      (
        await createBudgetItemPost(
          new Request("http://localhost:3000/api/addons/budget-planner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              category: "Venue",
              itemName: "Gedung",
              estimatedAmount: 10000000,
              actualAmount: 0,
              status: "belum",
            }),
          })
        )
      ).status
    ).toBe(403);
    expect(
      (
        await exportBudgetCsvGet(
          new Request("http://localhost:3000/api/addons/budget-planner/export")
        )
      ).status
    ).toBe(403);

    // 3. Grant entitlement to Owner A and verify CRUD + summary + CSV export
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner.a@example.com",
          fullName: "Owner A",
        }),
      })
    );
    const profiles = await persistence.getProductBySlug("wedding-budget-planner");
    expect(profiles).not.toBeNull();
    // Look up Owner A id via creating an entitlement after checking demo login user id
    const app = (
      globalThis as unknown as {
        __adansDefaultApp: ReturnType<typeof createAdansApp>;
      }
    ).__adansDefaultApp;
    const ownerAOrders = await app.commerce.createCheckoutOrder({
      userId: (
        await (async () => {
          // Resolve userId deterministically via auth-session helper
          const { deriveDemoUserId } = await import("@/lib/auth-session");
          return deriveDemoUserId("owner.a@example.com");
        })()
      ),
      addonSlugs: ["wedding-budget-planner"],
    });
    const sig = new FakeMidtransGateway().signWebhookPayload({
      orderId: ownerAOrders.order.midtransOrderId,
      statusCode: "200",
      grossAmount: String(ownerAOrders.order.totalAmount),
    });
    await app.commerce.handleMidtransWebhook({
      order_id: ownerAOrders.order.midtransOrderId,
      status_code: "200",
      gross_amount: String(ownerAOrders.order.totalAmount),
      transaction_status: "settlement",
      signature_key: sig,
    });

    // POST creates Budget Item
    const createRes = await createBudgetItemPost(
      new Request("http://localhost:3000/api/addons/budget-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Venue",
          itemName: 'Gedung "Serbaguna", Jakarta',
          estimatedAmount: 20000000,
          actualAmount: 10000000,
          status: "dp",
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const createdJson = (await createRes.json()) as { item: BudgetItem };
    expect(createdJson.item.itemName).toBe('Gedung "Serbaguna", Jakarta');

    // Invalid amount -> 400
    const badCreateRes = await createBudgetItemPost(
      new Request("http://localhost:3000/api/addons/budget-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Venue",
          itemName: "Invalid",
          estimatedAmount: -5000,
          actualAmount: 0,
          status: "belum",
        }),
      })
    );
    expect(badCreateRes.status).toBe(400);

    // GET workspace returns items + computed summary
    const getRes = await getBudgetWorkspace(
      new Request("http://localhost:3000/api/addons/budget-planner")
    );
    expect(getRes.status).toBe(200);
    const workspaceJson = (await getRes.json()) as {
      items: BudgetItem[];
      summary: BudgetSummary;
    };
    expect(workspaceJson.items).toHaveLength(1);
    expect(workspaceJson.summary.totalEstimated).toBe(20000000);
    expect(workspaceJson.summary.totalActual).toBe(10000000);
    expect(workspaceJson.summary.remainingVariance).toBe(10000000);

    // PATCH updates item
    const patchRes = await patchBudgetItem(
      new Request(
        `http://localhost:3000/api/addons/budget-planner/${createdJson.item.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actualAmount: 19500000,
            status: "lunas",
          }),
        }
      ),
      { params: Promise.resolve({ itemId: createdJson.item.id }) }
    );
    expect(patchRes.status).toBe(200);
    const patchedJson = (await patchRes.json()) as { item: BudgetItem };
    expect(patchedJson.item.actualAmount).toBe(19500000);
    expect(patchedJson.item.status).toBe("lunas");

    // GET /export returns RFC-4180 CSV with attachment Content-Disposition
    const exportRes = await exportBudgetCsvGet(
      new Request("http://localhost:3000/api/addons/budget-planner/export")
    );
    expect(exportRes.status).toBe(200);
    expect(exportRes.headers.get("content-type")).toBe(
      "text/csv; charset=utf-8"
    );
    expect(exportRes.headers.get("content-disposition")).toContain("attachment");
    const csvBody = await exportRes.text();
    expect(csvBody).toContain(
      "Category,Item Name,Estimated (IDR),Actual (IDR),Status,Updated At"
    );
    expect(csvBody).toContain('"Gedung ""Serbaguna"", Jakarta"');

    // Cross-user isolation: Entitled Owner B cannot PATCH or DELETE Owner A's item -> 403
    const { deriveDemoUserId } = await import("@/lib/auth-session");
    const plannerProduct = SEED_PRODUCTS.find(
      (p) => p.slug === "wedding-budget-planner"
    )!;
    await persistence.createEntitlement({
      userId: deriveDemoUserId("owner.b@example.com"),
      productId: plannerProduct.id,
      status: "active",
    });

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner.b@example.com",
          fullName: "Owner B",
        }),
      })
    );

    const crossPatch = await patchBudgetItem(
      new Request(
        `http://localhost:3000/api/addons/budget-planner/${createdJson.item.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ actualAmount: 0 }),
        }
      ),
      { params: Promise.resolve({ itemId: createdJson.item.id }) }
    );
    expect(crossPatch.status).toBe(403);

    const crossDelete = await deleteBudgetItem(
      new Request(
        `http://localhost:3000/api/addons/budget-planner/${createdJson.item.id}`,
        { method: "DELETE" }
      ),
      { params: Promise.resolve({ itemId: createdJson.item.id }) }
    );
    expect(crossDelete.status).toBe(403);

    // Log back in as Owner A and DELETE succeeds
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "owner.a@example.com",
          fullName: "Owner A",
        }),
      })
    );

    const deleteRes = await deleteBudgetItem(
      new Request(
        `http://localhost:3000/api/addons/budget-planner/${createdJson.item.id}`,
        { method: "DELETE" }
      ),
      { params: Promise.resolve({ itemId: createdJson.item.id }) }
    );
    expect(deleteRes.status).toBe(200);
    expect(await deleteRes.json()).toEqual({ deleted: true });
  });

  it("renders a locked upsell prompt pointing to /checkout?addon=wedding-budget-planner when user lacks active entitlement", async () => {
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "upsell.couple@example.com",
          fullName: "Upsell Couple",
        }),
      })
    );

    const pageElement = await DashboardBudgetPlannerPage();
    render(pageElement);

    expect(
      screen.getByRole("heading", { name: /Wedding Budget Planner/i })
    ).toBeInTheDocument();
    const cta = screen.getByRole("link", {
      name: /Buka Akses Wedding Budget Planner/i,
    });
    expect(cta).toHaveAttribute(
      "href",
      "/checkout?addon=wedding-budget-planner"
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Unduh CSV/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Unduh CSV/i })
    ).not.toBeInTheDocument();
  });

  it("renders entitled planner KPIs, optional external delivery_url link, and supports interactive Budget Item CRUD + CSV download", async () => {
    const customProducts = SEED_PRODUCTS.map((p) =>
      p.slug === "wedding-budget-planner"
        ? {
            ...p,
            metadata: {
              ...p.metadata,
              delivery_url: "https://notion.so/wedding-budget-template",
            },
          }
        : p
    );
    const persistence = new MemoryPersistence({ products: customProducts });
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "entitled.planner@example.com",
          fullName: "Entitled Couple",
        }),
      })
    );

    const { deriveDemoUserId } = await import("@/lib/auth-session");
    const userId = deriveDemoUserId("entitled.planner@example.com");
    const persistenceProduct = await persistence.getProductBySlug(
      "wedding-budget-planner"
    );
    await persistence.createEntitlement({
      userId,
      productId: persistenceProduct!.id,
      status: "active",
    });

    const app = (
      globalThis as unknown as {
        __adansDefaultApp: ReturnType<typeof createAdansApp>;
      }
    ).__adansDefaultApp;
    await app.budget.addBudgetItem(userId, {
      category: "Venue",
      itemName: "Gedung Balai",
      estimatedAmount: 25000000,
      actualAmount: 10000000,
      status: "dp",
    });

    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url === "/api/addons/budget-planner" && init?.method === "POST") {
        return createBudgetItemPost(
          new Request("http://localhost:3000/api/addons/budget-planner", init)
        );
      }
      if (
        url.startsWith("/api/addons/budget-planner/") &&
        init?.method === "PATCH"
      ) {
        const itemId = url.split("/").pop()!;
        return patchBudgetItem(
          new Request(`http://localhost:3000${url}`, init),
          { params: Promise.resolve({ itemId }) }
        );
      }
      if (
        url.startsWith("/api/addons/budget-planner/") &&
        init?.method === "DELETE"
      ) {
        const itemId = url.split("/").pop()!;
        return deleteBudgetItem(
          new Request(`http://localhost:3000${url}`, init),
          { params: Promise.resolve({ itemId }) }
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    });

    const pageElement = await DashboardBudgetPlannerPage();
    render(pageElement);

    expect(screen.getByText(/Entitlement Aktif/i)).toBeInTheDocument();
    expect(screen.getByText(/Gedung Balai/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Unduh CSV/i })).toHaveAttribute(
      "href",
      "/api/addons/budget-planner/export"
    );
    expect(
      screen.getByRole("link", { name: /Buka Template Eksternal/i })
    ).toHaveAttribute("href", "https://notion.so/wedding-budget-template");

    fireEvent.change(screen.getByLabelText(/Kategori/i), {
      target: { value: "__custom__" },
    });
    fireEvent.change(screen.getByLabelText(/Nama Kategori Kustom/i), {
      target: { value: "KUA" },
    });
    fireEvent.change(screen.getByLabelText(/Nama Pos \/ Vendor/i), {
      target: { value: "Administrasi" },
    });
    fireEvent.change(screen.getByLabelText(/Estimasi \(Rp\)/i), {
      target: { value: "2000000" },
    });
    fireEvent.change(screen.getByLabelText(/Aktual \(Rp\)/i), {
      target: { value: "2000000" },
    });
    fireEvent.change(screen.getByLabelText(/^Status$/i), {
      target: { value: "lunas" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: /Tambah Item/i }).closest("form")!
    );

    await waitFor(() => {
      expect(
        screen.getByRole("cell", { name: /^Administrasi$/i })
      ).toBeInTheDocument();
    });

    // Inline edit Gedung Balai -> Lunas
    fireEvent.click(
      screen.getByRole("button", { name: /Edit Gedung Balai/i })
    );
    fireEvent.change(screen.getByLabelText(/Edit status/i), {
      target: { value: "lunas" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Simpan Gedung Balai/i })
    );

    await waitFor(() => {
      expect(screen.getByText(/Lunas \(2\)/i)).toBeInTheDocument();
    });

    // Delete Administrasi
    fireEvent.click(
      screen.getByRole("button", { name: /Hapus Administrasi/i })
    );
    await waitFor(() => {
      expect(
        screen.queryByRole("cell", { name: /^Administrasi$/i })
      ).not.toBeInTheDocument();
    });
  });
});
