"use client";

import type { Product } from "@adans/shared";
import { useState } from "react";
import { EditorialHero } from "./editorial-hero";
import { EditorialNavbar } from "./editorial-navbar";
import { FaqAndFooter } from "./faq-and-footer";
import { FeaturesShowcase } from "./features-showcase";
import { HowItWorks } from "./how-it-works";
import { InvitationScrollCinema } from "./invitation-scroll-cinema";
import { InvitationShowcase } from "./invitation-showcase";
import { DEFAULT_WHATSAPP_NUMBER } from "./landing-data";
import { PricingCalculator } from "./pricing-calculator";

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
        <InvitationScrollCinema
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
          whatsappNumber={whatsappNumber}
        />
        <InvitationShowcase
          templates={templates}
          onSelectTemplate={(slug) => setSelectedTemplateSlug(slug)}
          whatsappNumber={whatsappNumber}
        />
        <FeaturesShowcase />
        <HowItWorks whatsappNumber={whatsappNumber} />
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
