import type { Guest, Rsvp } from "./types";

export const DEFAULT_WHATSAPP_TEMPLATE =
  "Assalamu'alaikum / Salam Sejahtera {nama_tamu},\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.\n\nInformasi lengkap & konfirmasi kehadiran:\n{link_undangan}\n\nMerupakan kehormatan bagi kami apabila berkenan hadir.";

export interface BuildShareMessageInput {
  templateText: string;
  guestName: string;
  invitationUrl: string;
  phoneNumber?: string | null;
}

export interface ShareMessageResult {
  message: string;
  whatsappUrl: string;
}

export interface GuestAnalyticsRow extends Guest {
  opened: boolean;
}

export interface AnalyticsSummary {
  totalVisits: number;
  totalGuests: number;
  uniqueGuestOpens: number;
  openRatePercentage: number;
  guests: GuestAnalyticsRow[];
}

export interface RsvpSummary {
  hadirCount: number;
  tidakHadirCount: number;
  raguCount: number;
  totalSubmissions: number;
  totalPax: number;
  visibleCount: number;
  hiddenCount: number;
  rsvps: Rsvp[];
}

export function normalizeWhatsAppPhone(
  phoneNumber?: string | null
): string | null {
  if (!phoneNumber) return null;
  const digits = phoneNumber.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

export function buildGuestInvitationUrl(input: {
  subdomain: string;
  guestSlug: string;
  rootDomain?: string;
  protocol?: "http" | "https";
}): string {
  const cleanSubdomain = input.subdomain.trim().toLowerCase();
  const cleanRoot = (input.rootDomain ?? "adansorganizer.id")
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .trim()
    .toLowerCase();
  const isLocal =
    cleanRoot.startsWith("localhost") ||
    cleanRoot.startsWith("lvh.me") ||
    cleanRoot.startsWith("127.0.0.1");
  const protocol = input.protocol ?? (isLocal ? "http" : "https");

  return `${protocol}://${cleanSubdomain}.${cleanRoot}/?to=${encodeURIComponent(input.guestSlug)}`;
}

export function buildShareMessage(
  input: BuildShareMessageInput
): ShareMessageResult {
  const baseTemplate = input.templateText.trim()
    ? input.templateText
    : DEFAULT_WHATSAPP_TEMPLATE;

  const message = baseTemplate
    .replaceAll("{nama_tamu}", input.guestName)
    .replaceAll("{link_undangan}", input.invitationUrl);

  const normalizedPhone = normalizeWhatsAppPhone(input.phoneNumber);
  const whatsappUrl = normalizedPhone
    ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  return { message, whatsappUrl };
}

export function computeRsvpSummary(rsvps: Rsvp[]): RsvpSummary {
  let hadirCount = 0;
  let tidakHadirCount = 0;
  let raguCount = 0;
  let totalPax = 0;
  let hiddenCount = 0;

  for (const item of rsvps) {
    if (item.attendance === "hadir") {
      hadirCount += 1;
      totalPax += item.pax;
    } else if (item.attendance === "tidak_hadir") {
      tidakHadirCount += 1;
    } else {
      raguCount += 1;
    }
    if (item.isHidden) {
      hiddenCount += 1;
    }
  }

  return {
    hadirCount,
    tidakHadirCount,
    raguCount,
    totalSubmissions: rsvps.length,
    totalPax,
    visibleCount: rsvps.length - hiddenCount,
    hiddenCount,
    rsvps,
  };
}
