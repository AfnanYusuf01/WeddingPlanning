import {
  InvitationDomainError,
  getAdansApp,
  verifyDraftPreviewToken,
  type AdansApp,
} from "@adans/core";
import { hasSupabaseAdminEnv } from "@adans/database";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  type Invitation,
  type InvitationTemplateProps,
  type Product,
  type SectionConfig,
} from "@adans/shared";
import { getTemplateConfig } from "@/templates/registry";

export interface PreviewResolution {
  slug: string;
  templateName: string;
  product?: Product;
  props: InvitationTemplateProps;
}

export interface PreviewResolveOptions {
  guestParam?: string | string[];
}

function normalizeGuestParam(raw?: string | string[]): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = first?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function mergeDefaultSections(product: Product): SectionConfig {
  const metaSections = product.metadata?.default_sections;
  if (!metaSections) {
    return { ...DEFAULT_SECTIONS };
  }
  return {
    ...DEFAULT_SECTIONS,
    ...metaSections,
  };
}

/**
 * Resolves a public catalog Template preview (`/preview/[slug]`), ensuring the product
 * exists as an active public Template in the catalog and matches a registered implementation.
 */
export async function resolvePublicPreview(
  slug: string,
  options: PreviewResolveOptions = {}
): Promise<PreviewResolution | null> {
  const config = getTemplateConfig(slug);
  if (!config) {
    return null;
  }

  const product = await getAdansApp().catalog.getPublicTemplateBySlug(slug);
  if (!product) {
    return null;
  }

  return {
    slug,
    templateName: product.name,
    product,
    props: {
      data: config.dummyData,
      activeSections: mergeDefaultSections(product),
      guestName: normalizeGuestParam(options.guestParam),
      features: { ...DEFAULT_FEATURES },
      schemaVersion: 1,
      isPreview: true,
    },
  };
}

/**
 * Resolves a local developer dummy-data preview (`/dev/preview/[slug]`) directly from
 * the template registry without requiring catalog database rows.
 */
export function resolveDevPreview(
  slug: string,
  options: PreviewResolveOptions = {}
): PreviewResolution | null {
  const config = getTemplateConfig(slug);
  if (!config) {
    return null;
  }

  return {
    slug,
    templateName: config.name,
    props: {
      data: config.dummyData,
      activeSections: { ...config.defaultSections },
      guestName: normalizeGuestParam(options.guestParam),
      features: { ...DEFAULT_FEATURES },
      schemaVersion: 1,
      isPreview: true,
    },
  };
}

export interface DraftPreviewResolveOptions {
  token?: string | string[];
  sessionUserId?: string | null;
  guestParam?: string | string[];
  app?: AdansApp;
  platformOrigin?: string;
  fetchSnapshot?: typeof fetch;
  tokenSecret?: string;
  nowMs?: number;
}

export type DraftPreviewResolution =
  | {
      ok: true;
      slug: string;
      templateName: string;
      invitation: Invitation;
      props: InvitationTemplateProps;
    }
  | {
      ok: false;
      status: 401 | 403 | 404;
      reason: "missing_auth" | "invalid_token" | "forbidden" | "not_found";
      message: string;
    };

function normalizeSingleParam(raw?: string | string[]): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = first?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

async function fetchDraftSnapshotFromPlatform(
  invitationId: string,
  token: string,
  platformOrigin: string,
  fetchImpl: typeof fetch
): Promise<
  | { status: 200; invitation: Invitation }
  | { status: 401 | 403 | 404 }
> {
  try {
    const base = platformOrigin.replace(/\/$/, "");
    const url = `${base}/api/invitations/${encodeURIComponent(invitationId)}/preview-snapshot?token=${encodeURIComponent(token)}`;
    const response = await fetchImpl(url, { cache: "no-store" });
    if (response.status === 401) return { status: 401 };
    if (response.status === 403) return { status: 403 };
    if (!response.ok) return { status: 404 };

    const body = (await response.json()) as { invitation?: Invitation };
    if (!body?.invitation) {
      return { status: 404 };
    }
    return { status: 200, invitation: body.invitation };
  } catch {
    return { status: 404 };
  }
}

