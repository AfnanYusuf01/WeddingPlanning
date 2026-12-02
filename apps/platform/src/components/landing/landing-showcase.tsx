"use client";

import type { Product } from "@adans/shared";
import { useMemo, useState } from "react";
import { DashboardTour } from "./dashboard-tour";
import { FaqAndFooter } from "./faq-and-footer";
import { HeroShowcase } from "./hero-showcase";
import { PillNavbar } from "./pill-navbar";
import { PreviewModal } from "./preview-modal";
import { PricingCalculator } from "./pricing-calculator";
import { TemplateCatalog } from "./template-catalog";
import { TemplateSpotlight } from "./template-spotlight";

export interface LandingShowcaseProps {
  templates: Product[];
  addons: Product[];
  invitationsBaseUrl: string;
}

export function LandingShowcase({
  templates,
  addons,
  invitationsBaseUrl,
}: LandingShowcaseProps) {
  const defaultPreviewSlug = templates[0]?.slug ?? "modern-minimal";
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);
  const [selectedTemplateSlug, setSelectedTemplateSlug] =
    useState<string>(defaultPreviewSlug);

  const previewTemplate = useMemo(() => {
    if (!previewSlug) {
      return null;
    }
    return (
      templates.find((item) => item.slug === previewSlug) ?? {
        slug: previewSlug,
        name: "Modern Minimal",
      }
    );
  }, [templates, previewSlug]);

  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-[#0E0F0C]">
      <PillNavbar />
      <main>
        <HeroShowcase
          defaultPreviewSlug={defaultPreviewSlug}
          onOpenPreview={(slug) => setPreviewSlug(slug)}
        />
        <TemplateSpotlight
          templates={templates}
          onOpenPreview={(slug) => setPreviewSlug(slug)}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
        />
        <TemplateCatalog
          templates={templates}
          onOpenPreview={(slug) => setPreviewSlug(slug)}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
        />
        <DashboardTour />
        <PricingCalculator
          templates={templates}
          addons={addons}
          selectedTemplateSlug={selectedTemplateSlug}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
        />
        <FaqAndFooter />
      </main>
      <PreviewModal
        template={previewTemplate}
        invitationsBaseUrl={invitationsBaseUrl}
        onClose={() => setPreviewSlug(null)}
      />
    </div>
  );
}
