import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
  type Order,
  type Product,
} from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  SEED_PRODUCTS,
  createAdansApp,
} from "@adans/core";

const pushMock = vi.fn();
const refreshMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
  usePathname: () => "/dashboard/addons",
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
import { POST as createDraftPost } from "@/app/api/invitations/route";
import { POST as checkoutPost } from "@/app/api/checkout/route";
import { POST as simulatePayPost } from "@/app/api/checkout/simulate-pay/route";
import { POST as resolveConflictPost } from "@/app/api/checkout/resolve-conflict/route";
import { POST as midtransWebhookPost } from "@/app/api/webhooks/midtrans/route";
import CheckoutPage from "@/app/checkout/page";
import DashboardAddonsPage from "@/app/dashboard/addons/page";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { AddonsStoreView } from "@/components/dashboard/addons-store-view";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

describe("Core Platform Checkout, Webhook & Add-on Store Seams", () => {
  beforeEach(() => {
    cookieJar.clear();
    pushMock.mockReset();
    refreshMock.mockReset();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.MIDTRANS_SERVER_KEY;
    resetGlobalAdansApp();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("gates /api/checkout and /api/checkout/simulate-pay, disables simulate-pay when MIDTRANS_SERVER_KEY is set, and fulfills via signed webhook", async () => {
    // Unauthenticated checkout must return 401
    const unauthRes = await checkoutPost(
      new Request("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addonSlugs: ["wedding-budget-planner"] }),
      })
    );
    expect(unauthRes.status).toBe(401);

    // Login user
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "raka.nadia@example.com",
          fullName: "Raka & Nadia",
        }),
      })
    );

    // Create a draft invitation
    const draftRes = await createDraftPost(
      new Request("http://localhost:3000/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: "modern-minimal" }),
      })
    );
    const { invitation: draft } = (await draftRes.json()) as {
      invitation: Invitation;
    };

    // Create checkout order for draft activation + remove-watermark
    const checkoutRes = await checkoutPost(
      new Request("http://localhost:3000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId: draft.id,
          requestedSubdomain: "raka-nadia",
          addonSlugs: ["remove-watermark", "wedding-budget-planner"],
        }),
      })
    );
    expect(checkoutRes.status).toBe(201);
    const checkoutJson = (await checkoutRes.json()) as {
      order: Order;
      snapToken: string;
    };
    expect(checkoutJson.order.status).toBe("pending");
    expect(checkoutJson.order.totalAmount).toBe(183000); // 99k + 35k + 49k
    expect(checkoutJson.snapToken).toBe(
      `fake-snap-${checkoutJson.order.midtransOrderId}`
    );

    // Tampered webhook call directly to /api/webhooks/midtrans is rejected with 401
    const tamperedWebhookRes = await midtransWebhookPost(
      new Request("http://localhost:3000/api/webhooks/midtrans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: checkoutJson.order.midtransOrderId,
          status_code: "200",
          gross_amount: "183000",
          transaction_status: "settlement",
          signature_key: "tampered",
        }),
      })
    );
    expect(tamperedWebhookRes.status).toBe(401);

    // When real MIDTRANS_SERVER_KEY is active, /api/checkout/simulate-pay must be disabled (403)
    process.env.MIDTRANS_SERVER_KEY = "SB-Mid-server-real-key";
    const disabledSimRes = await simulatePayPost(
      new Request("http://localhost:3000/api/checkout/simulate-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          midtransOrderId: checkoutJson.order.midtransOrderId,
        }),
      })
    );
    expect(disabledSimRes.status).toBe(403);
    delete process.env.MIDTRANS_SERVER_KEY;

    // In local demo mode, /api/checkout/simulate-pay settles via signed FakeMidtransGateway webhook
    const simRes = await simulatePayPost(
      new Request("http://localhost:3000/api/checkout/simulate-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          midtransOrderId: checkoutJson.order.midtransOrderId,
        }),
      })
    );
    expect(simRes.status).toBe(200);
    const simJson = (await simRes.json()) as {
      order: Order;
      activatedInvitation: Invitation | null;
      alreadyProcessed: boolean;
      subdomainConflict: boolean;
    };
    expect(simJson.order.status).toBe("paid");
    expect(simJson.activatedInvitation?.status).toBe("active");
    expect(simJson.activatedInvitation?.subdomain).toBe("raka-nadia");
    expect(simJson.activatedInvitation?.features.remove_watermark).toBe(true);
    expect(simJson.subdomainConflict).toBe(false);

    // Idempotent replay via /api/webhooks/midtrans
    const gateway = new FakeMidtransGateway();
    const validSig = gateway.signWebhookPayload({
      orderId: checkoutJson.order.midtransOrderId,
      statusCode: "200",
      grossAmount: "183000",
    });
    const replayRes = await midtransWebhookPost(
      new Request("http://localhost:3000/api/webhooks/midtrans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: checkoutJson.order.midtransOrderId,
          status_code: "200",
          gross_amount: "183000",
          transaction_status: "settlement",
          signature_key: validSig,
        }),
      })
    );
    expect(replayRes.status).toBe(200);
    const replayJson = (await replayRes.json()) as { alreadyProcessed: boolean };
    expect(replayJson.alreadyProcessed).toBe(true);
  });

  it("resolves a concurrent subdomain conflict via /api/checkout/resolve-conflict", async () => {
    const persistence = new MemoryPersistence({
      invitations: [
        {
          id: "inv-winner",
          userId: "other-user",
          productId: "00000000-0000-4000-8000-000000000001",
          templateSlug: "modern-minimal",
          subdomain: "dimas-tari",
          status: "active",
          expiresAt: "2027-06-01T00:00:00.000Z",
          schemaVersion: 1,
          contentData: structuredClone(DUMMY_INVITATION_DATA),
          activeSections: { ...DEFAULT_SECTIONS },
          features: { ...DEFAULT_FEATURES },
          createdAt: "2026-06-01T00:00:00.000Z",
          updatedAt: "2026-06-01T00:00:00.000Z",
        },
      ],
    });
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "dimas@example.com",
          fullName: "Dimas & Tari",
        }),
      })
    );

    const draftRes = await createDraftPost(
      new Request("http://localhost:3000/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: "modern-minimal" }),
      })
    );
    const { invitation: draft } = (await draftRes.json()) as {
      invitation: Invitation;
    };

    // Simulate a paid order that encountered a concurrent subdomain conflict
    const { order: conflictOrder } = await persistence.createOrderWithItems({
      order: {
        userId: draft.userId,
        midtransOrderId: "ADANS-CONFLICT-1",
        snapToken: "fake-snap-ADANS-CONFLICT-1",
        totalAmount: 99000,
        status: "paid",
        paidAt: "2026-06-01T09:00:00.000Z",
        checkoutContext: {
          invitation_id: draft.id,
          subdomain: "dimas-tari",
          subdomain_conflict: true,
          conflict_subdomain: "dimas-tari",
          conflict_reason: "Subdomain dimas-tari sudah diklaim.",
        },
      },
      items: [],
    });

    const resolveRes = await resolveConflictPost(
      new Request("http://localhost:3000/api/checkout/resolve-conflict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: conflictOrder.id,
          subdomain: "dimas-tari-official",
        }),
      })
    );
    expect(resolveRes.status).toBe(200);
    const resolvedJson = (await resolveRes.json()) as {
      order: Order;
      invitation: Invitation;
    };
    expect(resolvedJson.invitation.status).toBe("active");
    expect(resolvedJson.invitation.subdomain).toBe("dimas-tari-official");
    expect(resolvedJson.order.checkoutContext.subdomain_conflict).toBe(false);
  });

  it("renders CheckoutView activation flow with debounced subdomain check, live total IDR, demo settlement simulation, and conflict recovery", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const draftInv: Invitation = {
      id: "inv-draft-ui",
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
    };

    const templateProduct = SEED_PRODUCTS.find(
      (p) => p.slug === "modern-minimal"
    )!;
    const addonProducts = SEED_PRODUCTS.filter((p) => p.type !== "template");

    let simulateConflict = true;

    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.startsWith("/api/subdomains/check")) {
          const parsed = new URL(url, "http://localhost:3000");
          const sub = (parsed.searchParams.get("subdomain") ?? "")
            .trim()
            .toLowerCase();
          if (sub.length < 3) {
            return new Response(
              JSON.stringify({
                normalized: sub,
                available: false,
                reason: "too_short",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
          if (sub === "admin") {
            return new Response(
              JSON.stringify({
                normalized: sub,
                available: false,
                reason: "reserved",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
          if (sub === "raka-nadia") {
            return new Response(
              JSON.stringify({
                normalized: sub,
                available: false,
                reason: "taken",
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
          return new Response(
            JSON.stringify({
              normalized: sub,
              available: true,
              reason: "available",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url === "/api/checkout" && init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as {
            requestedSubdomain: string;
            addonSlugs: string[];
          };
          expect(body.requestedSubdomain).toBe("budi-ani");
          expect(body.addonSlugs).toEqual([
            "wedding-budget-planner",
            "remove-watermark",
          ]);
          return new Response(
            JSON.stringify({
              order: {
                id: "ord-1",
                userId: "user-1",
                midtransOrderId: "ADANS-UI-1",
                snapToken: "fake-snap-ADANS-UI-1",
                totalAmount: 183000,
                status: "pending",
                checkoutContext: {
                  invitation_id: draftInv.id,
                  subdomain: "budi-ani",
                },
                paidAt: null,
                createdAt: "2026-06-01T00:00:00.000Z",
              },
              items: [],
              snapToken: "fake-snap-ADANS-UI-1",
            }),
            { status: 201, headers: { "Content-Type": "application/json" } }
          );
        }

        if (url === "/api/checkout/simulate-pay" && init?.method === "POST") {
          if (simulateConflict) {
            simulateConflict = false;
            return new Response(
              JSON.stringify({
                alreadyProcessed: false,
                subdomainConflict: true,
                activatedInvitation: null,
                grantedEntitlements: [],
                order: {
                  id: "ord-1",
                  userId: "user-1",
                  midtransOrderId: "ADANS-UI-1",
                  snapToken: "fake-snap-ADANS-UI-1",
                  totalAmount: 183000,
                  status: "paid",
                  checkoutContext: {
                    invitation_id: draftInv.id,
                    subdomain: "budi-ani",
                    subdomain_conflict: true,
                    conflict_subdomain: "budi-ani",
                    conflict_reason:
                      "Subdomain 'budi-ani' sudah diklaim pembayaran lain.",
                  },
                  paidAt: "2026-06-01T00:01:00.000Z",
                  createdAt: "2026-06-01T00:00:00.000Z",
                },
              }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
        }

        if (
          url === "/api/checkout/resolve-conflict" &&
          init?.method === "POST"
        ) {
          const body = JSON.parse(String(init.body)) as {
            orderId: string;
            subdomain: string;
          };
          return new Response(
            JSON.stringify({
              order: {
                id: body.orderId,
                userId: "user-1",
                midtransOrderId: "ADANS-UI-1",
                snapToken: "fake-snap-ADANS-UI-1",
                totalAmount: 183000,
                status: "paid",
                checkoutContext: {
                  invitation_id: draftInv.id,
                  subdomain: body.subdomain,
                  subdomain_conflict: false,
                },
                paidAt: "2026-06-01T00:01:00.000Z",
                createdAt: "2026-06-01T00:00:00.000Z",
              },
              invitation: {
                ...draftInv,
                status: "active",
                subdomain: body.subdomain,
                expiresAt: "2027-06-01T00:01:00.000Z",
                features: { remove_watermark: true },
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }

        return new Response("{}", { status: 404 });
      }
    );
    vi.stubGlobal("fetch", fetchMock);

    render(
      <CheckoutView
        userEmail="raka@example.com"
        userFullName="Raka & Nadia"
        targetInvitation={draftInv}
        targetTemplate={templateProduct}
        eligibleInvitations={[]}
        addonProducts={addonProducts}
        initialSelectedAddonSlugs={[]}
        isMidtransConfigured={false}
        rootDomain="localhost:3001"
      />
    );

    // Base template total starts at Rp99.000
    expect(screen.getByTestId("checkout-total-idr")).toHaveTextContent(
      "Rp99.000"
    );

    // Subdomain debounced validation
    const subInput = screen.getByLabelText(/Pilih Subdomain Undangan/i);
    fireEvent.change(subInput, { target: { value: "ab" } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(/Min\. 3 karakter/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "admin" } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(/Direservasi/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "raka-nadia" } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(/Sudah dipakai/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "budi-ani" } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText("Tersedia")).toBeInTheDocument();

    // Toggle Add-on checkboxes -> live recalculation
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Wedding Budget Planner/i })
    );
    expect(screen.getByTestId("checkout-total-idr")).toHaveTextContent(
      "Rp148.000"
    );

    fireEvent.click(
      screen.getByRole("checkbox", { name: /Hapus Watermark Platform/i })
    );
    expect(screen.getByTestId("checkout-total-idr")).toHaveTextContent(
      "Rp183.000"
    );

    // Create Snap Order
    fireEvent.click(
      screen.getByRole("button", { name: /Bayar via Midtrans Snap/i })
    );

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Simulasi Pembayaran Lunas/i })
      ).toBeInTheDocument();
    });

    // Simulate payment -> triggers conflict recovery banner
    fireEvent.click(
      screen.getByRole("button", { name: /Simulasi Pembayaran Lunas/i })
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Subdomain/i);
    });

    // Enter replacement subdomain & recover
    const recoveryInput = screen.getByLabelText(/Subdomain Pengganti/i);
    fireEvent.change(recoveryInput, { target: { value: "budi-ani-2027" } });
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Klaim Subdomain Pengganti/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Undangan Berhasil Diaktifkan/i)
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: /budi-ani-2027\.localhost:3001/i })
    ).toBeInTheDocument();
  });

  it("supports standalone ?addon= checkout and renders DashboardShell navigation + AddonsStoreView with Budget Planner & Terima Beres WhatsApp handoff", () => {
    const addonProducts: Product[] = SEED_PRODUCTS.filter(
      (p) => p.type !== "template"
    );
    const activeInv: Invitation = {
      id: "inv-active-ui",
      userId: "user-1",
      productId: "00000000-0000-4000-8000-000000000001",
      templateSlug: "modern-minimal",
      subdomain: "ilham-aulia",
      status: "active",
      expiresAt: "2027-06-01T00:00:00.000Z",
      schemaVersion: 1,
      contentData: structuredClone(DUMMY_INVITATION_DATA),
      activeSections: { ...DEFAULT_SECTIONS },
      features: { remove_watermark: false },
      createdAt: "2026-06-01T00:00:00.000Z",
      updatedAt: "2026-06-01T00:00:00.000Z",
    };

    // Standalone checkout pre-selected with wedding-budget-planner
    const { unmount: unmountCheckout } = render(
      <CheckoutView
        userEmail="raka@example.com"
        userFullName="Raka & Nadia"
        targetInvitation={null}
        targetTemplate={null}
        eligibleInvitations={[activeInv]}
        addonProducts={addonProducts}
        initialSelectedAddonSlugs={["wedding-budget-planner"]}
        isMidtransConfigured={false}
        rootDomain="localhost:3001"
      />
    );
    expect(screen.getByTestId("checkout-total-idr")).toHaveTextContent(
      "Rp49.000"
    );
    expect(
      screen.getByRole("checkbox", { name: /Wedding Budget Planner/i })
    ).toBeChecked();
    unmountCheckout();

    const budgetProduct = addonProducts.find(
      (p) => p.slug === "wedding-budget-planner"
    )!;
    const terimaBeresProduct = addonProducts.find(
      (p) => p.slug === "jasa-terima-beres"
    )!;

    render(
      <DashboardShell
        session={{
          userId: "user-1",
          email: "raka@example.com",
          fullName: "Raka & Nadia",
          role: "user",
          provider: "demo",
        }}
      >
        <AddonsStoreView
          userEmail="raka@example.com"
          userFullName="Raka & Nadia"
          entitlements={[
            {
              id: "ent-1",
              userId: "user-1",
              productId: budgetProduct.id,
              invitationId: null,
              orderId: "ord-1",
              status: "active",
              unlockedAt: "2026-06-01T00:00:00.000Z",
              product: budgetProduct,
            },
            {
              id: "ent-2",
              userId: "user-1",
              productId: terimaBeresProduct.id,
              invitationId: activeInv.id,
              orderId: "ord-2",
              status: "active",
              unlockedAt: "2026-06-01T00:00:00.000Z",
              product: terimaBeresProduct,
            },
          ]}
          addonProducts={addonProducts}
          invitations={[activeInv]}
        />
      </DashboardShell>
    );

    // DashboardShell has "Produk & Add-on" navigation link
    const nav = screen.getByRole("navigation", { name: /Navigasi Dashboard/i });
    expect(
      within(nav).getByRole("link", { name: /Produk & Add-on/i })
    ).toHaveAttribute("href", "/dashboard/addons");

    // Produk Saya displays Budget Planner direct route and Terima Beres WhatsApp CTA
    const myProductsSection = screen.getByRole("region", {
      name: /Produk Saya/i,
    });
    expect(
      within(myProductsSection).getByRole("link", {
        name: /Buka Wedding Budget Planner/i,
      })
    ).toHaveAttribute("href", "/dashboard/addons/budget-planner");

    const waCta = within(myProductsSection).getByRole("link", {
      name: /Kirim Data via WhatsApp ke Admin/i,
    });
    expect(waCta.getAttribute("href")).toContain("https://wa.me/6281234567890");

    // Add-on Store surfaces invitation-targeted checkout links for active Invitations
    const storeSection = screen.getByRole("region", {
      name: /Add-on Store/i,
    });
    expect(
      within(storeSection).getByRole("heading", { name: /Hapus Watermark Platform/i })
    ).toBeInTheDocument();
    expect(
      within(storeSection).getByRole("heading", { name: /Perpanjang Masa Aktif \+1 Tahun/i })
    ).toBeInTheDocument();
    expect(
      within(storeSection).getByRole("link", { name: /Beli Hapus Watermark/i })
    ).toHaveAttribute(
      "href",
      "/checkout?addon=remove-watermark&invitationId=inv-active-ui"
    );
  });

  it("renders CheckoutPage and DashboardAddonsPage Server Components for authenticated users", async () => {
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "ssr.couple@example.com",
          fullName: "SSR Couple",
        }),
      })
    );

    const checkoutElement = await CheckoutPage({
      searchParams: Promise.resolve({ addon: "wedding-budget-planner" }),
    });
    const { unmount } = render(checkoutElement);
    expect(screen.getByTestId("checkout-total-idr")).toHaveTextContent(
      "Rp49.000"
    );
    unmount();

    const addonsElement = await DashboardAddonsPage();
    render(addonsElement);
    expect(
      screen.getByRole("heading", { name: /Produk Saya & Add-on Store/i })
    ).toBeInTheDocument();
  });
});
