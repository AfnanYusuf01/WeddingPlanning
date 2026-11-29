import {
  validateSubdomain,
  type SubdomainInvalidReason,
  type SubdomainValidationResult,
} from "@adans/shared";
import type { PersistencePort } from "../ports";

export type SubdomainAvailabilityReason = SubdomainInvalidReason | "available";

export interface SubdomainAvailabilityResult {
  normalized: string;
  available: boolean;
  reason: SubdomainAvailabilityReason;
}

export interface SubdomainService {
  validateFormat(raw: string): SubdomainValidationResult;
  checkAvailability(raw: string): Promise<SubdomainAvailabilityResult>;
}

/**
 * Validates and normalizes a couple-chosen Subdomain string against
 * format rules, length bounds (3..63), and reserved platform hostnames.
 */
export function validateSubdomainFormat(raw: string): SubdomainValidationResult {
  return validateSubdomain(raw);
}

/**
 * Checks whether a Subdomain passes format rules and is not yet claimed by
 * an active or expired Invitation record.
 */
export async function checkSubdomainAvailability(
  persistence: PersistencePort,
  raw: string
): Promise<SubdomainAvailabilityResult> {
  const format = validateSubdomainFormat(raw);
  if (!format.valid) {
    return {
      normalized: format.normalized,
      available: false,
      reason: format.reason ?? "invalid_format",
    };
  }

  const existing = await persistence.findInvitationBySubdomain(
    format.normalized
  );
  // Draft invitations never lock a public Subdomain (ADR-0001).
  if (existing && existing.status !== "draft") {
    return {
      normalized: format.normalized,
      available: false,
      reason: "taken",
    };
  }

  return {
    normalized: format.normalized,
    available: true,
    reason: "available",
  };
}

/**
 * Builds the Subdomain validation and availability service backed by PersistencePort.
 */
export function createSubdomainService(
  persistence: PersistencePort
): SubdomainService {
  return {
    validateFormat(raw: string): SubdomainValidationResult {
      return validateSubdomainFormat(raw);
    },

    async checkAvailability(
      raw: string
    ): Promise<SubdomainAvailabilityResult> {
      return checkSubdomainAvailability(persistence, raw);
    },
  };
}
