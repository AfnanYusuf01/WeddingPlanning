import { describe, expect, it } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type Invitation,
} from "@adans/shared";
import {
  FakeMidtransGateway,
  MemoryPersistence,
  createAdansApp,
  validateSubdomainFormat,
} from "../src/index";

function makeInvitation(overrides: Partial<Invitation>): Invitation {
  return {
    id: "inv-1",
    userId: "user-1",
    productId: "prod-1",
    templateSlug: "modern-minimal",
    subdomain: null,
    status: "draft",
    expiresAt: null,
    schemaVersion: 1,
    contentData: DUMMY_INVITATION_DATA,
    activeSections: DEFAULT_SECTIONS,
    features: DEFAULT_FEATURES,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("Seam 1: Core Subdomain Validation & Availability", () => {
  it("normalizes and validates Subdomain format, length boundaries (3..63), and reserved words", () => {
    expect(validateSubdomainFormat("  Raka-Nadia  ")).toEqual({
      valid: true,
      normalized: "raka-nadia",
    });

    expect(validateSubdomainFormat("ab")).toEqual({
      valid: false,
      normalized: "ab",
      reason: "too_short",
    });

    expect(validateSubdomainFormat("")).toEqual({
      valid: false,
      normalized: "",
      reason: "too_short",
    });

    expect(validateSubdomainFormat("a".repeat(64))).toEqual({
      valid: false,
      normalized: "a".repeat(64),
      reason: "too_long",
    });

    expect(validateSubdomainFormat("-budi-")).toEqual({
      valid: false,
      normalized: "budi",
      reason: "invalid_format",
    });

    expect(validateSubdomainFormat("budi_ani")).toEqual({
      valid: false,
      normalized: "budi-ani",
      reason: "invalid_format",
    });

    expect(validateSubdomainFormat("budi ani")).toEqual({
      valid: false,
      normalized: "budi-ani",
      reason: "invalid_format",
    });

    for (const word of ["www", "ADMIN", "api", "app", "preview", "dev", "mail"]) {
      const result = validateSubdomainFormat(word);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe("reserved");
    }
  });

  it("checks Subdomain availability against persistence while ignoring unclaimed drafts", async () => {
    const persistence = new MemoryPersistence({
      invitations: [
        makeInvitation({
          id: "inv-active",
          subdomain: "raka-nadia",
          status: "active",
        }),
        makeInvitation({
          id: "inv-expired",
          subdomain: "dimas-tari",
          status: "expired",
        }),
        makeInvitation({
          id: "inv-draft",
          subdomain: "budi-ani",
          status: "draft",
        }),
      ],
    });

    const app = createAdansApp({
      persistence,
      payment: new FakeMidtransGateway(),
    });

    expect(await app.subdomains.checkAvailability("ab")).toEqual({
      normalized: "ab",
      available: false,
      reason: "too_short",
    });

    expect(await app.subdomains.checkAvailability("admin")).toEqual({
      normalized: "admin",
      available: false,
      reason: "reserved",
    });

    expect(await app.subdomains.checkAvailability("-bad-")).toEqual({
      normalized: "bad",
      available: false,
      reason: "invalid_format",
    });

    expect(await app.subdomains.checkAvailability("RAKA-NADIA")).toEqual({
      normalized: "raka-nadia",
      available: false,
      reason: "taken",
    });

    expect(await app.subdomains.checkAvailability("dimas-tari")).toEqual({
      normalized: "dimas-tari",
      available: false,
      reason: "taken",
    });

    expect(await app.subdomains.checkAvailability("budi-ani")).toEqual({
      normalized: "budi-ani",
      available: true,
      reason: "available",
    });

    expect(await app.subdomains.checkAvailability("Ilham-Aulia")).toEqual({
      normalized: "ilham-aulia",
      available: true,
      reason: "available",
    });
  });
});
