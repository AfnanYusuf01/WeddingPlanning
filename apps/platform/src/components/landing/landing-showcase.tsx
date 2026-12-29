"use client";

import type { Product } from "@adans/shared";
import { useState } from "react";
import { DashboardTour } from "./dashboard-tour";
import { EditorialHero } from "./editorial-hero";
import { EditorialNavbar } from "./editorial-navbar";
import { FaqAndFooter } from "./faq-and-footer";
import { FeaturesShowcase } from "./features-showcase";
import { HowItWorks } from "./how-it-works";
import { InvitationShowcase } from "./invitation-showcase";
import { DEFAULT_WHATSAPP_NUMBER } from "./landing-data";
import { LoveStoryTimeline } from "./love-story-timeline";
import { PricingCalculator } from "./pricing-calculator";
import { TrustSection } from "./trust-section";
import { ValueProposition } from "./value-proposition";

export interface LandingShowcaseProps {
  templates: Product[];
  addons: Product[];
  invitationsBaseUrl?: string;
  whatsappNumber?: string;
}

export function LandingShowcase({
  templates,
  addons,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: LandingShowcaseProps) {
  const featuredTemplate = templates[0] ?? null;
  const defaultPreviewSlug = featuredTemplate?.slug ?? "modern-minimal";
  const [selectedTemplateSlug, setSelectedTemplateSlug] =
    useState<string>(defaultPreviewSlug);

  return (
    <div className="font-editorial min-h-dvh overflow-x-clip bg-[#F6F1E9] text-[#292421]">
      <EditorialNavbar />
      <main>
        <EditorialHero
          templates={templates}
          whatsappNumber={whatsappNumber}
        />
        <InvitationShowcase
          templates={templates}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
          whatsappNumber={whatsappNumber}
        />
        <LoveStoryTimeline />
        <ValueProposition />
        <FeaturesShowcase />
        <DashboardTour />
        <HowItWorks />
        <TrustSection
          templateCount={templates.length}
          whatsappNumber={whatsappNumber}
          defaultPreviewSlug={defaultPreviewSlug}
        />
        <PricingCalculator
          templates={templates}
          addons={addons}
          selectedTemplateSlug={selectedTemplateSlug}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
        />
        <FaqAndFooter whatsappNumber={whatsappNumber} />
      </main>
    </div>
  );
}
