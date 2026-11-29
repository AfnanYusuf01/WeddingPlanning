import {
  DEFAULT_WHATSAPP_TEMPLATE,
  buildGuestInvitationUrl,
  buildShareMessage,
  computeRsvpSummary,
  guestInputSchema,
  normalizeWhatsAppPhone,
  rsvpInputSchema,
  type AnalyticsSummary,
  type BuildShareMessageInput,
  type DeviceType,
  type Guest,
  type GuestAnalyticsRow,
  type Invitation,
  type Rsvp,
  type RsvpAttendance,
  type RsvpSummary,
  type ShareMessageResult,
} from "@adans/shared";
import {
  allocateUniqueGuestSlug,
  normalizeGuestSlug,
  type ClockPort,
  type CreateGuestItemInput,
  type PersistencePort,
} from "../ports";
import {
  InvitationDomainError,
  assertOwnedInvitation,
} from "./invitations";

export {
  DEFAULT_WHATSAPP_TEMPLATE,
  buildGuestInvitationUrl,
  buildShareMessage,
  computeRsvpSummary,
  normalizeGuestSlug,
  normalizeWhatsAppPhone,
  type AnalyticsSummary,
  type BuildShareMessageInput,
  type GuestAnalyticsRow,
  type RsvpSummary,
  type ShareMessageResult,
};

export interface AddGuestsInput {
  namesText?: string;
  defaultPhone?: string | null;
  guests?: Array<{ name: string; phoneNumber?: string | null }>;
}

export interface AddGuestsResult {
  created: Guest[];
  skippedCount: number;
  guests: Guest[];
}

export type LiveSubdomainResolution =
  | { kind: "not_found" }
  | { kind: "expired"; invitation: Invitation }
  | {
      kind: "active";
      invitation: Invitation;
      visibleRsvps: Rsvp[];
      personalizedGuest?: Guest;
    };

export interface TrackVisitInput {
  invitationId: string;
  guestSlug?: string | null;
  deviceType?: DeviceType | null;
  userAgent?: string | null;
}

export type TrackVisitResult =
  | { tracked: true; guestId: string | null }
  | { tracked: false; reason: "not_found" | "expired" };

export interface SubmitPublicRsvpInput {
  invitationId: string;
  guestName: string;
  attendance: RsvpAttendance;
  pax: number;
  message?: string | null;
  clientIp?: string | null;
}

export interface GuestRsvpServiceOptions {
  rateLimitStore?: Map<string, number[]>;
  rateLimitWindowMs?: number;
  rateLimitMaxRequests?: number;
}

export function classifyInvitationState(
  invitation: Invitation | null,
  nowDate: Date
): "not_found" | "expired" | "active" {
  if (!invitation || invitation.status === "draft") {
    return "not_found";
  }
  if (invitation.status === "expired") {
    return "expired";
  }
  if (
    invitation.expiresAt !== null &&
    new Date(invitation.expiresAt).getTime() <= nowDate.getTime()
  ) {
    return "expired";
  }
  return "active";
}

