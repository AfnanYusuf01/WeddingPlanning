import {
  rsvpInputSchema,
  type InvitationTemplateProps,
  type Rsvp,
  type RsvpAttendance,
} from "@adans/shared";
import { useState, type FormEvent } from "react";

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

export function mapRsvpToDisplayWish(rsvp: Rsvp): PreviewWish {
  return {
    id: rsvp.id,
    guestName: rsvp.guestName,
    attendance: rsvp.attendance,
    pax: rsvp.pax,
    message:
      rsvp.message?.trim() ||
      "Terima kasih telah mengundang kami di hari istimewa ini.",
  };
}

export function useInvitationRsvp(options: {
  defaultGuestName?: string;
  invitationId?: string;
  initialRsvps?: Rsvp[];
  isPreview?: boolean;
}) {
  const isLivePersisted = !options.isPreview && Boolean(options.invitationId);
  const [guestName, setGuestName] = useState(options.defaultGuestName ?? "");
  const [attendance, setAttendance] = useState<RsvpAttendance>("hadir");
  const [pax, setPax] = useState(1);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [wishes, setWishes] = useState<PreviewWish[]>(() => {
    if (!isLivePersisted && options.initialRsvps === undefined) {
      return INITIAL_PREVIEW_WISHES;
    }
    return (options.initialRsvps ?? [])
      .filter((item) => !item.isHidden)
      .map(mapRsvpToDisplayWish);
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSubmittedNote(null);

    const parsed = parseRsvpSubmission({
      guestName,
      attendance,
      pax,
      message,
    });

    if (!parsed.success) {
      setErrorMessage(parsed.errorMessage);
      return;
    }

    if (!isLivePersisted || !options.invitationId) {
      setWishes((prev) => [parsed.wish, ...prev]);
      setSubmittedNote("Konfirmasi tercatat dalam mode preview.");
      setMessage("");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invitationId: options.invitationId,
          guestName: parsed.wish.guestName,
          attendance: parsed.wish.attendance,
          pax: parsed.wish.pax,
          message: message.trim() || undefined,
        }),
      });
      const json = (await response.json()) as {
        rsvp?: Rsvp;
        error?: string;
      };

      if (!response.ok || !json.rsvp) {
        setErrorMessage(
          json.error ?? "Gagal mengirim konfirmasi kehadiran. Silakan coba lagi."
        );
        return;
      }

      const persistedWish = mapRsvpToDisplayWish(json.rsvp);
      setWishes((prev) => [
        persistedWish,
        ...prev.filter((item) => item.id !== persistedWish.id),
      ]);
      setSubmittedNote("Terima kasih, konfirmasi kehadiran Anda telah tersimpan.");
      setMessage("");
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mengirim konfirmasi.");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    guestName,
    setGuestName,
    attendance,
    setAttendance,
    pax,
    setPax,
    message,
    setMessage,
    submitting,
    errorMessage,
    submittedNote,
    wishes,
    handleSubmit,
  };
}
