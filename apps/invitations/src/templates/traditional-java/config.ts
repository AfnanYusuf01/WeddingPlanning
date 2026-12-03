import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const traditionalJavaDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/canon-senja.wav",
  coverImageUrl: "/images/cover-classic.svg",
};

export const traditionalJavaConfig: TemplateConfig = {
  slug: "traditional-java",
  name: "Traditional Java",
  category: "vintage",
  tagline: "Kraton Sogan & Wayang Gunungan",
  defaultPrice: 139000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: traditionalJavaDummyData,
};
