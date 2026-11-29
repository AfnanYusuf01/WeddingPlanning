import { describe, expect, it } from "vitest";
import {
  CURATED_MUSIC_TRACKS,
  DEFAULT_BUDGET_CATEGORIES,
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  MAX_GALLERY_PHOTOS,
  RESERVED_SUBDOMAINS,
  invitationDataSchema,
  normalizeSlug,
  rsvpInputSchema,
  validateSubdomain,
} from "../src/index";

describe("@adans/shared public contracts", () => {
  it("normalizes slugs into URL-safe lowercase kebab format", () => {
    expect(normalizeSlug("  Raka & Nadia!!  ")).toBe("raka-nadia");
    expect(normalizeSlug("Keluarga Bpk. Hendra")).toBe("keluarga-bpk-hendra");
    expect(normalizeSlug("Budi_Ani 2026")).toBe("budi-ani-2026");
  });

  it("rejects reserved subdomains, invalid characters, and short handles", () => {
    expect(RESERVED_SUBDOMAINS).toEqual([
      "www",
      "admin",
      "api",
      "app",
      "preview",
      "dev",
      "mail",
    ]);

    for (const reserved of RESERVED_SUBDOMAINS) {
      const result = validateSubdomain(reserved.toUpperCase());
      expect(result.valid).toBe(false);
      expect(result.reason).toBe("reserved");
    }

    expect(validateSubdomain("ab")).toEqual({
      valid: false,
      normalized: "ab",
      reason: "too_short",
    });

    expect(validateSubdomain("-budi-")).toEqual({
      valid: false,
      normalized: "budi",
      reason: "invalid_format",
    });

    expect(validateSubdomain("Raka-Nadia")).toEqual({
      valid: true,
      normalized: "raka-nadia",
    });
  });

  it("validates realistic Indonesian dummy InvitationData and enforces MAX_GALLERY_PHOTOS = 12", () => {
    expect(MAX_GALLERY_PHOTOS).toBe(12);
    expect(DEFAULT_SECTIONS).toEqual({
      cover: true,
      quote: true,
      couple: true,
      events: true,
      gallery: true,
      gifts: true,
      rsvp: true,
    });
    expect(DEFAULT_FEATURES).toEqual({ remove_watermark: false });

    const validResult = invitationDataSchema.safeParse(DUMMY_INVITATION_DATA);
    expect(validResult.success).toBe(true);

    const tooManyPhotos = {
      ...DUMMY_INVITATION_DATA,
      gallery: Array.from({ length: 13 }, (_, i) => `/images/gallery-${i + 1}.svg`),
    };
    const overLimitResult = invitationDataSchema.safeParse(tooManyPhotos);
    expect(overLimitResult.success).toBe(false);
  });

  it("provides curated music catalog with mute option and default budget categories", () => {
    expect(CURATED_MUSIC_TRACKS.some((track) => track.url === null)).toBe(true);
    expect(CURATED_MUSIC_TRACKS.some((track) => typeof track.url === "string")).toBe(true);
    expect(DEFAULT_BUDGET_CATEGORIES).toEqual([
      "Venue",
      "Catering",
      "Decoration",
      "Attire/MUA",
      "Documentation",
      "Souvenir",
    ]);
  });

  it("validates RSVP attendance and pax boundaries (0..20)", () => {
    expect(
      rsvpInputSchema.safeParse({
        guestName: "Siti Rahmawati",
        attendance: "hadir",
        pax: 2,
        message: "Selamat menempuh hidup baru!",
      }).success
    ).toBe(true);

    expect(
      rsvpInputSchema.safeParse({
        guestName: "Siti",
        attendance: "hadir",
        pax: 21,
      }).success
    ).toBe(false);
  });
});
