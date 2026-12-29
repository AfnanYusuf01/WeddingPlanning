import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const seriKesumaDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  musicUrl: "/audio/taman-botani.wav",
  coverImageUrl: "/images/invitations-3d/nusantara-heritage.jpg",
};

export const seriKesumaConfig: TemplateConfig = {
  slug: "seri-kesuma",
  name: "Seri Kesuma",
  category: "vintage",
  tagline: "Nusantara Terracotta & Songket Emas",
  defaultPrice: 149000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: seriKesumaDummyData,
};