export function inferDeviceTypeFromUserAgent(
  userAgent?: string | null
): DeviceType | null {
  if (!userAgent) return null;
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) {
    return "tablet";
  }
  if (/mobi|android|iphone|ipod/.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

export interface GuestRsvpService {
  listGuests(userId: string, invitationId: string): Promise<Guest[]>;
  addGuests(
    userId: string,
    invitationId: string,
    input: AddGuestsInput
  ): Promise<AddGuestsResult>;
  removeGuest(
    userId: string,
    invitationId: string,
    guestId: string
  ): Promise<boolean>;
  buildShareMessage(input: BuildShareMessageInput): ShareMessageResult;
  getAnalyticsSummary(
    userId: string,
    invitationId: string
  ): Promise<AnalyticsSummary>;
  resolveLiveSubdomain(
    subdomain: string,
    guestParam?: string | null
  ): Promise<LiveSubdomainResolution>;
  trackVisit(input: TrackVisitInput): Promise<TrackVisitResult>;
  listPublicRsvps(invitationId: string): Promise<Rsvp[]>;
  submitPublicRsvp(input: SubmitPublicRsvpInput): Promise<Rsvp>;
  getRsvpSummary(userId: string, invitationId: string): Promise<RsvpSummary>;
  moderateRsvp(
    userId: string,
    invitationId: string,
    rsvpId: string,
    isHidden: boolean
  ): Promise<Rsvp>;
}

const DEFAULT_RSVP_RATE_WINDOW_MS = 60_000;
const DEFAULT_RSVP_RATE_MAX = 5;

export function createGuestRsvpService(
  persistence: PersistencePort,
  clock: ClockPort,
  options: GuestRsvpServiceOptions = {}
): GuestRsvpService {
  const rateLimitStore =
    options.rateLimitStore ?? new Map<string, number[]>();
  const rateLimitWindowMs =
    options.rateLimitWindowMs ?? DEFAULT_RSVP_RATE_WINDOW_MS;
  const rateLimitMaxRequests =
    options.rateLimitMaxRequests ?? DEFAULT_RSVP_RATE_MAX;

  async function requireActiveInvitation(invitationId: string): Promise<Invitation> {
    const invitation = await persistence.getInvitationById(invitationId);
    const state = classifyInvitationState(invitation, clock.now());

    if (state === "not_found" || !invitation) {
      throw new InvitationDomainError(
        "NOT_FOUND",
        "Undangan tidak ditemukan atau belum dipublikasikan.",
        404
      );
    }
    if (state === "expired") {
      throw new InvitationDomainError(
        "INVITATION_EXPIRED",
        "Masa aktif undangan telah berakhir.",
        410
      );
    }
    return invitation;
  }

  function enforceRsvpRateLimit(invitationId: string, clientIp?: string | null) {
    const normalizedIp = clientIp?.trim() || "unknown";
    const bucketKey = `${invitationId}:${normalizedIp}`;
    const nowMs = clock.now().getTime();
    const cutoff = nowMs - rateLimitWindowMs;

    const existing = rateLimitStore.get(bucketKey) ?? [];
    const activeWindow = existing.filter((ts) => ts > cutoff);

    if (activeWindow.length >= rateLimitMaxRequests) {
      rateLimitStore.set(bucketKey, activeWindow);
      throw new InvitationDomainError(
        "RATE_LIMITED",
        "Terlalu banyak pengiriman RSVP dalam waktu singkat. Mohon tunggu sebentar.",
        429
      );
    }

    activeWindow.push(nowMs);
    rateLimitStore.set(bucketKey, activeWindow);
  }
  async function findGuestForParam(
    invitationId: string,
    guestParam?: string | null
  ): Promise<Guest | null> {
    const trimmed = guestParam?.trim();
    if (!trimmed) return null;

    const exact = await persistence.findGuestBySlug(
      invitationId,
      trimmed.toLowerCase()
    );
    if (exact) return exact;

    const normalized = normalizeGuestSlug(trimmed);
    if (normalized !== trimmed.toLowerCase()) {
      return persistence.findGuestBySlug(invitationId, normalized);
    }
    return null;
  }

  return {
    async listGuests(userId: string, invitationId: string): Promise<Guest[]> {
      await assertOwnedInvitation(persistence, userId, invitationId);
      return persistence.listGuestsByInvitation(invitationId);
    },

    async addGuests(
      userId: string,
      invitationId: string,
      input: AddGuestsInput
    ): Promise<AddGuestsResult> {
      await assertOwnedInvitation(persistence, userId, invitationId);

      const candidates: Array<{ name: string; phoneNumber: string | null }> = [];
      const defaultPhone = input.defaultPhone?.trim() || null;

      if (input.namesText !== undefined) {
        const lines = input.namesText.split(/\r?\n/);
        for (const rawLine of lines) {
          const name = rawLine.trim();
          if (name.length > 0) {
            candidates.push({ name, phoneNumber: defaultPhone });
          }
        }
      }

      if (input.guests) {
        for (const entry of input.guests) {
          const name = entry.name.trim();
          if (name.length > 0) {
            candidates.push({
              name,
              phoneNumber: entry.phoneNumber?.trim() || defaultPhone,
            });
          }
        }
      }

      if (candidates.length === 0) {
        throw new InvitationDomainError(
          "VALIDATION_ERROR",
          "Masukkan minimal satu nama tamu untuk ditambahkan.",
          400
        );
      }

      const existingGuests = await persistence.listGuestsByInvitation(invitationId);
      const seenNames = new Set(
        existingGuests.map((guest) => guest.name.trim().toLowerCase())
      );
      const usedSlugs = new Set(
        existingGuests.map((guest) => guest.slugName.toLowerCase())
      );

      const itemsToCreate: CreateGuestItemInput[] = [];
      let skippedCount = 0;
      const nowIso = clock.now().toISOString();

      for (const candidate of candidates) {
        const parsed = guestInputSchema.safeParse({
          name: candidate.name,
          phoneNumber: candidate.phoneNumber ?? undefined,
        });
        if (!parsed.success) {
          throw new InvitationDomainError(
            "VALIDATION_ERROR",
            parsed.error.issues[0]?.message ?? "Data tamu tidak valid.",
            400
          );
        }

        const nameKey = parsed.data.name.toLowerCase();
        if (seenNames.has(nameKey)) {
          skippedCount += 1;
          continue;
        }
        seenNames.add(nameKey);

        const uniqueSlug = allocateUniqueGuestSlug(
          normalizeGuestSlug(parsed.data.name),
          usedSlugs
        );
        itemsToCreate.push({
          name: parsed.data.name,
          slugName: uniqueSlug,
          phoneNumber: parsed.data.phoneNumber ?? null,
          createdAt: nowIso,
        });
      }

      const created = await persistence.createGuests(invitationId, itemsToCreate);
      const guests = await persistence.listGuestsByInvitation(invitationId);

      return { created, skippedCount, guests };
    },

    async removeGuest(
      userId: string,
      invitationId: string,
      guestId: string
    ): Promise<boolean> {
      await assertOwnedInvitation(persistence, userId, invitationId);
      const removed = await persistence.deleteGuest(invitationId, guestId);
      if (!removed) {
        throw new InvitationDomainError(
          "NOT_FOUND",
          "Data tamu tidak ditemukan.",
          404
        );
      }
      return true;
    },

    buildShareMessage(input: BuildShareMessageInput): ShareMessageResult {
      return buildShareMessage(input);
    },

    async getAnalyticsSummary(
      userId: string,
      invitationId: string
    ): Promise<AnalyticsSummary> {
      await assertOwnedInvitation(persistence, userId, invitationId);
      const [guests, visitLogs] = await Promise.all([
        persistence.listGuestsByInvitation(invitationId),
        persistence.listVisitLogsByInvitation(invitationId),
      ]);

      const totalGuests = guests.length;
      const uniqueGuestOpens = guests.filter(
        (guest) => guest.visitCount > 0
      ).length;
      const openRatePercentage =
        totalGuests === 0
          ? 0
          : Math.round((uniqueGuestOpens / totalGuests) * 1000) / 10;

      return {
        totalVisits: visitLogs.length,
        totalGuests,
        uniqueGuestOpens,
        openRatePercentage,
        guests: guests.map((guest) => ({
          ...guest,
          opened: guest.visitCount > 0,
        })),
      };
    },

    async resolveLiveSubdomain(
      subdomain: string,
      guestParam?: string | null
    ): Promise<LiveSubdomainResolution> {
      const normalizedSubdomain = subdomain.trim().toLowerCase();
      if (!normalizedSubdomain) {
        return { kind: "not_found" };
      }

      const invitation =
        await persistence.findInvitationBySubdomain(normalizedSubdomain);
      const state = classifyInvitationState(invitation, clock.now());

      if (state === "not_found" || !invitation) {
        return { kind: "not_found" };
      }
      if (state === "expired") {
        return { kind: "expired", invitation };
      }

      const [visibleRsvps, personalizedGuest] = await Promise.all([
        persistence.listRsvpsByInvitation(invitation.id, {
          includeHidden: false,
        }),
        findGuestForParam(invitation.id, guestParam),
      ]);

      return {
        kind: "active",
        invitation,
        visibleRsvps,
        ...(personalizedGuest ? { personalizedGuest } : {}),
      };
    },

    async trackVisit(input: TrackVisitInput): Promise<TrackVisitResult> {
      const invitation = await persistence.getInvitationById(input.invitationId);
      const state = classifyInvitationState(invitation, clock.now());

      if (state === "not_found") {
        return { tracked: false, reason: "not_found" };
      }
      if (state === "expired") {
        return { tracked: false, reason: "expired" };
      }

      const guest = await findGuestForParam(
        input.invitationId,
        input.guestSlug
      );
      const guestId = guest?.id ?? null;

      await persistence.recordVisit({
        invitationId: input.invitationId,
        guestId,
        deviceType:
          input.deviceType ?? inferDeviceTypeFromUserAgent(input.userAgent),
        userAgent: input.userAgent ?? null,
        visitedAt: clock.now().toISOString(),
      });

      return { tracked: true, guestId };
    },

    async listPublicRsvps(invitationId: string): Promise<Rsvp[]> {
      await requireActiveInvitation(invitationId);
      return persistence.listRsvpsByInvitation(invitationId, {
        includeHidden: false,
      });
    },

    async submitPublicRsvp(input: SubmitPublicRsvpInput): Promise<Rsvp> {
      const trimmedMessage = input.message?.trim();
      const parsed = rsvpInputSchema.safeParse({
        guestName: input.guestName,
        attendance: input.attendance,
        pax: input.pax,
        message:
          trimmedMessage && trimmedMessage.length > 0
            ? trimmedMessage
            : undefined,
      });

      if (!parsed.success) {
        throw new InvitationDomainError(
          "VALIDATION_ERROR",
          parsed.error.issues[0]?.message ?? "Data RSVP tidak valid.",
          400
        );
      }

      await requireActiveInvitation(input.invitationId);
      enforceRsvpRateLimit(input.invitationId, input.clientIp);

      const normalizedPax =
        parsed.data.attendance === "tidak_hadir" ? 0 : parsed.data.pax;

      return persistence.createRsvp({
        invitationId: input.invitationId,
        guestName: parsed.data.guestName,
        attendance: parsed.data.attendance,
        pax: normalizedPax,
        message: parsed.data.message ?? null,
        isHidden: false,
        createdAt: clock.now().toISOString(),
      });
    },

    async getRsvpSummary(
      userId: string,
      invitationId: string
    ): Promise<RsvpSummary> {
      await assertOwnedInvitation(persistence, userId, invitationId);
      const rsvps = await persistence.listRsvpsByInvitation(invitationId, {
        includeHidden: true,
      });

      return computeRsvpSummary(rsvps);
    },

    async moderateRsvp(
      userId: string,
      invitationId: string,
      rsvpId: string,
      isHidden: boolean
    ): Promise<Rsvp> {
      await assertOwnedInvitation(persistence, userId, invitationId);
      const updated = await persistence.setRsvpHidden(
        invitationId,
        rsvpId,
        isHidden
      );
      if (!updated) {
        throw new InvitationDomainError(
          "NOT_FOUND",
          "Data RSVP tidak ditemukan.",
          404
        );
      }
      return updated;
    },
  };
}
