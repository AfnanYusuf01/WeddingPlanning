import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
} from "@adans/core";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Guest,
  type Invitation,
  type Rsvp,
} from "@adans/shared";
import { POST as trackVisitPost } from "@/app/api/track-visit/route";
import { GET as rsvpGet, POST as rsvpPost } from "@/app/api/rsvp/route";
import { LiveInvitationScreen } from "@/components/live-invitation-screen";
import {
  extractSubdomainFromHost,
  middleware,
} from "@/middleware";
import ClassicPaperTemplate from "@/templates/classic-paper";
import FloralGardenTemplate from "@/templates/floral-garden";
import ModernMinimalTemplate from "@/templates/modern-minimal";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

function makeLiveInvitation(overrides: Partial<Invitation> = {}): Invitation {
  const contentData = structuredClone(DUMMY_INVITATION_DATA);
  contentData.groom.nickName = "Budi";
  contentData.groom.fullName = "Budi Santoso";
  contentData.bride.nickName = "Ani";
  contentData.bride.fullName = "Ani Wijaya";

  return {
    id: "inv-live-1",
    userId: "user-1",
    productId: "00000000-0000-4000-8000-000000000001",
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

describe("Seam 2: Wildcard Subdomain Resolution, Live Hosting, Visit Tracking & Public RSVP", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetGlobalAdansApp();
  });

  it("extracts valid Subdomains case-insensitively and ignores bare/platform hosts and bypassed asset/preview routes", () => {
    expect(
      extractSubdomainFromHost("budi-ani.localhost:3001", "adansorganizer.id")
    ).toBe("budi-ani");
    expect(
      extractSubdomainFromHost("budi-ani.lvh.me:3001", "adansorganizer.id")
    ).toBe("budi-ani");
    expect(
      extractSubdomainFromHost("BUDI-ANI.adansorganizer.id", "adansorganizer.id")
    ).toBe("budi-ani");

    expect(
      extractSubdomainFromHost("localhost:3001", "adansorganizer.id")
    ).toBeNull();
    expect(
      extractSubdomainFromHost("127.0.0.1:3001", "adansorganizer.id")
    ).toBeNull();
    expect(
      extractSubdomainFromHost("adansorganizer.id", "adansorganizer.id")
    ).toBeNull();
    expect(
      extractSubdomainFromHost("www.adansorganizer.id", "adansorganizer.id")
    ).toBeNull();
    expect(
      extractSubdomainFromHost("app.adansorganizer.id", "adansorganizer.id")
    ).toBeNull();
    expect(
      extractSubdomainFromHost(
        "adans-invitations.vercel.app",
        "adansorganizer.id"
      )
    ).toBeNull();

    // Respects NEXT_PUBLIC_ROOT_DOMAIN env var used by Core Platform checkout/utils
    const prevRoot = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
    const prevInvRoot = process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN;
    try {
      delete process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN;
      process.env.NEXT_PUBLIC_ROOT_DOMAIN = "nikahcustom.id";
      expect(extractSubdomainFromHost("budi-ani.nikahcustom.id")).toBe(
        "budi-ani"
      );
      expect(extractSubdomainFromHost("nikahcustom.id")).toBeNull();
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

    // Middleware internal rewrite preserving ?to= query parameter
    const liveReq = new NextRequest(
      "http://budi-ani.localhost:3001/?to=keluarga-bpk-hendra",
      {
        headers: { host: "budi-ani.localhost:3001" },
      }
    );
    const liveRes = middleware(liveReq);
    expect(liveRes.headers.get("x-middleware-rewrite")).toBe(
      "http://budi-ani.localhost:3001/budi-ani?to=keluarga-bpk-hendra"
    );

    // Bypassed paths never rewrite even on a subdomain host
    for (const bypassPath of [
      "/preview/modern-minimal",
      "/dev/preview/modern-minimal",
      "/api/rsvp",
      "/_next/static/chunk.js",
      "/images/cover-minimal.svg",
      "/audio/canon-senja.wav",
    ]) {
      const req = new NextRequest(`http://budi-ani.localhost:3001${bypassPath}`, {
        headers: { host: "budi-ani.localhost:3001" },
      });
      const res = middleware(req);
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    }
  });

  it("renders dedicated 404, expired notice, and active live Invitation with personalized Guest, visible RSVPs, and single visit tracking beacon", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const { unmount: unmount404 } = render(
      <LiveInvitationScreen resolution={{ kind: "not_found" }} />
    );
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText(/Undangan Tidak Ditemukan/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    unmount404();

    const expiredInv = makeLiveInvitation({ status: "expired" });
    const { unmount: unmountExpired } = render(
      <LiveInvitationScreen
        resolution={{ kind: "expired", invitation: expiredInv }}
      />
    );
    expect(
      screen.getByText(/Masa Aktif Undangan Telah Berakhir/i)
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    unmountExpired();

    const activeInv = makeLiveInvitation();
    const guest: Guest = {
      id: "guest-1",
      invitationId: activeInv.id,
      name: "Keluarga Bpk. Hendra",
      slugName: "keluarga-bpk-hendra",
      phoneNumber: null,
      visitCount: 0,
      lastVisitedAt: null,
      createdAt: "2026-06-01T00:00:00.000Z",
    };
    const visibleRsvp: Rsvp = {
      id: "rsvp-vis-1",
      invitationId: activeInv.id,
      guestName: "Rekan Kuliah",
      attendance: "hadir",
      pax: 2,
      message: "Selamat menempuh hidup baru!",
      isHidden: false,
      createdAt: "2026-06-05T08:00:00.000Z",
    };
    const hiddenRsvp: Rsvp = {
      id: "rsvp-hid-1",
      invitationId: activeInv.id,
      guestName: "Spam Bot",
      attendance: "hadir",
      pax: 1,
      message: "Link spam tersembunyi",
      isHidden: true,
      createdAt: "2026-06-05T09:00:00.000Z",
    };

    render(
      <LiveInvitationScreen
        resolution={{
          kind: "active",
          invitation: activeInv,
          visibleRsvps: [visibleRsvp, hiddenRsvp],
          personalizedGuest: guest,
        }}
        guestParam="keluarga-bpk-hendra"
      />
    );

    expect(await screen.findByText("Budi Santoso")).toBeInTheDocument();
    expect(screen.getByText("Keluarga Bpk. Hendra")).toBeInTheDocument();
    expect(screen.getByText("Rekan Kuliah")).toBeInTheDocument();
    expect(screen.queryByText("Spam Bot")).not.toBeInTheDocument();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/track-visit",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining('"guestSlug":"keluarga-bpk-hendra"'),
      })
    );

    // Unregistered ?to= slug falls back to formatted guest param
    const { unmount: unmountFormatted } = render(
      <LiveInvitationScreen
        resolution={{
          kind: "active",
          invitation: activeInv,
          visibleRsvps: [],
        }}
        guestParam="rekan-kantor-budi"
      />
    );
    expect(await screen.findByText("Rekan Kantor Budi")).toBeInTheDocument();
    unmountFormatted();
  });

  it("handles POST /api/track-visit and GET/POST /api/rsvp with atomic guest counter updates and rate limiting", async () => {
    const activeInv = makeLiveInvitation();
    const persistence = new MemoryPersistence({
      invitations: [activeInv],
      guests: [
        {
          id: "guest-1",
          invitationId: activeInv.id,
          name: "Keluarga Bpk. Hendra",
          slugName: "keluarga-bpk-hendra",
          phoneNumber: null,
          visitCount: 0,
          lastVisitedAt: null,
          createdAt: "2026-06-01T00:00:00.000Z",
        },
      ],
    });
    resetGlobalAdansApp(persistence);

    const trackRes = await trackVisitPost(
      new Request("http://localhost:3001/api/track-visit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
        },
        body: JSON.stringify({
          invitationId: activeInv.id,
          guestSlug: "keluarga-bpk-hendra",
        }),
      })
    );
    expect(trackRes.status).toBe(200);
    const updatedGuest = await persistence.findGuestBySlug(
      activeInv.id,
      "keluarga-bpk-hendra"
    );
    expect(updatedGuest?.visitCount).toBe(1);
    expect(updatedGuest?.lastVisitedAt).not.toBeNull();

    // Open RSVP by non-guest visitor
    const createRsvpRes = await rsvpPost(
      new Request("http://localhost:3001/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.22",
        },
        body: JSON.stringify({
          invitationId: activeInv.id,
          guestName: "Teman Lama",
          attendance: "hadir",
          pax: 2,
          message: "Semoga lancar sampai hari H!",
        }),
      })
    );
    expect(createRsvpRes.status).toBe(201);

    const listRes = await rsvpGet(
      new Request(
        `http://localhost:3001/api/rsvp?invitationId=${encodeURIComponent(activeInv.id)}`
      )
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as { rsvps: Rsvp[] };
    expect(listJson.rsvps).toHaveLength(1);
    expect(listJson.rsvps[0]?.guestName).toBe("Teman Lama");

    // 4 more submissions succeed, 6th hits 429 rate limit
    for (let i = 0; i < 4; i += 1) {
      const okRes = await rsvpPost(
        new Request("http://localhost:3001/api/rsvp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.22",
          },
          body: JSON.stringify({
            invitationId: activeInv.id,
            guestName: `Tamu ${i + 2}`,
            attendance: "ragu",
            pax: 1,
          }),
        })
      );
      expect(okRes.status).toBe(201);
    }

    const limitedRes = await rsvpPost(
      new Request("http://localhost:3001/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.22",
        },
        body: JSON.stringify({
          invitationId: activeInv.id,
          guestName: "Tamu Ke-6",
          attendance: "hadir",
          pax: 1,
        }),
      })
    );
    expect(limitedRes.status).toBe(429);
  });

  it.each([
    { slug: "modern-minimal", Component: ModernMinimalTemplate },
    { slug: "classic-paper", Component: ClassicPaperTemplate },
    { slug: "floral-garden", Component: FloralGardenTemplate },
  ])(
    "submits live RSVP to /api/rsvp when !isPreview on $slug while keeping preview mode local",
    async ({ Component }) => {
      const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        const parsed = JSON.parse(String(init?.body ?? "{}")) as {
          invitationId: string;
          guestName: string;
          attendance: Rsvp["attendance"];
          pax: number;
          message?: string;
        };
        const created: Rsvp = {
          id: "rsvp-persisted-1",
          invitationId: parsed.invitationId,
          guestName: parsed.guestName,
          attendance: parsed.attendance,
          pax: parsed.pax,
          message: parsed.message ?? null,
          isHidden: false,
          createdAt: "2026-06-10T10:00:00.000Z",
        };
        return new Response(JSON.stringify({ rsvp: created }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      });
      vi.stubGlobal("fetch", fetchMock);

      const { unmount } = render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          guestName="Tamu Terhormat"
          features={DEFAULT_FEATURES}
          invitationId="inv-live-99"
          initialRsvps={[]}
          isPreview={false}
        />
      );

      expect(screen.getByLabelText(/Nama Tamu/i)).toHaveValue("Tamu Terhormat");
      fireEvent.change(screen.getByLabelText(/Nama Tamu/i), {
        target: { value: "Dewi Anggraini" },
      });
      fireEvent.change(screen.getByLabelText(/Ucapan & Doa/i), {
        target: { value: "Barakallah untuk kalian berdua!" },
      });
      fireEvent.click(
        screen.getByRole("button", { name: /Kirim Konfirmasi/i })
      );

      await waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/rsvp",
          expect.objectContaining({
            method: "POST",
            body: expect.stringContaining('"invitationId":"inv-live-99"'),
          })
        );
      });
      expect(await screen.findByText("Dewi Anggraini")).toBeInTheDocument();
      expect(
        screen.getByText(/Terima kasih, konfirmasi kehadiran Anda telah tersimpan/i)
      ).toBeInTheDocument();
      unmount();

      // Preview mode remains local without POST /api/rsvp
      fetchMock.mockClear();
      render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          invitationId="inv-live-99"
          isPreview
        />
      );

      fireEvent.change(screen.getByLabelText(/Nama Tamu/i), {
        target: { value: "Tamu Preview" },
      });
      fireEvent.click(
        screen.getByRole("button", { name: /Kirim Konfirmasi/i })
      );

      expect(
        await screen.findByText(/Konfirmasi tercatat dalam mode preview/i)
      ).toBeInTheDocument();
      expect(fetchMock).not.toHaveBeenCalled();
    }
  );
});
