import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const classicPaperDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/canon-senja.wav",
  coverImageUrl: "/images/invitations-3d/classic-paper.jpg",
};

export const classicPaperConfig: TemplateConfig = {
  slug: "classic-paper",
  name: "Classic Paper",
  category: "vintage",
  tagline: "Vintage Deckle-Edge",
  defaultPrice: 129000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: classicPaperDummyData,
};
