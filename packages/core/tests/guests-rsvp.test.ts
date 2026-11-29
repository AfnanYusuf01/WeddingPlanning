import { describe, expect, it } from "vitest";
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
} from "../src/index";

function makeTemplate(overrides: Partial<Product> = {}): Product {
  return {
    id: "tpl-minimal",
    slug: "modern-minimal",
    type: "template",
    name: "Modern Minimal",
    description: "Template undangan",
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

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: "inv-live-1",
    userId: "user-1",
    productId: "tpl-minimal",
    templateSlug: "modern-minimal",
    subdomain: "budi-ani",
    status: "active",
    expiresAt: "2027-06-01T00:00:00.000Z",
    schemaVersion: 1,
    contentData: structuredClone(DUMMY_INVITATION_DATA),
    activeSections: { ...DEFAULT_SECTIONS },
    features: { ...DEFAULT_FEATURES },
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Guest Management, WhatsApp Sharing, Visit Analytics & Open RSVP", () => {
  it("imports single and bulk guests with URL-safe slug_name deduplication, collision disambiguation, and ownership enforcement", async () => {
    const persistence = new MemoryPersistence({
      products: [makeTemplate()],
      invitations: [
        makeInvitation({ id: "inv-1", userId: "user-1", subdomain: "budi-ani" }),
        makeInvitation({ id: "inv-2", userId: "user-2", subdomain: "sari-dimas" }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: { now: () => new Date("2026-06-10T10:00:00.000Z") },
    });

    const firstImport = await app.guestsRsvp.addGuests("user-1", "inv-1", {
      namesText: [
        "Keluarga Bpk. Hendra",
        "",
        "  Siti Rahmawati  ",
        "Keluarga Bpk. Hendra",
        "Siti, Rahmawati!",
      ].join("\n"),
      defaultPhone: "081234567890",
    });

    expect(firstImport.created).toHaveLength(3);
    expect(firstImport.skippedCount).toBe(1);
    expect(firstImport.created.map((g) => g.slugName)).toEqual([
      "keluarga-bpk-hendra",
      "siti-rahmawati",
      "siti-rahmawati-2",
    ]);
    expect(firstImport.created[0]?.phoneNumber).toBe("081234567890");

    // Persistence adapter direct check for deduplication & findGuestBySlug
    const foundBySlug = await persistence.findGuestBySlug(
      "inv-1",
      "KELUARGA-BPK-HENDRA"
    );
    expect(foundBySlug?.name).toBe("Keluarga Bpk. Hendra");

    // Same slug can exist on a different invitation without collision
    const otherImport = await app.guestsRsvp.addGuests("user-2", "inv-2", {
      namesText: "Keluarga Bpk. Hendra",
    });
    expect(otherImport.created[0]?.slugName).toBe("keluarga-bpk-hendra");

    // Enforces ownership on list, add, and delete
    await expect(
      app.guestsRsvp.addGuests("user-2", "inv-1", { namesText: "Intruder" })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const listed = await app.guestsRsvp.listGuests("user-1", "inv-1");
    expect(listed).toHaveLength(3);

    await app.guestsRsvp.removeGuest("user-1", "inv-1", firstImport.created[2]!.id);
    expect(await app.guestsRsvp.listGuests("user-1", "inv-1")).toHaveLength(2);
  });

  it("interpolates WhatsApp templates with {nama_tamu} and {link_undangan} and generates clean wa.me URLs", async () => {
    const app = createAdansApp({
      persistence: new MemoryPersistence(),
      payment: new FakeMidtransGateway(),
    });

    const withPhone = app.guestsRsvp.buildShareMessage({
      templateText:
        "Halo {nama_tamu}, undangan untuk {nama_tamu} dapat dibuka di {link_undangan}",
      guestName: "Keluarga Bpk. Hendra",
      invitationUrl: "https://budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra",
      phoneNumber: "0812-3456-7890",
    });

    expect(withPhone.message).toBe(
      "Halo Keluarga Bpk. Hendra, undangan untuk Keluarga Bpk. Hendra dapat dibuka di https://budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra"
    );
    expect(withPhone.whatsappUrl).toBe(
      `https://wa.me/6281234567890?text=${encodeURIComponent(withPhone.message)}`
    );

    const withoutPhone = app.guestsRsvp.buildShareMessage({
      templateText: "Untuk {nama_tamu}: {link_undangan}",
      guestName: "Siti Rahmawati",
      invitationUrl: "https://budi-ani.adansorganizer.id/?to=siti-rahmawati",
    });
    expect(withoutPhone.whatsappUrl).toBe(
      `https://wa.me/?text=${encodeURIComponent("Untuk Siti Rahmawati: https://budi-ani.adansorganizer.id/?to=siti-rahmawati")}`
    );
  });

  it("resolves live Subdomain states (active, expired by status or clock, draft/missing 404) and tracks atomic visits & analytics", async () => {
    let nowIso = "2026-06-15T12:00:00.000Z";
    const persistence = new MemoryPersistence({
      products: [makeTemplate()],
      invitations: [
        makeInvitation({
          id: "inv-active",
          userId: "user-1",
          subdomain: "budi-ani",
          status: "active",
          expiresAt: "2026-07-01T00:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-expired-date",
          userId: "user-1",
          subdomain: "lama-sekali",
          status: "active",
          expiresAt: "2026-06-15T12:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-expired-status",
          userId: "user-1",
          subdomain: "arsip-kami",
          status: "expired",
          expiresAt: "2027-01-01T00:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-draft",
          userId: "user-1",
          subdomain: "masih-draft",
          status: "draft",
          expiresAt: null,
        }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: { now: () => new Date(nowIso) },
    });

    await app.guestsRsvp.addGuests("user-1", "inv-active", {
      namesText: "Keluarga Bpk. Hendra\nSiti Rahmawati\nRizky Pratama",
    });

    expect(await app.guestsRsvp.resolveLiveSubdomain("tidak-ada")).toEqual({
      kind: "not_found",
    });
    expect(await app.guestsRsvp.resolveLiveSubdomain("masih-draft")).toEqual({
      kind: "not_found",
    });
    expect(await app.guestsRsvp.resolveLiveSubdomain("lama-sekali")).toMatchObject({
      kind: "expired",
      invitation: { id: "inv-expired-date" },
    });
    expect(await app.guestsRsvp.resolveLiveSubdomain("ARSIP-KAMI")).toMatchObject({
      kind: "expired",
      invitation: { id: "inv-expired-status" },
    });

    const activeResolved = await app.guestsRsvp.resolveLiveSubdomain(
      "BUDI-ANI",
      "keluarga-bpk-hendra"
    );
    expect(activeResolved).toMatchObject({
      kind: "active",
      invitation: { id: "inv-active" },
      personalizedGuest: {
        name: "Keluarga Bpk. Hendra",
        slugName: "keluarga-bpk-hendra",
      },
      visibleRsvps: [],
    });

    // Track visits: 2 for Hendra, 1 anonymous, 0 for Siti & Rizky
    nowIso = "2026-06-15T12:05:00.000Z";
    await app.guestsRsvp.trackVisit({
      invitationId: "inv-active",
      guestSlug: "keluarga-bpk-hendra",
      deviceType: "mobile",
      userAgent: "Mozilla/5.0 Mobile",
    });
    nowIso = "2026-06-15T12:10:00.000Z";
    await app.guestsRsvp.trackVisit({
      invitationId: "inv-active",
      guestSlug: "keluarga-bpk-hendra",
      deviceType: "desktop",
      userAgent: "Mozilla/5.0 Desktop",
    });
    await app.guestsRsvp.trackVisit({
      invitationId: "inv-active",
      deviceType: "mobile",
      userAgent: "Mozilla/5.0 Mobile",
    });
    // Non-active invitations should not record visits
    const draftTrack = await app.guestsRsvp.trackVisit({
      invitationId: "inv-draft",
      deviceType: "mobile",
      userAgent: "Mozilla/5.0",
    });
    expect(draftTrack.tracked).toBe(false);

    const analytics = await app.guestsRsvp.getAnalyticsSummary(
      "user-1",
      "inv-active"
    );
    expect(analytics.totalVisits).toBe(3);
    expect(analytics.totalGuests).toBe(3);
    expect(analytics.uniqueGuestOpens).toBe(1);
    expect(analytics.openRatePercentage).toBe(33.3);

    const hendraRow = analytics.guests.find(
      (g) => g.slugName === "keluarga-bpk-hendra"
    );
    const sitiRow = analytics.guests.find((g) => g.slugName === "siti-rahmawati");
    expect(hendraRow?.visitCount).toBe(2);
    expect(hendraRow?.lastVisitedAt).toBe("2026-06-15T12:10:00.000Z");
    expect(hendraRow?.opened).toBe(true);
    expect(sitiRow?.visitCount).toBe(0);
    expect(sitiRow?.lastVisitedAt).toBeNull();
    expect(sitiRow?.opened).toBe(false);
  });

  it("validates open public RSVP submissions, enforces per-IP rate limiting, and moderates is_hidden visibility", async () => {
    let nowMs = Date.UTC(2026, 5, 20, 10, 0, 0);
    const persistence = new MemoryPersistence({
      products: [makeTemplate()],
      invitations: [
        makeInvitation({
          id: "inv-active",
          userId: "user-1",
          subdomain: "budi-ani",
          status: "active",
          expiresAt: "2027-06-01T00:00:00.000Z",
        }),
        makeInvitation({
          id: "inv-draft",
          userId: "user-1",
          subdomain: null,
          status: "draft",
          expiresAt: null,
        }),
        makeInvitation({
          id: "inv-expired",
          userId: "user-1",
          subdomain: "lama",
          status: "expired",
          expiresAt: "2026-01-01T00:00:00.000Z",
        }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
      clock: { now: () => new Date(nowMs) },
    });

    // Free-text guest not in guests table
    const rsvp1 = await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Rekan Kantor Andi",
      attendance: "hadir",
      pax: 2,
      message: "Selamat berbahagia!",
      clientIp: "203.0.113.10",
    });
    expect(rsvp1.guestName).toBe("Rekan Kantor Andi");
    expect(rsvp1.pax).toBe(2);
    expect(rsvp1.isHidden).toBe(false);

    nowMs += 1000;
    const rsvp2 = await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Spam Bot",
      attendance: "ragu",
      pax: 3,
      message: "Promo judi slot",
      clientIp: "203.0.113.10",
    });

    nowMs += 1000;
    const rsvp3 = await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Tante Dewi",
      attendance: "tidak_hadir",
      pax: 2,
      message: "Maaf berhalangan hadir",
      clientIp: "203.0.113.10",
    });
    expect(rsvp3.pax).toBe(0);

    // Validation & lifecycle checks
    await expect(
      app.guestsRsvp.submitPublicRsvp({
        invitationId: "inv-active",
        guestName: "Budi",
        attendance: "hadir",
        pax: 21,
        clientIp: "203.0.113.11",
      })
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR", statusCode: 400 });

    await expect(
      app.guestsRsvp.submitPublicRsvp({
        invitationId: "inv-draft",
        guestName: "Budi",
        attendance: "hadir",
        pax: 1,
        clientIp: "203.0.113.11",
      })
    ).rejects.toMatchObject({ code: "NOT_FOUND", statusCode: 404 });

    await expect(
      app.guestsRsvp.submitPublicRsvp({
        invitationId: "inv-expired",
        guestName: "Budi",
        attendance: "hadir",
        pax: 1,
        clientIp: "203.0.113.11",
      })
    ).rejects.toMatchObject({ code: "INVITATION_EXPIRED", statusCode: 410 });

    // Rate limiting: 203.0.113.10 already submitted 3 times; 4th & 5th succeed, 6th hits 429
    nowMs += 1000;
    await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Tamu 4",
      attendance: "hadir",
      pax: 1,
      clientIp: "203.0.113.10",
    });
    nowMs += 1000;
    await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Tamu 5",
      attendance: "hadir",
      pax: 3,
      clientIp: "203.0.113.10",
    });
    nowMs += 1000;
    await expect(
      app.guestsRsvp.submitPublicRsvp({
        invitationId: "inv-active",
        guestName: "Tamu 6",
        attendance: "hadir",
        pax: 1,
        clientIp: "203.0.113.10",
      })
    ).rejects.toMatchObject({ code: "RATE_LIMITED", statusCode: 429 });

    // Different IP or advancing clock past 60s window succeeds
    nowMs += 61_000;
    const afterCooldown = await app.guestsRsvp.submitPublicRsvp({
      invitationId: "inv-active",
      guestName: "Tamu Setelah Cooldown",
      attendance: "hadir",
      pax: 1,
      clientIp: "203.0.113.10",
    });
    expect(afterCooldown.guestName).toBe("Tamu Setelah Cooldown");

    // Moderation: hide spam RSVP
    await expect(
      app.guestsRsvp.moderateRsvp("user-2", "inv-active", rsvp2.id, true)
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const moderated = await app.guestsRsvp.moderateRsvp(
      "user-1",
      "inv-active",
      rsvp2.id,
      true
    );
    expect(moderated.isHidden).toBe(true);

    const liveResolution = await app.guestsRsvp.resolveLiveSubdomain("budi-ani");
    expect(liveResolution.kind).toBe("active");
    if (liveResolution.kind === "active") {
      expect(liveResolution.visibleRsvps.map((r) => r.id)).not.toContain(
        rsvp2.id
      );
      expect(liveResolution.visibleRsvps).toHaveLength(5);
    }

    const summary = await app.guestsRsvp.getRsvpSummary("user-1", "inv-active");
    expect(summary.hadirCount).toBe(4);
    expect(summary.tidakHadirCount).toBe(1);
    expect(summary.raguCount).toBe(1);
    expect(summary.totalSubmissions).toBe(6);
    expect(summary.totalPax).toBe(2 + 1 + 3 + 1);
    expect(summary.hiddenCount).toBe(1);
    expect(summary.rsvps).toHaveLength(6);

    const unhidden = await app.guestsRsvp.moderateRsvp(
      "user-1",
      "inv-active",
      rsvp2.id,
      false
    );
    expect(unhidden.isHidden).toBe(false);
  });
});
