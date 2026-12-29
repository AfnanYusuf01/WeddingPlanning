import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const romanticGothicDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/serenade-ivory.wav",
  coverImageUrl: "/images/invitations-3d/romantic-gothic.jpg",
};

export const romanticGothicConfig: TemplateConfig = {
  slug: "romantic-gothic",
  name: "Romantic Gothic",
  category: "minimalist",
  tagline: "Nocturnal Velvet & Crimson Cathedral",
  defaultPrice: 149000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: romanticGothicDummyData,
};
