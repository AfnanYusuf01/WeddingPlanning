import { getAdansApp } from "@adans/core";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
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
