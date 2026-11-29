"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { getDynamicTemplate } from "@/templates/registry";

interface InvitationPreviewRendererProps {
  slug: string;
  templateProps: InvitationTemplateProps;
}

export function InvitationPreviewRenderer({
  slug,
  templateProps,
}: InvitationPreviewRendererProps) {
  const TemplateComponent = getDynamicTemplate(slug);
  if (!TemplateComponent) {
    return null;
  }

  return <TemplateComponent {...templateProps} />;
}
