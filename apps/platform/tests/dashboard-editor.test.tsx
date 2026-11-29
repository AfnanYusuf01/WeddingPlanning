import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CURATED_MUSIC_TRACKS,
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  MAX_GALLERY_PHOTOS,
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
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import {
  GET as listInvitationsGet,
  POST as createDraftPost,
} from "@/app/api/invitations/route";
import {
  GET as getInvitationGet,
  PATCH as patchInvitation,
} from "@/app/api/invitations/[id]/route";
import { POST as createPreviewTokenPost } from "@/app/api/invitations/[id]/preview-token/route";
import { GET as getPreviewSnapshot } from "@/app/api/invitations/[id]/preview-snapshot/route";
import { POST as uploadGalleryPost } from "@/app/api/uploads/gallery/route";
import { LoginForm } from "@/components/auth/login-form";
import { InvitationListView } from "@/components/dashboard/invitation-list-view";
import { InvitationEditor } from "@/components/dashboard/invitation-editor";
import { compressImageFile } from "@/lib/image-compression";

function resetGlobalAdansApp(persistence = new MemoryPersistence()) {
  const g = globalThis as unknown as { __adansDefaultApp?: unknown };
  g.__adansDefaultApp = createAdansApp({
    persistence,
    payment: new FakeMidtransGateway(),
  });
}