/**
 * Resolves a private draft preview (`/preview/draft/[id]`) using an HMAC preview token
 * bound to `invitationId` or an authenticated owner session, without exposing any Subdomain.
 */
export async function resolveDraftPreview(
  invitationId: string,
  options: DraftPreviewResolveOptions = {}
): Promise<DraftPreviewResolution> {
  const token = normalizeSingleParam(options.token);
  let actorUserId: string | null = null;

  if (token) {
    const payload = verifyDraftPreviewToken(token, invitationId, {
      secret: options.tokenSecret,
      nowMs: options.nowMs,
    });
    if (!payload) {
      return {
        ok: false,
        status: 401,
        reason: "invalid_token",
        message:
          "Token preview draft tidak valid, kedaluwarsa, atau tidak cocok dengan undangan ini.",
      };
    }
    actorUserId = payload.userId;
  } else if (options.sessionUserId) {
    actorUserId = options.sessionUserId;
  } else {
    return {
      ok: false,
      status: 401,
      reason: "missing_auth",
      message:
        "Preview draft bersifat privat. Silakan buka tautan preview dari dashboard Anda.",
    };
  }

  const app = options.app ?? getAdansApp();
  let invitation: Invitation | null = null;

  try {
    invitation = await app.invitations.getOwnedInvitationForPreview(
      actorUserId,
      invitationId
    );
  } catch (error) {
    if (error instanceof InvitationDomainError) {
      if (error.code === "FORBIDDEN") {
        return {
          ok: false,
          status: 403,
          reason: "forbidden",
          message: "Anda tidak memiliki izin untuk mengakses draft undangan ini.",
        };
      }

      if (error.code === "NOT_FOUND") {
        const canFetchFromPlatform =
          !hasSupabaseAdminEnv() && Boolean(token);
        if (canFetchFromPlatform && token) {
          const platformOrigin =
            options.platformOrigin ??
            process.env.CORE_PLATFORM_URL?.trim() ??
            process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim() ??
            "http://localhost:3000";
          const fetchImpl = options.fetchSnapshot ?? globalThis.fetch;
          const remote = await fetchDraftSnapshotFromPlatform(
            invitationId,
            token,
            platformOrigin,
            fetchImpl
          );
          if (remote.status === 200) {
            invitation = remote.invitation;
          } else if (remote.status === 401) {
            return {
              ok: false,
              status: 401,
              reason: "invalid_token",
              message:
                "Token preview draft tidak valid atau sudah kedaluwarsa.",
            };
          } else if (remote.status === 403) {
            return {
              ok: false,
              status: 403,
              reason: "forbidden",
              message:
                "Anda tidak memiliki izin untuk mengakses draft undangan ini.",
            };
          } else {
            return {
              ok: false,
              status: 404,
              reason: "not_found",
              message: "Draft undangan tidak ditemukan.",
            };
          }
        } else {
          return {
            ok: false,
            status: 404,
            reason: "not_found",
            message: "Draft undangan tidak ditemukan.",
          };
        }
      }
    } else {
      throw error;
    }
  }

  if (!invitation) {
    return {
      ok: false,
      status: 404,
      reason: "not_found",
      message: "Draft undangan tidak ditemukan.",
    };
  }

  const config = getTemplateConfig(invitation.templateSlug);
  if (!config) {
    return {
      ok: false,
      status: 404,
      reason: "not_found",
      message: "Template undangan tidak ditemukan.",
    };
  }

  const product = await app.catalog.getProductBySlug(invitation.templateSlug);

  return {
    ok: true,
    slug: invitation.templateSlug,
    templateName: product?.name ?? config.name,
    invitation,
    props: {
      data: invitation.contentData,
      activeSections: invitation.activeSections,
      guestName: normalizeGuestParam(options.guestParam),
      features: invitation.features,
      invitationId: invitation.id,
      schemaVersion: invitation.schemaVersion,
      isPreview: true,
    },
  };
}
