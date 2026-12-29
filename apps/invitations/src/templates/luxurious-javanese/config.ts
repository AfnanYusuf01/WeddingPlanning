import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const luxuriousJavaneseDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/serenade-ivory.wav",
  coverImageUrl: "/images/invitations-3d/luxurious-javanese.jpg",
};

export const luxuriousJavaneseConfig: TemplateConfig = {
  slug: "luxurious-javanese",
  name: "Luxurious Javanese",
  category: "vintage",
  tagline: "Royal Champagne Gold & Kraton Porcelain",
  defaultPrice: 159000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: luxuriousJavaneseDummyData,
};
