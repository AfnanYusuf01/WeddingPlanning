import {
  rsvpInputSchema,
  type InvitationTemplateProps,
  type RsvpAttendance,
} from "@adans/shared";

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
}

export interface PreviewWish {
  id: string;
  guestName: string;
  attendance: RsvpAttendance;
  pax: number;
  message: string;
}

export const ATTENDANCE_LABELS: Record<RsvpAttendance, string> = {
  hadir: "Hadir",
  tidak_hadir: "Berhalangan",
  ragu: "Masih Ragu",
};

export const INITIAL_PREVIEW_WISHES: PreviewWish[] = [
  {
    id: "seed-wish-1",
    guestName: "Siti Rahmawati",
    attendance: "hadir",
    pax: 2,
    message: "Semoga menjadi keluarga sakinah, mawaddah, warahmah.",
  },
];

export function formatIndonesianDate(isoDate?: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function computeCountdown(targetDateStr: string): CountdownParts {
  const targetMs = new Date(`${targetDateStr}T08:00:00`).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0 };
  }
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes };
}

export function resolveNextSectionHref(props: InvitationTemplateProps): string {
  const { activeSections, data } = props;
  if (activeSections.quote && data.quote?.text) return "#quote-section";
  if (activeSections.couple) return "#couple-section";
  if (activeSections.events) return "#events-section";
  if (activeSections.gallery && data.gallery.length > 0) return "#gallery-section";
  if (activeSections.gifts && data.gifts.length > 0) return "#gifts-section";
  if (activeSections.rsvp) return "#rsvp-section";
  return "#top";
}

export function getCoupleInitials(
  groomNickName: string,
  brideNickName: string
): string {
  const groomInitial = groomNickName.trim().charAt(0).toUpperCase() || "G";
  const brideInitial = brideNickName.trim().charAt(0).toUpperCase() || "B";
  return `${groomInitial} & ${brideInitial}`;
}

export function parseRsvpSubmission(input: {
  guestName: string;
  attendance: RsvpAttendance;
  pax: number;
  message: string;
}):
  | { success: true; wish: PreviewWish }
  | { success: false; errorMessage: string } {
  const parsed = rsvpInputSchema.safeParse({
    guestName: input.guestName,
    attendance: input.attendance,
    pax: input.attendance === "tidak_hadir" ? 0 : input.pax,
    message: input.message.trim() || undefined,
  });

  if (!parsed.success) {
    return {
      success: false,
      errorMessage:
        parsed.error.issues[0]?.message ?? "Mohon lengkapi data konfirmasi.",
    };
  }

  return {
    success: true,
    wish: {
      id: `wish-${Date.now()}`,
      guestName: parsed.data.guestName,
      attendance: parsed.data.attendance,
      pax: parsed.data.pax,
      message:
        parsed.data.message ??
        "Terima kasih telah mengundang kami di hari istimewa ini.",
    },
  };
}
