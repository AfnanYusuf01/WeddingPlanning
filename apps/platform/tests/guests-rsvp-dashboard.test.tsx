import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
  type Product,
  type Rsvp,
} from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
  type AnalyticsSummary,
  type RsvpSummary,
} from "@adans/core";

const cookieJar = new Map<string, string>();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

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
  DELETE as deleteGuest,
  GET as getGuests,
  POST as postGuests,
} from "@/app/api/invitations/[id]/guests/route";
import { GET as getAnalytics } from "@/app/api/invitations/[id]/analytics/route";
import {
  GET as getRsvps,
  PATCH as patchRsvp,
} from "@/app/api/invitations/[id]/rsvps/route";
import { GuestRsvpWorkspace } from "@/components/dashboard/guest-rsvp-workspace";
import { InvitationEditor } from "@/components/dashboard/invitation-editor";
import {
  buildInvitationPublicUrl,
  resolveInvitationsRootDomain,
  resolveRootDomain,
} from "@/lib/utils";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

function makeOwnedActiveInvitation(
  userId: string,
  overrides: Partial<Invitation> = {}
): Invitation {
  const contentData = structuredClone(DUMMY_INVITATION_DATA);
  contentData.groom.nickName = "Budi";
  contentData.bride.nickName = "Ani";
  return {
    id: "inv-owned-1",
    userId,
    productId: "00000000-0000-4006-8000-000000000001",
    templateSlug: "modern-minimal",
    subdomain: "budi-ani",
    status: "active",
    expiresAt: "2027-06-01T00:00:00.000Z",
    schemaVersion: 1,
    contentData,
    activeSections: { ...DEFAULT_SECTIONS },
    features: { ...DEFAULT_FEATURES },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Core Platform Dashboard Guest, Analytics & RSVP APIs", () => {
  beforeEach(() => {
    cookieJar.clear();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    resetGlobalAdansApp();
  });

  it("enforces auth and ownership across guests, analytics, and rsvps API endpoints", async () => {
    // 1. Unauthenticated -> 401
    expect(
      (
        await getGuests(
          new Request("http://localhost:3000/api/invitations/inv-1/guests"),
          { params: Promise.resolve({ id: "inv-1" }) }
        )
      ).status
    ).toBe(401);
    expect(
      (
        await getAnalytics(
          new Request("http://localhost:3000/api/invitations/inv-1/analytics"),
          { params: Promise.resolve({ id: "inv-1" }) }
        )
      ).status
    ).toBe(401);
    expect(
      (
        await getRsvps(
          new Request("http://localhost:3000/api/invitations/inv-1/rsvps"),
          { params: Promise.resolve({ id: "inv-1" }) }
        )
      ).status
    ).toBe(401);

    // 2. Sign in as owner and seed an invitation + visit + rsvp
    const loginRes = await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "budi.ani@example.com",
          fullName: "Budi & Ani",
        }),
      })
    );
    const { session } = (await loginRes.json()) as {
      session: { userId: string };
    };

    const ownedInv = makeOwnedActiveInvitation(session.userId);
    const persistence = new MemoryPersistence({
      invitations: [ownedInv],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });
    const g = globalThis as unknown as { __adansDefaultApp?: unknown };
    g.__adansDefaultApp = app;

    // Add single + bulk guests via POST /api/invitations/[id]/guests
    const postRes = await postGuests(
      new Request(
        `http://localhost:3000/api/invitations/${ownedInv.id}/guests`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            namesText: "Keluarga Bpk. Hendra\nSiti Rahmawati",
            defaultPhone: "081299988877",
          }),
        }
      ),
      { params: Promise.resolve({ id: ownedInv.id }) }
    );
    expect(postRes.status).toBe(201);
    const postJson = (await postRes.json()) as {
      guests: Array<{ id: string; slugName: string; name: string }>;
      created: Array<{ id: string }>;
    };
    expect(postJson.guests).toHaveLength(2);
    expect(postJson.guests[0]?.slugName).toBe("keluarga-bpk-hendra");

    // Record visit & RSVP via core service
    await app.guestsRsvp.trackVisit({
      invitationId: ownedInv.id,
      guestSlug: "keluarga-bpk-hendra",
      deviceType: "mobile",
      userAgent: "TestMobile",
    });
    const rsvp = await app.guestsRsvp.submitPublicRsvp({
      invitationId: ownedInv.id,
      guestName: "Keluarga Bpk. Hendra",
      attendance: "hadir",
      pax: 3,
      message: "InsyaAllah hadir!",
      clientIp: "192.0.2.1",
    });

    const analyticsRes = await getAnalytics(
      new Request(
        `http://localhost:3000/api/invitations/${ownedInv.id}/analytics`
      ),
      { params: Promise.resolve({ id: ownedInv.id }) }
    );
    expect(analyticsRes.status).toBe(200);
    const analyticsJson = (await analyticsRes.json()) as {
      analytics: {
        totalVisits: number;
        uniqueGuestOpens: number;
        openRatePercentage: number;
      };
    };
    expect(analyticsJson.analytics.totalVisits).toBe(1);
    expect(analyticsJson.analytics.uniqueGuestOpens).toBe(1);
    expect(analyticsJson.analytics.openRatePercentage).toBe(50);

    const rsvpsRes = await getRsvps(
      new Request(
        `http://localhost:3000/api/invitations/${ownedInv.id}/rsvps`
      ),
      { params: Promise.resolve({ id: ownedInv.id }) }
    );
    expect(rsvpsRes.status).toBe(200);
    const rsvpsJson = (await rsvpsRes.json()) as {
      summary: { hadirCount: number; totalPax: number; hiddenCount: number };
    };
    expect(rsvpsJson.summary.hadirCount).toBe(1);
    expect(rsvpsJson.summary.totalPax).toBe(3);

    const hideRes = await patchRsvp(
      new Request(
        `http://localhost:3000/api/invitations/${ownedInv.id}/rsvps`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rsvpId: rsvp.id, isHidden: true }),
        }
      ),
      { params: Promise.resolve({ id: ownedInv.id }) }
    );
    expect(hideRes.status).toBe(200);
    const hideJson = (await hideRes.json()) as {
      rsvp: { isHidden: boolean };
    };
    expect(hideJson.rsvp.isHidden).toBe(true);

    // Delete second guest
    const delRes = await deleteGuest(
      new Request(
        `http://localhost:3000/api/invitations/${ownedInv.id}/guests?guestId=${encodeURIComponent(postJson.guests[1]!.id)}`,
        { method: "DELETE" }
      ),
      { params: Promise.resolve({ id: ownedInv.id }) }
    );
    expect(delRes.status).toBe(200);

    // 3. Another user gets 403
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "intruder@example.com",
          fullName: "Intruder",
        }),
      })
    );
    expect(
      (
        await getGuests(
          new Request(
            `http://localhost:3000/api/invitations/${ownedInv.id}/guests`
          ),
          { params: Promise.resolve({ id: ownedInv.id }) }
        )
      ).status
    ).toBe(403);
  });

  it("links InvitationEditor to GuestRsvpWorkspace and renders bulk import, WA template wa.me links, visit analytics, and RSVP moderation", async () => {
    const invitation = makeOwnedActiveInvitation("user-1");
    const templates: Product[] = [
      {
        id: invitation.productId,
        slug: "modern-minimal",
        type: "template",
        name: "Modern Minimal",
        description: "Minimal",
        price: 99000,
        thumbnailUrl: null,
        isPublic: true,
        isActive: true,
        metadata: { default_sections: { ...DEFAULT_SECTIONS } },
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ];

    const { unmount: unmountEditor } = render(
      <InvitationEditor
        initialInvitation={invitation}
        availableTemplates={templates}
        invitationsOrigin="http://localhost:3001"
      />
    );
    const workspaceLink = screen.getByRole("link", {
      name: /Tamu, WA & RSVP/i,
    });
    expect(workspaceLink).toHaveAttribute(
      "href",
      `/dashboard/invitations/${invitation.id}/guests`
    );
    unmountEditor();

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    const initialAnalytics: AnalyticsSummary = {
      totalVisits: 5,
      totalGuests: 2,
      uniqueGuestOpens: 1,
      openRatePercentage: 50,
      guests: [
        {
          id: "g-1",
          invitationId: invitation.id,
          name: "Keluarga Bpk. Hendra",
          slugName: "keluarga-bpk-hendra",
          phoneNumber: "081234567890",
          visitCount: 3,
          lastVisitedAt: "2026-06-15T14:30:00.000Z",
          createdAt: "2026-06-10T09:00:00.000Z",
          opened: true,
        },
        {
          id: "g-2",
          invitationId: invitation.id,
          name: "Siti Rahmawati",
          slugName: "siti-rahmawati",
          phoneNumber: null,
          visitCount: 0,
          lastVisitedAt: null,
          createdAt: "2026-06-10T09:05:00.000Z",
          opened: false,
        },
      ],
    };

    const initialRsvps: Rsvp[] = [
      {
        id: "r-1",
        invitationId: invitation.id,
        guestName: "Keluarga Bpk. Hendra",
        attendance: "hadir",
        pax: 2,
        message: "Kami sekeluarga pasti hadir!",
        isHidden: false,
        createdAt: "2026-06-15T14:35:00.000Z",
      },
      {
        id: "r-2",
        invitationId: invitation.id,
        guestName: "Akun Spam",
        attendance: "tidak_hadir",
        pax: 0,
        message: "Promosi tidak jelas",
        isHidden: false,
        createdAt: "2026-06-15T15:00:00.000Z",
      },
    ];

    const initialRsvpSummary: RsvpSummary = {
      hadirCount: 1,
      tidakHadirCount: 1,
      raguCount: 0,
      totalSubmissions: 2,
      totalPax: 2,
      visibleCount: 2,
      hiddenCount: 0,
      rsvps: initialRsvps,
    };

    let serverGuests = structuredClone(initialAnalytics.guests);
    let serverRsvps = structuredClone(initialRsvps);

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (
        url === `/api/invitations/${invitation.id}/guests` &&
        init?.method === "POST"
      ) {
        const body = JSON.parse(String(init.body)) as {
          namesText?: string;
          name?: string;
          phoneNumber?: string;
        };
        const nextName = body.name ?? body.namesText?.trim() ?? "Tamu Baru";
        const newGuest = {
          id: `g-${serverGuests.length + 1}`,
          invitationId: invitation.id,
          name: nextName,
          slugName: nextName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          phoneNumber: body.phoneNumber ?? null,
          visitCount: 0,
          lastVisitedAt: null,
          createdAt: "2026-06-16T08:00:00.000Z",
          opened: false,
        };
        serverGuests = [...serverGuests, newGuest];
        return new Response(
          JSON.stringify({
            created: [newGuest],
            skippedCount: 0,
            guests: serverGuests,
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        );
      }

      if (
        url.startsWith(`/api/invitations/${invitation.id}/guests?guestId=`) &&
        init?.method === "DELETE"
      ) {
        const guestId = new URL(url, "http://localhost:3000").searchParams.get(
          "guestId"
        );
        serverGuests = serverGuests.filter((g) => g.id !== guestId);
        return new Response(JSON.stringify({ deleted: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url === `/api/invitations/${invitation.id}/analytics`) {
        return new Response(
          JSON.stringify({
            analytics: {
              ...initialAnalytics,
              totalGuests: serverGuests.length,
              openRatePercentage: 33.3,
              guests: serverGuests,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      if (
        url === `/api/invitations/${invitation.id}/rsvps` &&
        init?.method === "PATCH"
      ) {
        const body = JSON.parse(String(init.body)) as {
          rsvpId: string;
          isHidden: boolean;
        };
        serverRsvps = serverRsvps.map((r) =>
          r.id === body.rsvpId ? { ...r, isHidden: body.isHidden } : r
        );
        const updated = serverRsvps.find((r) => r.id === body.rsvpId)!;
        return new Response(JSON.stringify({ rsvp: updated }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response("{}", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <GuestRsvpWorkspace
        invitation={invitation}
        initialAnalytics={initialAnalytics}
        initialRsvpSummary={initialRsvpSummary}
        invitationsRootDomain="adansorganizer.id"
      />
    );

    // Visit Analytics KPIs
    expect(screen.getByText(/Total Kunjungan/i)).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText(/Tamu Unik Membuka/i)).toBeInTheDocument();
    expect(screen.getByText(/1 \/ 2/)).toBeInTheDocument();
    expect(screen.getByText(/50%/)).toBeInTheDocument();

    // Guest table personalized links & opened/unopened status
    expect(
      screen.getByText(
        "https://budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra"
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/Sudah Dibuka \(3x\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Belum Dibuka/i)).toBeInTheDocument();

    // Copy link button
    const copyButtons = screen.getAllByRole("button", { name: /Salin Link/i });
    fireEvent.click(copyButtons[0]!);
    expect(writeText).toHaveBeenCalledWith(
      "https://budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra"
    );

    // Edit WhatsApp template and verify 1-click wa.me link updates dynamically
    const waTemplateInput = screen.getByLabelText(/Template Pesan WhatsApp/i);
    fireEvent.change(waTemplateInput, {
      target: { value: "Halo {nama_tamu}, buka {link_undangan}" },
    });

    const waLinks = screen.getAllByRole("link", {
      name: /Kirim via WhatsApp/i,
    });
    expect(waLinks[0]).toHaveAttribute(
      "href",
      `https://wa.me/6281234567890?text=${encodeURIComponent("Halo Keluarga Bpk. Hendra, buka https://budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra")}`
    );

    // Bulk import guest
    const bulkTextarea = screen.getByLabelText(/Import Massal/i);
    fireEvent.change(bulkTextarea, { target: { value: "Budi Santoso" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Import Daftar Tamu/i })
    );

    expect(await screen.findByText("Budi Santoso")).toBeInTheDocument();

    // Single guest add & delete
    fireEvent.change(screen.getByLabelText(/^Nama Tamu$/i), {
      target: { value: "Tamu Satuan" },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: "081300001111" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Tambah Tamu/i }));
    expect(await screen.findByText("Tamu Satuan")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Hapus Tamu Satuan/i })
    );
    await waitFor(() => {
      expect(screen.queryByText("Tamu Satuan")).not.toBeInTheDocument();
    });

    // Switch to RSVP & Moderation tab
    fireEvent.click(screen.getByRole("tab", { name: /RSVP & Moderasi/i }));
    expect(screen.getByText(/Total Pax/i)).toBeInTheDocument();
    expect(screen.getByText("Akun Spam")).toBeInTheDocument();

    const spamCard = screen.getByText("Akun Spam").closest("article");
    expect(spamCard).not.toBeNull();
    fireEvent.click(
      within(spamCard!).getByRole("button", { name: /Sembunyikan/i })
    );

    await waitFor(() => {
      expect(
        within(spamCard!).getByRole("button", { name: /Tampilkan/i })
      ).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });

  it("aligns resolveInvitationsRootDomain, resolveRootDomain, and buildInvitationPublicUrl across Wave 3 env vars", () => {
    const prevRoot = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
    const prevInvRoot = process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN;
    try {
      delete process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN;
      process.env.NEXT_PUBLIC_ROOT_DOMAIN = "nikahcustom.id";
      expect(resolveInvitationsRootDomain()).toBe("nikahcustom.id");
      expect(resolveRootDomain()).toBe("nikahcustom.id");
      expect(buildInvitationPublicUrl("Budi-Ani")).toBe(
        "https://budi-ani.nikahcustom.id"
      );

      process.env.NEXT_PUBLIC_ROOT_DOMAIN = "lvh.me:3001";
      expect(buildInvitationPublicUrl("budi-ani")).toBe(
        "http://budi-ani.lvh.me:3001"
      );
    } finally {
      if (prevRoot === undefined) {
        delete process.env.NEXT_PUBLIC_ROOT_DOMAIN;
      } else {
        process.env.NEXT_PUBLIC_ROOT_DOMAIN = prevRoot;
      }
      if (prevInvRoot === undefined) {
        delete process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN;
      } else {
        process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN = prevInvRoot;
      }
    }
  });
});
