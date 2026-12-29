import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
  type SectionConfig,
} from "@adans/shared";

export interface TemplateConfig {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  defaultPrice: number;
  defaultSections: SectionConfig;
  dummyData: InvitationData;
}

export const modernMinimalConfig: TemplateConfig = {
  slug: "modern-minimal",
  name: "Modern Minimal",
  category: "minimalist",
  tagline: "Minimalist Editorial",
  defaultPrice: 99000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: {
    ...DUMMY_INVITATION_DATA,
    coverImageUrl: "/images/invitations-3d/modern-minimal.jpg",
  },
};
