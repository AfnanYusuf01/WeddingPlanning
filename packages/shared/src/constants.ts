import type {
  CuratedMusicTrack,
  FeatureFlags,
  SectionConfig,
} from "./types";

export const RESERVED_SUBDOMAINS = [
  "www",
  "admin",
  "api",
  "app",
  "preview",
  "dev",
  "mail",
] as const;

export const MIN_SUBDOMAIN_LENGTH = 3;
export const MAX_SUBDOMAIN_LENGTH = 63;
export const MAX_GALLERY_PHOTOS = 12;

export const DEFAULT_SECTIONS: SectionConfig = {
  cover: true,
  quote: true,
  couple: true,
  events: true,
  gallery: true,
  gifts: true,
  rsvp: true,
};

export const DEFAULT_FEATURES: FeatureFlags = {
  remove_watermark: false,
};

export const DEFAULT_BUDGET_CATEGORIES = [
  "Venue",
  "Catering",
  "Decoration",
  "Attire/MUA",
  "Documentation",
  "Souvenir",
] as const;

export const CURATED_MUSIC_TRACKS: readonly CuratedMusicTrack[] = [
  {
    id: "none",
    title: "Tanpa Musik Latar",
    artist: "Hening",
    mood: "Silent",
    url: null,
    durationLabel: "00:00",
  },
  {
    id: "serenade-ivory",
    title: "Serenade Ivory",
    artist: "Adans Studio Ensemble",
    mood: "Minimalist Piano",
    url: "/audio/serenade-ivory.wav",
    durationLabel: "00:08",
  },
  {
    id: "canon-senja",
    title: "Canon Senja",
    artist: "Adans Studio Ensemble",
    mood: "Warm Acoustic",
    url: "/audio/canon-senja.wav",
    durationLabel: "00:08",
  },
  {
    id: "taman-botani",
    title: "Taman Botani",
    artist: "Adans Studio Ensemble",
    mood: "Soft Strings",
    url: "/audio/taman-botani.wav",
    durationLabel: "00:08",
  },
];
