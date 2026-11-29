import {
  CURATED_MUSIC_TRACKS,
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_BY_SLUG,
  DUMMY_INVITATION_DATA,
  invitationDataSchema,
  sectionConfigSchema,
  type Invitation,
  type InvitationData,
  type Product,
  type SectionConfig,
} from "@adans/shared";
import type { ClockPort, PersistencePort } from "../ports";

export type InvitationErrorCode =
  | "NOT_FOUND"
  | "FORBIDDEN"
  | "TEMPLATE_UNAVAILABLE"
  | "TEMPLATE_LOCKED"
  | "VALIDATION_ERROR"
  | "INVITATION_EXPIRED"
  | "RATE_LIMITED";

export class InvitationDomainError extends Error {
  constructor(
    public readonly code: InvitationErrorCode,
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "InvitationDomainError";
  }
}

export async function assertOwnedInvitation(
  persistence: PersistencePort,
  userId: string,
  invitationId: string
): Promise<Invitation> {
  const invitation = await persistence.getInvitationById(invitationId);
  if (!invitation) {
    throw new InvitationDomainError(
      "NOT_FOUND",
      "Undangan tidak ditemukan.",
      404
    );
  }
  if (invitation.userId !== userId) {
    throw new InvitationDomainError(
      "FORBIDDEN",
      "Anda tidak memiliki akses ke undangan ini.",
      403
    );
  }
  return invitation;
}

export interface UpdateDraftContentInput {
  contentData: InvitationData;
  activeSections: SectionConfig;
}

export interface InvitationService {
  listAvailableTemplates(userId: string): Promise<Product[]>;
  listByUser(userId: string): Promise<Invitation[]>;
  createDraft(userId: string, templateSlug: string): Promise<Invitation>;
  switchDraftTemplate(
    userId: string,
    invitationId: string,
    newTemplateSlug: string
  ): Promise<Invitation>;
  updateDraftContent(
    userId: string,
    invitationId: string,
    input: UpdateDraftContentInput
  ): Promise<Invitation>;
  getOwnedInvitationForPreview(
    userId: string,
    invitationId: string
  ): Promise<Invitation>;
}

const VALID_MUSIC_URLS = new Set<string>(
  CURATED_MUSIC_TRACKS.flatMap((track) => (track.url ? [track.url] : []))
);

function buildDefaultSections(template: Product): SectionConfig {
  return {
    ...DEFAULT_SECTIONS,
    ...(template.metadata?.default_sections ?? {}),
  };
}

function buildStarterContentData(templateSlug: string): InvitationData {
  const starter =
    DUMMY_INVITATION_BY_SLUG[templateSlug] ?? DUMMY_INVITATION_DATA;
  return structuredClone(starter);
}

function assertUsableTemplate(
  templates: Product[],
  templateSlug: string
): Product {
  const matched = templates.find((item) => item.slug === templateSlug);
  if (!matched) {
    throw new InvitationDomainError(
      "TEMPLATE_UNAVAILABLE",
      `Template '${templateSlug}' tidak tersedia atau tidak memiliki izin akses untuk akun ini.`,
      403
    );
  }
  return matched;
}

export function normalizeAndValidateDraftPayload(input: UpdateDraftContentInput): {
  contentData: InvitationData;
  activeSections: SectionConfig;
} {
  const rawMusicUrl = input.contentData.musicUrl;
  const trimmedMusicUrl =
    typeof rawMusicUrl === "string" ? rawMusicUrl.trim() : undefined;
  const normalizedMusicUrl =
    trimmedMusicUrl && trimmedMusicUrl.length > 0 ? trimmedMusicUrl : undefined;

  if (normalizedMusicUrl && !VALID_MUSIC_URLS.has(normalizedMusicUrl)) {
    throw new InvitationDomainError(
      "VALIDATION_ERROR",
      "Musik latar harus dipilih dari daftar lagu kurasi Adans Organizer.",
      400
    );
  }

  const normalizedQuote =
    input.contentData.quote && input.contentData.quote.text.trim().length > 0
      ? {
          text: input.contentData.quote.text.trim(),
          ...(input.contentData.quote.source?.trim()
            ? { source: input.contentData.quote.source.trim() }
            : {}),
        }
      : undefined;

  const candidateData: InvitationData = {
    ...input.contentData,
    quote: normalizedQuote,
    musicUrl: normalizedMusicUrl,
  };

  const parsedData = invitationDataSchema.safeParse(candidateData);
  if (!parsedData.success) {
    const firstIssue = parsedData.error.issues[0];
    throw new InvitationDomainError(
      "VALIDATION_ERROR",
      firstIssue?.message ?? "Data undangan tidak valid.",
      400
    );
  }

  const parsedSections = sectionConfigSchema.safeParse(input.activeSections);
  if (!parsedSections.success) {
    throw new InvitationDomainError(
      "VALIDATION_ERROR",
      "Konfigurasi section undangan tidak valid.",
      400
    );
  }

  return {
    contentData: parsedData.data,
    activeSections: parsedSections.data,
  };
}

export function createInvitationService(
  persistence: PersistencePort,
  clock: ClockPort
): InvitationService {
  return {
    async listAvailableTemplates(userId: string): Promise<Product[]> {
      return persistence.listTemplatesForUser(userId);
    },

    async listByUser(userId: string): Promise<Invitation[]> {
      return persistence.listInvitationsByUser(userId);
    },

    async createDraft(
      userId: string,
      templateSlug: string
    ): Promise<Invitation> {
      const availableTemplates = await persistence.listTemplatesForUser(userId);
      const template = assertUsableTemplate(availableTemplates, templateSlug);

      return persistence.createDraftInvitation({
        userId,
        productId: template.id,
        templateSlug: template.slug,
        contentData: buildStarterContentData(template.slug),
        activeSections: buildDefaultSections(template),
        features: { ...DEFAULT_FEATURES },
        schemaVersion: 1,
        createdAt: clock.now().toISOString(),
      });
    },

    async switchDraftTemplate(
      userId: string,
      invitationId: string,
      newTemplateSlug: string
    ): Promise<Invitation> {
      const invitation = await assertOwnedInvitation(
        persistence,
        userId,
        invitationId
      );
      if (invitation.status !== "draft") {
        throw new InvitationDomainError(
          "TEMPLATE_LOCKED",
          "Template tidak dapat diganti setelah undangan diaktifkan atau melewati masa draft.",
          409
        );
      }

      const availableTemplates = await persistence.listTemplatesForUser(userId);
      const targetTemplate = assertUsableTemplate(
        availableTemplates,
        newTemplateSlug
      );

      return persistence.updateInvitation(invitation.id, {
        productId: targetTemplate.id,
        templateSlug: targetTemplate.slug,
        updatedAt: clock.now().toISOString(),
      });
    },

    async updateDraftContent(
      userId: string,
      invitationId: string,
      input: UpdateDraftContentInput
    ): Promise<Invitation> {
      const invitation = await assertOwnedInvitation(
        persistence,
        userId,
        invitationId
      );
      const validated = normalizeAndValidateDraftPayload(input);

      return persistence.updateInvitation(invitation.id, {
        contentData: validated.contentData,
        activeSections: validated.activeSections,
        updatedAt: clock.now().toISOString(),
      });
    },

    async getOwnedInvitationForPreview(
      userId: string,
      invitationId: string
    ): Promise<Invitation> {
      return assertOwnedInvitation(persistence, userId, invitationId);
    },
  };
}