describe("Core Platform Auth & Draft Invitation API Seams", () => {
  beforeEach(() => {
    cookieJar.clear();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    resetGlobalAdansApp();
  });

  it("rejects unauthenticated requests and authenticates via local Demo Auth cookie flow", async () => {
    const unauthRes = await listInvitationsGet();
    expect(unauthRes.status).toBe(401);

    const loginReq = new Request("http://localhost:3000/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "raka.nadia@example.com",
        fullName: "Raka & Nadia",
        role: "user",
      }),
    });

    const loginRes = await demoLoginPost(loginReq);
    expect(loginRes.status).toBe(200);
    const loginJson = (await loginRes.json()) as {
      session: { userId: string; email: string; role: string; provider: string };
      redirectTo: string;
    };
    expect(loginJson.session.email).toBe("raka.nadia@example.com");
    expect(loginJson.session.role).toBe("user");
    expect(loginJson.session.provider).toBe("demo");
    expect(cookieJar.size).toBe(1);

    const listRes = await listInvitationsGet();
    expect(listRes.status).toBe(200);

    await logoutPost();
    expect(cookieJar.size).toBe(0);
    expect((await listInvitationsGet()).status).toBe(401);
  });

  it("creates multiple drafts, edits content/sections, enforces 12-photo limit, and gates preview snapshot by HMAC token", async () => {
    const persistence = new MemoryPersistence({
      products: [
        {
          id: "tpl-minimal",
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
        {
          id: "tpl-classic",
          slug: "classic-paper",
          type: "template",
          name: "Classic Paper",
          description: "Classic",
          price: 129000,
          thumbnailUrl: null,
          isPublic: true,
          isActive: true,
          metadata: { default_sections: { ...DEFAULT_SECTIONS } },
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    });
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "pasangan@example.com",
          fullName: "Pasangan Satu",
        }),
      })
    );

    const createRes1 = await createDraftPost(
      new Request("http://localhost:3000/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: "modern-minimal" }),
      })
    );
    expect(createRes1.status).toBe(201);
    const { invitation: draft1 } = (await createRes1.json()) as {
      invitation: Invitation;
    };
    expect(draft1.status).toBe("draft");
    expect(draft1.subdomain).toBeNull();

    const createRes2 = await createDraftPost(
      new Request("http://localhost:3000/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: "classic-paper" }),
      })
    );
    expect(createRes2.status).toBe(201);

    const listJson = (await (await listInvitationsGet()).json()) as {
      invitations: Invitation[];
    };
    expect(listJson.invitations).toHaveLength(2);

    const updatedData = structuredClone(draft1.contentData);
    updatedData.groom.nickName = "Ilham";
    const patchRes = await patchInvitation(
      new Request(`http://localhost:3000/api/invitations/${draft1.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateSlug: "classic-paper",
          contentData: updatedData,
          activeSections: { ...DEFAULT_SECTIONS, rsvp: false },
        }),
      }),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(patchRes.status).toBe(200);
    const { invitation: patched } = (await patchRes.json()) as {
      invitation: Invitation;
    };
    expect(patched.templateSlug).toBe("classic-paper");
    expect(patched.contentData.groom.nickName).toBe("Ilham");
    expect(patched.activeSections.rsvp).toBe(false);

    const tooManyPhotos = Array.from(
      { length: MAX_GALLERY_PHOTOS + 1 },
      (_, i) => `data:image/webp;base64,img${i}`
    );
    const invalidGalleryRes = await patchInvitation(
      new Request(`http://localhost:3000/api/invitations/${draft1.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentData: { ...patched.contentData, gallery: tooManyPhotos },
          activeSections: patched.activeSections,
        }),
      }),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(invalidGalleryRes.status).toBe(400);

    const tokenRes = await createPreviewTokenPost(
      new Request(
        `http://localhost:3000/api/invitations/${draft1.id}/preview-token`,
        { method: "POST" }
      ),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(tokenRes.status).toBe(200);
    const { token, previewUrl } = (await tokenRes.json()) as {
      token: string;
      previewUrl: string;
    };
    expect(previewUrl).toContain(`/preview/draft/${draft1.id}?token=`);

    const unauthSnapshot = await getPreviewSnapshot(
      new Request(
        `http://localhost:3000/api/invitations/${draft1.id}/preview-snapshot`
      ),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(unauthSnapshot.status).toBe(401);

    const validSnapshot = await getPreviewSnapshot(
      new Request(
        `http://localhost:3000/api/invitations/${draft1.id}/preview-snapshot?token=${encodeURIComponent(token)}`
      ),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(validSnapshot.status).toBe(200);
    const snapshotJson = (await validSnapshot.json()) as {
      invitation: Invitation;
    };
    expect(snapshotJson.invitation.contentData.groom.nickName).toBe("Ilham");

    // Different user cannot access draft1
    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "other-couple@example.com",
          fullName: "Orang Lain",
        }),
      })
    );
    const forbiddenGet = await getInvitationGet(
      new Request(`http://localhost:3000/api/invitations/${draft1.id}`),
      { params: Promise.resolve({ id: draft1.id }) }
    );
    expect(forbiddenGet.status).toBe(403);
  });

  it("renders Demo Auth login UI and routes into template draft creation", async () => {
    pushMock.mockReset();
    refreshMock.mockReset();

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          session: {
            userId: "u-1",
            email: "raka.nadia@example.com",
            fullName: "Raka & Nadia",
            role: "user",
            provider: "demo",
          },
          redirectTo: "/dashboard?template=modern-minimal",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(
      <LoginForm
        isSupabaseConfigured={false}
        templateSlug="modern-minimal"
      />
    );

    expect(screen.getByText(/Mode Demo Lokal Aktif/i)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: /Masuk Demo sebagai Raka & Nadia/i })
    );

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        "/api/auth/demo",
        expect.objectContaining({ method: "POST" })
      );
      expect(pushMock).toHaveBeenCalledWith(
        "/dashboard?template=modern-minimal"
      );
    });

    fetchSpy.mockRestore();
  });

  it("renders multi-invitation list and structured 6-tab editor with template lock, 12-photo limit, music picker, section toggles, and private preview", async () => {
    pushMock.mockReset();
    const templates: Product[] = [
      {
        id: "tpl-minimal",
        slug: "modern-minimal",
        type: "template",
        name: "Modern Minimal",
        description: "Minimal",
        price: 99000,
        thumbnailUrl: null,
        isPublic: true,
        isActive: true,
        metadata: {
          tagline: "Minimalist Editorial",
          default_sections: { ...DEFAULT_SECTIONS },
        },
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "tpl-classic",
        slug: "classic-paper",
        type: "template",
        name: "Classic Paper",
        description: "Classic",
        price: 129000,
        thumbnailUrl: null,
        isPublic: true,
        isActive: true,
        metadata: {
          tagline: "Vintage Paper",
          default_sections: { ...DEFAULT_SECTIONS },
        },
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ];

    const draftInv: Invitation = {
      id: "inv-draft-1",
      userId: "user-1",
      productId: "tpl-minimal",
      templateSlug: "modern-minimal",
      subdomain: null,
      status: "draft",
      expiresAt: null,
      schemaVersion: 1,
      contentData: structuredClone(DUMMY_INVITATION_DATA),
      activeSections: { ...DEFAULT_SECTIONS },
      features: { ...DEFAULT_FEATURES },
      createdAt: "2026-06-01T08:00:00.000Z",
      updatedAt: "2026-06-01T09:00:00.000Z",
    };

    const activeInv: Invitation = {
      ...structuredClone(draftInv),
      id: "inv-active-2",
      subdomain: "adi-putri",
      status: "active",
      expiresAt: "2027-06-01T00:00:00.000Z",
    };

    const { unmount } = render(
      <InvitationListView
        initialInvitations={[draftInv, activeInv]}
        templates={templates}
      />
    );

    expect(screen.getByText(/Draft · Belum Publik/i)).toBeInTheDocument();
    expect(screen.getByText(/adi-putri/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /Edit Undangan/i })
    ).toHaveLength(2);
    unmount();

    let serverInvitation = structuredClone(draftInv);
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url === `/api/invitations/${draftInv.id}` && init?.method === "PATCH") {
        const body = JSON.parse(String(init.body)) as {
          templateSlug?: string;
          contentData?: Invitation["contentData"];
          activeSections?: Invitation["activeSections"];
        };
        serverInvitation = {
          ...serverInvitation,
          templateSlug: body.templateSlug ?? serverInvitation.templateSlug,
          contentData: body.contentData ?? serverInvitation.contentData,
          activeSections: body.activeSections ?? serverInvitation.activeSections,
        };
        return new Response(JSON.stringify({ invitation: serverInvitation }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url === `/api/invitations/${draftInv.id}/preview-token`) {
        return new Response(
          JSON.stringify({
            token: "signed-token-123",
            previewUrl: `http://localhost:3001/preview/draft/${draftInv.id}?token=signed-token-123`,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response("{}", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const { unmount: unmountEditor } = render(
      <InvitationEditor
        initialInvitation={draftInv}
        availableTemplates={templates}
        invitationsOrigin="http://localhost:3001"
      />
    );

    // Checkout CTA points to /checkout?invitationId=...
    const checkoutLink = screen.getByRole("link", {
      name: /Checkout & Pilih Subdomain/i,
    });
    expect(checkoutLink).toHaveAttribute(
      "href",
      `/checkout?invitationId=${draftInv.id}`
    );

    // Edit Groom Nickname on Mempelai tab
    const groomNickInput = screen.getByLabelText(/Nama Panggilan Mempelai Pria/i);
    fireEvent.change(groomNickInput, { target: { value: "Bagas" } });

    // Switch to Kutipan & Template tab and pick Classic Paper
    fireEvent.click(screen.getByRole("tab", { name: /Kutipan & Template/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Pilih Classic Paper/i })
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/invitations/${draftInv.id}`,
        expect.objectContaining({ method: "PATCH" })
      );
    });

    // Switch to Galeri Foto tab and verify x/12 counter
    fireEvent.click(screen.getByRole("tab", { name: /Galeri Foto/i }));
    expect(screen.getByText(/4\/12 Foto/i)).toBeInTheDocument();

    // Switch to Acara & Maps tab and add a new event
    fireEvent.click(screen.getByRole("tab", { name: /Acara & Maps/i }));
    fireEvent.click(screen.getByRole("button", { name: /Tambah Acara/i }));
    expect(screen.getByText(/Acara 3/i)).toBeInTheDocument();

    // Switch to Amplop & Musik tab, verify curated tracks & choose Tanpa Musik Latar
    fireEvent.click(screen.getByRole("tab", { name: /Amplop & Musik/i }));
    for (const track of CURATED_MUSIC_TRACKS) {
      expect(screen.getByText(track.title)).toBeInTheDocument();
    }
    fireEvent.click(
      screen.getByRole("button", { name: /Tanpa Musik Latar/i })
    );
    expect(
      screen.getByRole("button", { name: /Tanpa Musik Latar/i })
    ).toHaveAttribute("aria-pressed", "true");

    // Switch to Pengaturan Section tab and toggle RSVP off
    fireEvent.click(screen.getByRole("tab", { name: /Pengaturan Section/i }));
    const rsvpSwitch = screen.getByRole("switch", {
      name: /Buku Tamu & RSVP/i,
    });
    expect(rsvpSwitch).toHaveAttribute("aria-checked", "true");
    fireEvent.click(rsvpSwitch);
    expect(rsvpSwitch).toHaveAttribute("aria-checked", "false");

    // Click Preview Draft Privat -> opens signed preview dialog
    fireEvent.click(
      screen.getByRole("button", { name: /Preview Draft Privat/i })
    );

    await waitFor(() => {
      expect(
        screen.getByRole("dialog", { name: /Preview Draft Privat/i })
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: /Buka di Tab Baru/i })
    ).toHaveAttribute(
      "href",
      `http://localhost:3001/preview/draft/${draftInv.id}?token=signed-token-123`
    );
    expect(screen.getByText(/Template: Classic Paper/i)).toBeInTheDocument();

    unmountEditor();

    // Verify template switching is locked for active Invitations
    render(
      <InvitationEditor
        initialInvitation={{
          ...activeInv,
          contentData: {
            ...activeInv.contentData,
            gallery: Array.from(
              { length: MAX_GALLERY_PHOTOS },
              (_, idx) => `https://cdn.example.com/${idx}.webp`
            ),
          },
        }}
        availableTemplates={templates}
        invitationsOrigin="http://localhost:3001"
      />
    );

    fireEvent.click(screen.getByRole("tab", { name: /Kutipan & Template/i }));
    expect(
      screen.getByText(/Template Terkunci karena status undangan sudah/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Pilih Classic Paper/i })
    ).toBeDisabled();

    // Verify gallery input is disabled when 12/12 photos reached
    fireEvent.click(screen.getByRole("tab", { name: /Galeri Foto/i }));
    expect(screen.getByText(/12\/12 Foto/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Batas 12 Foto Tercapai/i)).toBeDisabled();

    vi.unstubAllGlobals();
  });

  it("enforces gallery upload authorization, supported mime types, and the 12-photo limit in /api/uploads/gallery", async () => {
    await expect(
      compressImageFile(new File(["gif"], "anim.gif", { type: "image/gif" }))
    ).rejects.toThrow(/Format gambar harus JPG, PNG, atau WebP/i);

    const persistence = new MemoryPersistence();
    resetGlobalAdansApp(persistence);

    await demoLoginPost(
      new Request("http://localhost:3000/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "galeri@example.com",
          fullName: "Galeri Tester",
        }),
      })
    );

    const createRes = await createDraftPost(
      new Request("http://localhost:3000/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: "modern-minimal" }),
      })
    );
    const { invitation } = (await createRes.json()) as {
      invitation: Invitation;
    };

    const formData = new FormData();
    formData.append(
      "file",
      new File(["fake-webp-bytes"], "photo.webp", { type: "image/webp" })
    );
    formData.append("invitationId", invitation.id);
    formData.append("purpose", "gallery");

    const uploadRes = await uploadGalleryPost(
      Object.assign(
        new Request("http://localhost:3000/api/uploads/gallery", {
          method: "POST",
        }),
        { formData: async () => formData }
      )
    );
    expect(uploadRes.status).toBe(200);
    const uploadJson = (await uploadRes.json()) as {
      url: string;
      storage: string;
    };
    expect(uploadJson.storage).toBe("local-data-url");
    expect(uploadJson.url).toMatch(/^data:image\/webp;base64,/);

    // Fill gallery to 12 and verify 13th upload is blocked
    await patchInvitation(
      new Request(`http://localhost:3000/api/invitations/${invitation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentData: {
            ...invitation.contentData,
            gallery: Array.from(
              { length: MAX_GALLERY_PHOTOS },
              (_, idx) => `https://cdn.example.com/photo-${idx}.webp`
            ),
          },
          activeSections: invitation.activeSections,
        }),
      }),
      { params: Promise.resolve({ id: invitation.id }) }
    );

    const blockedForm = new FormData();
    blockedForm.append(
      "file",
      new File(["fake-webp-bytes"], "photo-13.webp", { type: "image/webp" })
    );
    blockedForm.append("invitationId", invitation.id);
    blockedForm.append("purpose", "gallery");

    const blockedRes = await uploadGalleryPost(
      Object.assign(
        new Request("http://localhost:3000/api/uploads/gallery", {
          method: "POST",
        }),
        { formData: async () => blockedForm }
      )
    );
    expect(blockedRes.status).toBe(400);
  });
});
