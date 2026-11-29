import { z } from "zod";
import {
  MAX_GALLERY_PHOTOS,
  MAX_SUBDOMAIN_LENGTH,
  MIN_SUBDOMAIN_LENGTH,
  RESERVED_SUBDOMAINS,
} from "./constants";
import type { SubdomainValidationResult } from "./types";

const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/;
const RESERVED_SET = new Set<string>(RESERVED_SUBDOMAINS);

/**
 * Normalizes arbitrary names or labels into URL-safe lowercase kebab slugs.
 */
export function normalizeSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Validates a couple-chosen Subdomain prefix against format, length, and reserved hostnames.
 */
export function validateSubdomain(input: string): SubdomainValidationResult {
  const raw = input.trim().toLowerCase();
  const normalized = normalizeSlug(raw);

  if (raw.length === 0) {
    return { valid: false, normalized, reason: "too_short" };
  }

  if (/[^a-z0-9-]/.test(raw) || raw.startsWith("-") || raw.endsWith("-")) {
    return { valid: false, normalized, reason: "invalid_format" };
  }

  if (normalized.length < MIN_SUBDOMAIN_LENGTH) {
    return { valid: false, normalized, reason: "too_short" };
  }

  if (normalized.length > MAX_SUBDOMAIN_LENGTH) {
    return { valid: false, normalized, reason: "too_long" };
  }

  if (!SUBDOMAIN_PATTERN.test(normalized)) {
    return { valid: false, normalized, reason: "invalid_format" };
  }

  if (RESERVED_SET.has(normalized)) {
    return { valid: false, normalized, reason: "reserved" };
  }

  return { valid: true, normalized };
}

export const sectionConfigSchema = z.object({
  cover: z.boolean(),
  quote: z.boolean(),
  couple: z.boolean(),
  events: z.boolean(),
  gallery: z.boolean(),
  gifts: z.boolean(),
  rsvp: z.boolean(),
});

export const featureFlagsSchema = z.object({
  remove_watermark: z.boolean(),
});

export const invitationPartySchema = z.object({
  fullName: z.string().trim().min(1, "Nama lengkap wajib diisi"),
  nickName: z.string().trim().min(1, "Nama panggilan wajib diisi"),
  fatherName: z.string().trim().min(1, "Nama ayah wajib diisi"),
  motherName: z.string().trim().min(1, "Nama ibu wajib diisi"),
  instagram: z.string().trim().optional(),
  photoUrl: z.string().trim().optional(),
});

export function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const invitationEventSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Judul acara wajib diisi"),
  date: z.string().trim().min(1, "Tanggal acara wajib diisi"),
  startTime: z.string().trim().min(1, "Waktu mulai wajib diisi"),
  endTime: z.string().trim().optional(),
  venueName: z.string().trim().min(1, "Nama lokasi wajib diisi"),
  address: z.string().trim().min(1, "Alamat lokasi wajib diisi"),
  mapsUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || sanitizeHttpUrl(val) !== null,
      "URL Google Maps harus diawali http:// atau https://"
    ),
});

export const invitationGiftAccountSchema = z.object({
  bankName: z.string().trim().min(1, "Nama bank wajib diisi"),
  accountNumber: z.string().trim().min(1, "Nomor rekening wajib diisi"),
  accountHolder: z.string().trim().min(1, "Nama pemilik rekening wajib diisi"),
});

export const invitationDataSchema = z.object({
  groom: invitationPartySchema,
  bride: invitationPartySchema,
  quote: z
    .object({
      text: z.string().trim().min(1),
      source: z.string().trim().optional(),
    })
    .optional(),
  events: z.array(invitationEventSchema).min(1, "Minimal satu acara diperlukan"),
  gallery: z
    .array(z.string().trim().min(1))
    .max(MAX_GALLERY_PHOTOS, `Maksimal ${MAX_GALLERY_PHOTOS} foto galeri`),
  gifts: z.array(invitationGiftAccountSchema),
  musicUrl: z.string().trim().optional(),
  coverImageUrl: z.string().trim().optional(),
});

export const subdomainSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const check = validateSubdomain(value);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Subdomain tidak valid (${check.reason})`,
      });
    }
  });

export const rsvpInputSchema = z.object({
  guestName: z.string().trim().min(1, "Nama tamu wajib diisi").max(120),
  attendance: z.enum(["hadir", "tidak_hadir", "ragu"]),
  pax: z.number().int().min(0).max(20),
  message: z.string().trim().max(500).optional(),
});

export const guestInputSchema = z.object({
  name: z.string().trim().min(1, "Nama tamu wajib diisi").max(120),
  phoneNumber: z.string().trim().max(30).optional(),
});

export const budgetItemInputSchema = z.object({
  category: z.string().trim().min(1).max(80),
  itemName: z.string().trim().min(1).max(160),
  estimatedAmount: z.number().int().min(0),
  actualAmount: z.number().int().min(0),
  status: z.enum(["belum", "dp", "lunas"]),
});
