import { describe, expect, it } from "vitest";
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
  InvitationDomainError,
  MemoryPersistence,
  createAdansApp,
  createDraftPreviewToken,
  verifyDraftPreviewToken,
} from "../src/index";

function makeTemplate(overrides: Partial<Product>): Product {
  return {
    id: "tpl-custom",
    slug: "custom-template",
    type: "template",
    name: "Custom Template",
    description: "Template undangan",
    price: 99000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      default_sections: { ...DEFAULT_SECTIONS },
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Core Invitation Draft Lifecycle & Template Visibility", () => {
  it("upserts user profiles while preserving existing admin roles and filters templates by public/private user assignment", async () => {
    const persistence = new MemoryPersistence({
      products: [
        makeTemplate({
          id: "tpl-public",
          slug: "modern-minimal",
          name: "Modern Minimal",
          isPublic: true,
          isActive: true,
        }),
        makeTemplate({
          id: "tpl-private-assigned",
          slug: "royal-javanese",
          name: "Royal Javanese",
          isPublic: false,
          isActive: true,
          metadata: {
            assigned_user_ids: ["user-1"],
            default_sections: { ...DEFAULT_SECTIONS },
          },
        }),
        makeTemplate({
          id: "tpl-private-other",
          slug: "vip-bali",
          name: "VIP Bali",
          isPublic: false,
          isActive: true,
          metadata: {
            assigned_user_ids: ["user-2"],
          },
        }),
        makeTemplate({
          id: "tpl-inactive",
          slug: "retired-design",
          name: "Retired Design",
          isPublic: true,
          isActive: false,
        }),
      ],
      profiles: [
        {
          id: "admin-1",
          email: "admin@adans.id",
          fullName: "Admin Adans",
          role: "admin",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const createdProfile = await persistence.upsertProfile({
      id: "user-1",
      email: "raka@example.com",
      fullName: "Raka Pratama",
    });
    expect(createdProfile.role).toBe("user");
    expect((await persistence.getProfileById("user-1"))?.email).toBe(
      "raka@example.com"
    );

    const updatedAdmin = await persistence.upsertProfile({
      id: "admin-1",
      email: "admin@adans.id",
      fullName: "Admin Utama",
    });
    expect(updatedAdmin.role).toBe("admin");
    expect(updatedAdmin.fullName).toBe("Admin Utama");

    const user1Templates = await app.invitations.listAvailableTemplates("user-1");
    expect(user1Templates.map((item) => item.slug)).toEqual([
      "modern-minimal",
      "royal-javanese",
    ]);

    const user2Templates = await app.invitations.listAvailableTemplates("user-2");
    expect(user2Templates.map((item) => item.slug)).toEqual([
      "modern-minimal",
      "vip-bali",
    ]);

    const guestUserTemplates =
      await app.invitations.listAvailableTemplates("user-3");
    expect(guestUserTemplates.map((item) => item.slug)).toEqual([
      "modern-minimal",
    ]);
  });

  it("creates multiple independent draft Invitations per user without claiming a Subdomain", async () => {
    const persistence = new MemoryPersistence({
      products: [
        makeTemplate({
          id: "tpl-minimal",
          slug: "modern-minimal",
          name: "Modern Minimal",
        }),
        makeTemplate({
          id: "tpl-classic",
          slug: "classic-paper",
          name: "Classic Paper",
        }),
        makeTemplate({
          id: "tpl-private",
          slug: "vip-royal",
          name: "VIP Royal",
          isPublic: false,
          metadata: { assigned_user_ids: ["user-1"] },
        }),
      ],
    });

    let tick = 0;
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: {
        now: () => new Date(`2026-06-01T10:00:0${tick++}.000Z`),
      },
    });

    const firstDraft = await app.invitations.createDraft(
      "user-1",
      "modern-minimal"
    );
    const secondDraft = await app.invitations.createDraft(
      "user-1",
      "vip-royal"
    );

    expect(firstDraft.id).not.toBe(secondDraft.id);
    expect(firstDraft.status).toBe("draft");
    expect(firstDraft.subdomain).toBeNull();
    expect(firstDraft.expiresAt).toBeNull();
    expect(firstDraft.features).toEqual(DEFAULT_FEATURES);
    expect(firstDraft.activeSections).toEqual(DEFAULT_SECTIONS);
    expect(secondDraft.templateSlug).toBe("vip-royal");
    expect(secondDraft.productId).toBe("tpl-private");

    const user1Drafts = await app.invitations.listByUser("user-1");
    expect(user1Drafts.map((item) => item.id)).toEqual([
      secondDraft.id,
      firstDraft.id,
    ]);

    await expect(
      app.invitations.createDraft("user-2", "vip-royal")
    ).rejects.toMatchObject({
      name: "InvitationDomainError",
      code: "TEMPLATE_UNAVAILABLE",
    });
  });

  it("switches Template freely while draft preserving contentData, and locks switching once active or expired", async () => {
    const activeInvitation: Invitation = {
      id: "inv-active-1",
      userId: "user-1",
      productId: "tpl-minimal",
      templateSlug: "modern-minimal",
      subdomain: "raka-nadia",
      status: "active",
      expiresAt: "2027-06-01T00:00:00.000Z",
      schemaVersion: 1,
      contentData: structuredClone(DUMMY_INVITATION_DATA),
      activeSections: { ...DEFAULT_SECTIONS },
      features: { ...DEFAULT_FEATURES },
      createdAt: "2026-05-01T00:00:00.000Z",
      updatedAt: "2026-05-01T00:00:00.000Z",
    };

    const persistence = new MemoryPersistence({
      products: [
        makeTemplate({
          id: "tpl-minimal",
          slug: "modern-minimal",
          name: "Modern Minimal",
        }),
        makeTemplate({
          id: "tpl-classic",
          slug: "classic-paper",
          name: "Classic Paper",
        }),
        makeTemplate({
          id: "tpl-private-other",
          slug: "vip-other",
          name: "VIP Other",
          isPublic: false,
          metadata: { assigned_user_ids: ["user-2"] },
        }),
      ],
      invitations: [activeInvitation],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const draft = await app.invitations.createDraft("user-1", "modern-minimal");
    const customContent = structuredClone(draft.contentData);
    customContent.groom.nickName = "Dimas";
    customContent.bride.nickName = "Alya";

    await app.invitations.updateDraftContent("user-1", draft.id, {
      contentData: customContent,
      activeSections: { ...DEFAULT_SECTIONS, gifts: false },
    });

    const switched = await app.invitations.switchDraftTemplate(
      "user-1",
      draft.id,
      "classic-paper"
    );

    expect(switched.templateSlug).toBe("classic-paper");
    expect(switched.productId).toBe("tpl-classic");
    expect(switched.contentData.groom.nickName).toBe("Dimas");
    expect(switched.contentData.bride.nickName).toBe("Alya");
    expect(switched.activeSections.gifts).toBe(false);

    await expect(
      app.invitations.switchDraftTemplate("user-1", draft.id, "vip-other")
    ).rejects.toMatchObject({
      code: "TEMPLATE_UNAVAILABLE",
    });

    await expect(
      app.invitations.switchDraftTemplate("user-2", draft.id, "modern-minimal")
    ).rejects.toMatchObject({
      code: "FORBIDDEN",
    });

    await expect(
      app.invitations.switchDraftTemplate(
        "user-1",
        activeInvitation.id,
        "classic-paper"
      )
    ).rejects.toMatchObject({
      code: "TEMPLATE_LOCKED",
    });
  });

  it("validates MAX_GALLERY_PHOTOS (12), curated musicUrl, and persists section toggles", async () => {
    const persistence = new MemoryPersistence({
      products: [
        makeTemplate({
          id: "tpl-minimal",
          slug: "modern-minimal",
          name: "Modern Minimal",
        }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    const draft = await app.invitations.createDraft("user-1", "modern-minimal");
    const twelvePhotos = Array.from(
      { length: MAX_GALLERY_PHOTOS },
      (_, idx) => `https://cdn.example.com/photo-${idx + 1}.webp`
    );

    const updated = await app.invitations.updateDraftContent(
      "user-1",
      draft.id,
      {
        contentData: {
          ...draft.contentData,
          gallery: twelvePhotos,
          musicUrl: CURATED_MUSIC_TRACKS[2]!.url ?? undefined,
        },
        activeSections: {
          ...DEFAULT_SECTIONS,
          quote: false,
          rsvp: false,
        },
      }
    );

    expect(updated.contentData.gallery).toHaveLength(12);
    expect(updated.contentData.musicUrl).toBe("/audio/canon-senja.wav");
    expect(updated.activeSections.quote).toBe(false);
    expect(updated.activeSections.rsvp).toBe(false);

    const silentUpdated = await app.invitations.updateDraftContent(
      "user-1",
      draft.id,
      {
        contentData: {
          ...updated.contentData,
          musicUrl: "",
        },
        activeSections: updated.activeSections,
      }
    );
    expect(silentUpdated.contentData.musicUrl).toBeUndefined();

    await expect(
      app.invitations.updateDraftContent("user-1", draft.id, {
        contentData: {
          ...updated.contentData,
          gallery: [
            ...twelvePhotos,
            "https://cdn.example.com/photo-13.webp",
          ],
        },
        activeSections: updated.activeSections,
      })
    ).rejects.toBeInstanceOf(InvitationDomainError);

    await expect(
      app.invitations.updateDraftContent("user-1", draft.id, {
        contentData: {
          ...updated.contentData,
          musicUrl: "https://evil.example.com/unapproved.mp3",
        },
        activeSections: updated.activeSections,
      })
    ).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("enforces draft ownership and signs/verifies HMAC preview tokens bound to invitationId and expiry", async () => {
    const persistence = new MemoryPersistence({
      products: [
        makeTemplate({
          id: "tpl-minimal",
          slug: "modern-minimal",
          name: "Modern Minimal",
        }),
      ],
    });
    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });
    const draft = await app.invitations.createDraft("user-1", "modern-minimal");

    const owned = await app.invitations.getOwnedInvitationForPreview(
      "user-1",
      draft.id
    );
    expect(owned.id).toBe(draft.id);

    await expect(
      app.invitations.getOwnedInvitationForPreview("user-2", draft.id)
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    await expect(
      app.invitations.getOwnedInvitationForPreview("user-1", "non-existent")
    ).rejects.toMatchObject({ code: "NOT_FOUND" });

    const secret = "test-preview-secret";
    const nowMs = Date.UTC(2026, 5, 1, 12, 0, 0);
    const token = createDraftPreviewToken(
      {
        invitationId: draft.id,
        userId: "user-1",
        ttlSeconds: 600,
        nowMs,
      },
      secret
    );

    const verified = verifyDraftPreviewToken(token, draft.id, {
      secret,
      nowMs: nowMs + 300_000,
    });
    expect(verified).toEqual({
      invitationId: draft.id,
      userId: "user-1",
      exp: nowMs + 600_000,
    });

    expect(
      verifyDraftPreviewToken(token, "other-invitation-id", {
        secret,
        nowMs: nowMs + 1000,
      })
    ).toBeNull();

    expect(
      verifyDraftPreviewToken(`${token}tamper`, draft.id, {
        secret,
        nowMs: nowMs + 1000,
      })
    ).toBeNull();

    expect(
      verifyDraftPreviewToken(token, draft.id, {
        secret,
        nowMs: nowMs + 600_001,
      })
    ).toBeNull();
  });
});
