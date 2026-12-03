import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
  createDraftPreviewToken,
} from "@adans/core";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
  type Product,
} from "@adans/shared";
import { resolveDraftPreview } from "@/lib/preview-resolver";
import { DraftPreviewScreen } from "@/components/draft-preview-screen";

function makeTemplateProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "tpl-minimal",
    slug: "modern-minimal",
    type: "template",
    name: "Modern Minimal",
    description: "Minimalist Editorial",
    price: 99000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: { default_sections: { ...DEFAULT_SECTIONS } },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeDraftInvitation(overrides: Partial<Invitation> = {}): Invitation {
  const contentData = structuredClone(DUMMY_INVITATION_DATA);
  contentData.groom.nickName = "Bagas";
  contentData.groom.fullName = "Bagas Adiwijaya";
  contentData.bride.nickName = "Laras";
  contentData.bride.fullName = "Larasati Ningrum";
  contentData.quote = {
    text: "Cinta sejati tumbuh dalam ketulusan.",
    source: "Catatan Harian",
  };

  return {
    id: "draft-inv-1",
    userId: "owner-1",
    productId: "tpl-minimal",
    templateSlug: "modern-minimal",
    subdomain: null,
    status: "draft",
    expiresAt: null,
    schemaVersion: 1,
    contentData,
    activeSections: {
      ...DEFAULT_SECTIONS,
      gifts: false,
    },
    features: { ...DEFAULT_FEATURES },
    createdAt: "2026-06-01T08:00:00.000Z",
    updatedAt: "2026-06-01T09:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 2: Invitation Engine Private Draft Preview", () => {
  it("rejects unauthenticated, tampered, expired, mismatched-id, and non-owner draft preview requests", async () => {
    const draft = makeDraftInvitation();
    const app = createAdansApp({
      persistence: new MemoryPersistence({
        products: [makeTemplateProduct()],
        invitations: [draft],
      }),
      payment: new FakeMidtransGateway(),
    });

    const missingAuth = await resolveDraftPreview(draft.id, { app });
    expect(missingAuth).toMatchObject({
      ok: false,
      status: 401,
      reason: "missing_auth",
    });

    const { unmount } = render(<DraftPreviewScreen resolution={missingAuth} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("Bagas Adiwijaya")).not.toBeInTheDocument();
    unmount();

    const secret = "draft-secret";
    const nowMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    const validToken = createDraftPreviewToken(
      {
        invitationId: draft.id,
        userId: "owner-1",
        ttlSeconds: 300,
        nowMs,
      },
      secret
    );

    const tampered = await resolveDraftPreview(draft.id, {
      token: `${validToken}x`,
      tokenSecret: secret,
      nowMs: nowMs + 1000,
      app,
    });
    expect(tampered).toMatchObject({
      ok: false,
      status: 401,
      reason: "invalid_token",
    });

    const wrongId = await resolveDraftPreview("other-draft-id", {
      token: validToken,
      tokenSecret: secret,
      nowMs: nowMs + 1000,
      app,
    });
    expect(wrongId).toMatchObject({
      ok: false,
      status: 401,
      reason: "invalid_token",
    });

    const expired = await resolveDraftPreview(draft.id, {
      token: validToken,
      tokenSecret: secret,
      nowMs: nowMs + 300_001,
      app,
    });
    expect(expired).toMatchObject({
      ok: false,
      status: 401,
      reason: "invalid_token",
    });

    const nonOwner = await resolveDraftPreview(draft.id, {
      sessionUserId: "intruder-2",
      app,
    });
    expect(nonOwner).toMatchObject({
      ok: false,
      status: 403,
      reason: "forbidden",
    });
  });

  it("renders live saved contentData, SectionConfig toggles, and ?to= greeting for authorized draft owner or valid HMAC token", async () => {
    const draft = makeDraftInvitation({
      features: { remove_watermark: false },
    });
    const privateTemplate = makeTemplateProduct({
      id: "tpl-private",
      slug: "modern-minimal",
      isPublic: false,
      metadata: { assigned_user_ids: ["owner-1"] },
    });
    const app = createAdansApp({
      persistence: new MemoryPersistence({
        products: [privateTemplate],
        invitations: [draft],
      }),
      payment: new FakeMidtransGateway(),
    });

    const secret = "draft-secret";
    const nowMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = createDraftPreviewToken(
      {
        invitationId: draft.id,
        userId: "owner-1",
        ttlSeconds: 300,
        nowMs,
      },
      secret
    );

    const resolved = await resolveDraftPreview(draft.id, {
      token,
      tokenSecret: secret,
      nowMs: nowMs + 10_000,
      guestParam: "Ibu Sari Dewi",
      app,
    });

    expect(resolved.ok).toBe(true);
    if (!resolved.ok) return;

    expect(resolved.invitation.subdomain).toBeNull();
    expect(resolved.props.isPreview).toBe(true);
    expect(resolved.props.guestName).toBe("Ibu Sari Dewi");

    render(<DraftPreviewScreen resolution={resolved} />);

    expect(screen.getByText(/Preview Draft Privat/i)).toBeInTheDocument();
    expect(
      await screen.findByText("Bagas Adiwijaya", {}, { timeout: 5000 })
    ).toBeInTheDocument();
    expect(screen.getByText("Larasati Ningrum")).toBeInTheDocument();
    expect(screen.getByText("Ibu Sari Dewi")).toBeInTheDocument();
    expect(screen.queryByText(/Amplop Digital/i)).not.toBeInTheDocument();
  });

  it("fetches draft snapshot from Core Platform when local memory persistence lacks the draft", async () => {
    const remoteDraft = makeDraftInvitation({
      id: "remote-draft-99",
    });
    const emptyLocalApp = createAdansApp({
      persistence: new MemoryPersistence({
        products: [makeTemplateProduct()],
        invitations: [],
      }),
      payment: new FakeMidtransGateway(),
    });

    const secret = "shared-preview-secret";
    const nowMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = createDraftPreviewToken(
      {
        invitationId: remoteDraft.id,
        userId: "owner-1",
        ttlSeconds: 300,
        nowMs,
      },
      secret
    );

    const fetchSnapshot = vi.fn(async (input: RequestInfo | URL) => {
      expect(String(input)).toContain(
        `http://localhost:3000/api/invitations/${remoteDraft.id}/preview-snapshot?token=${encodeURIComponent(token)}`
      );
      return new Response(JSON.stringify({ invitation: remoteDraft }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const resolved = await resolveDraftPreview(remoteDraft.id, {
      token,
      tokenSecret: secret,
      nowMs: nowMs + 1000,
      app: emptyLocalApp,
      platformOrigin: "http://localhost:3000",
      fetchSnapshot: fetchSnapshot as unknown as typeof fetch,
    });

    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
    expect(resolved.ok).toBe(true);
    if (resolved.ok) {
      expect(resolved.props.data.groom.fullName).toBe("Bagas Adiwijaya");
    }

    const ownerSessionResolved = await resolveDraftPreview("draft-inv-1", {
      sessionUserId: "owner-1",
      app: createAdansApp({
        persistence: new MemoryPersistence({
          products: [makeTemplateProduct()],
          invitations: [makeDraftInvitation()],
        }),
        payment: new FakeMidtransGateway(),
      }),
    });
    expect(ownerSessionResolved.ok).toBe(true);

    const missingDraft = await resolveDraftPreview("non-existent-id", {
      sessionUserId: "owner-1",
      app: emptyLocalApp,
    });
    expect(missingDraft).toMatchObject({
      ok: false,
      status: 404,
      reason: "not_found",
    });
  });
});
