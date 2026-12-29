import {
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type InvitationData,
} from "@adans/shared";
import type { TemplateConfig } from "../modern-minimal/config";

export const lovelisseDummyData: InvitationData = {
  ...DUMMY_INVITATION_DATA,
  groom: {
    ...DUMMY_INVITATION_DATA.groom,
    fullName: "Reyhan Putra Pratama, S.T.",
    nickName: "Reyhan",
    fatherName: "Bpk. H. Ahmad Hidayat",
    motherName: "Ibu Hj. Ratna Kusuma",
    instagram: "reyhan.pratama",
  },
  bride: {
    ...DUMMY_INVITATION_DATA.bride,
    fullName: "Rahayu Ningrum, S.Psi.",
    nickName: "Rahayu",
    fatherName: "Bpk. Drs. Suryo Wibowo",
    motherName: "Ibu Dra. Endang Lestari",
    instagram: "rahayu.ningrum",
  },
  musicUrl: "/audio/taman-botani.wav",
  coverImageUrl: "/images/invitations-3d/lovelisse.jpg",
};

export const lovelisseConfig: TemplateConfig = {
  slug: "lovelisse",
  name: "Lovelisse",
  category: "botanical",
  tagline: "Romantic Pearl & Rosewood",
  defaultPrice: 139000,
  defaultSections: DEFAULT_SECTIONS,
  dummyData: lovelisseDummyData,
};
