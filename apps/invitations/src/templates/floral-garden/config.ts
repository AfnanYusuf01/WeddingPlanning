import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const floralGardenDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/taman-botani.wav",
  coverImageUrl: "/images/invitations-3d/tropical-garden.jpg",
};

export const floralGardenConfig: TemplateConfig = {
  slug: "floral-garden",
  name: "Floral Garden",
  category: "botanical",
  tagline: "Romantic Botanical",
  defaultPrice: 119000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: floralGardenDummyData,
};
