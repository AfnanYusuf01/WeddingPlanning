"use client";

import {
  AtSign,
  CalendarHeart,
  CheckCircle2,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  RotateCcw,
  Send,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  type Indonesian3DConcept,
  type InvitationSectionKey,
  type WishEntry3D,
} from "./indonesian-3d-data";
import { ConceptCrestOrnament, ConceptDivider } from "./indonesian-3d-ornaments";

interface Invitation3DSectionsProps {
  concept: Indonesian3DConcept;
  onReplayOpening: () => void;
  setSectionRef: (key: InvitationSectionKey, node: HTMLElement | null) => void;
}

export function Invitation3DSections({
  concept,
  onReplayOpening,
  setSectionRef,
}: Invitation3DSectionsProps) {
  const { palette } = concept;
  const [wishes, setWishes] = useState<WishEntry3D[]>([
    ...concept.initialWishes,
  ]);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpStatus, setRsvpStatus] = useState<"hadir" | "berhalangan">("hadir");
  const [guestCount, setGuestCount] = useState("2");
  const [rsvpMessage, setRsvpMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleRsvpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = rsvpName.trim() || "Tamu Undangan";
    const cleanMsg =
      rsvpMessage.trim() ||
      (rsvpStatus === "hadir"
        ? "Selamat berbahagia! InsyaAllah hadir di hari spesial."
        : "Mohon maaf berhalangan hadir, doa terbaik untuk kedua mempelai.");

    const newWish: WishEntry3D = {
      id: `wish-live-${Date.now()}`,
      name: cleanName,
      status: rsvpStatus,
      message: cleanMsg,
      timeAgo: "Baru saja",
    };

    setWishes((prev) => [newWish, ...prev]);
    setSubmitted(true);
    setRsvpName("");
    setRsvpMessage("");
  }

  return (
    <div style={{ backgroundColor: palette.canvas, color: palette.ink }}>
      {/* 02. COVER PASANGAN — Full-Bleed Unobstructed 3D Architectural Stage */}
      <section
        ref={(node) => setSectionRef("cover", node)}
        data-inv-section="cover"
        className="relative flex min-h-[540px] flex-col items-center justify-between overflow-hidden px-5 py-9 text-center text-[#FBF7F0]"
      >
        <img
          src={concept.stageImage}
          width={756}
          height={1344}
          alt={concept.stageAlt}
          className={`absolute inset-0 h-full w-full object-cover ${concept.stageObjectPos}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[32%]"
          style={{
            background: `linear-gradient(180deg, ${palette.doorBg}B8 0%, transparent 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%]"
          style={{
            background: `linear-gradient(0deg, ${palette.doorBg}E8 0%, ${palette.doorBg}99 52%, transparent 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border"
          style={{ borderColor: `${palette.accentBright}55` }}
        />

        <div className="relative z-10 w-full pt-2">
          <p
            className="font-editorial text-[8px] font-semibold tracking-[0.26em] uppercase"
            style={{
              color: palette.accentBright,
              textShadow: "0 1px 8px rgba(0,0,0,0.7)",
            }}
          >
            {concept.kicker}
          </p>
        </div>

        <div className="relative z-10 mt-auto w-full pb-1">
          <ConceptCrestOrnament
            conceptId={concept.id}
            color={palette.accentBright}
            className="mx-auto h-8 w-11 drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]"
          />
          <p
            className="mt-2 font-editorial text-[8px] font-medium tracking-[0.24em] uppercase text-[#EFE4D5]"
            style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
          >
            Pernikahan Dari
          </p>
          <h4
            className="mt-1 font-serif text-[32px] leading-[1.03] font-medium italic text-[#FBF7F0]"
            style={{ textShadow: "0 3px 16px rgba(0,0,0,0.68)" }}
          >
            {concept.groom.nick} &amp; {concept.bride.nick}
          </h4>
          <ConceptDivider color={palette.accentBright} className="my-2.5" />
          <p
            className="font-lining font-editorial text-[9px] font-medium tracking-[0.18em] uppercase tabular-nums text-[#F4EADF]"
            style={{ textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}
          >
            {concept.dateDisplay} &middot; {concept.city}
          </p>
        </div>
      </section>

      {/* 03. HALAMAN PEMBUKA UNDANGAN */}
      <section
        ref={(node) => setSectionRef("pembuka", node)}
        data-inv-section="pembuka"
        className="border-t px-5 py-9 text-center"
        style={{
          backgroundColor: palette.surface,
          borderColor: `${palette.accent}35`,
        }}
      >
        <p
          className="font-editorial text-[8.5px] font-semibold tracking-[0.22em] uppercase"
          style={{ color: palette.accent }}
        >
          {concept.greetingHeader}
        </p>
        <ConceptDivider color={palette.accent} className="my-3" />
        <p
          className="font-serif text-[14.5px] leading-[1.6] italic"
          style={{ color: palette.ink }}
        >
          &ldquo;{concept.quoteText}&rdquo;
        </p>
        <p
          className="mt-2.5 font-editorial text-[9px] font-medium tracking-[0.18em] uppercase"
          style={{ color: palette.muted }}
        >
          &mdash; {concept.quoteSource}
        </p>
      </section>

      {/* 04. PROFIL PASANGAN */}
      <section
        ref={(node) => setSectionRef("pasangan", node)}
        data-inv-section="pasangan"
        className="border-t px-4 py-9 text-center"
        style={{
          backgroundColor: palette.canvas,
          borderColor: `${palette.accent}30`,
        }}
      >
        <p
          className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
          style={{ color: palette.accent }}
        >
          Mempelai Berbahagia
        </p>
        <div className="mt-4 space-y-3.5">
          {[concept.groom, concept.bride].map((person, idx) => (
            <div key={person.initials}>
              <div
                className="border px-3.5 py-4 shadow-[0_10px_24px_-18px_rgba(0,0,0,0.3)]"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: `${palette.accent}55`,
                }}
              >
                <div
                  className="mx-auto grid h-12 w-12 place-items-center rounded-full border font-serif text-[16px] font-medium italic"
                  style={{
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.accent,
                    color: palette.primary,
                  }}
                >
                  {person.initials}
                </div>
                <p
                  className="mt-2.5 font-serif text-[17px] leading-tight font-medium"
                  style={{ color: palette.ink }}
                >
                  {person.full}
                </p>
                <p
                  className="mt-1 font-editorial text-[9px] leading-relaxed"
                  style={{ color: palette.muted }}
                >
                  {person.role} dari
                  <br />
                  {person.parents}
                </p>
                <span
                  className="mt-2 inline-flex items-center gap-1 font-editorial text-[8.5px] font-medium"
                  style={{ color: palette.primary }}
                >
                  <AtSign className="h-2.5 w-2.5" aria-hidden="true" />
                  {person.instagram}
                </span>
              </div>
              {idx === 0 ? (
                <p
                  className="my-2 font-serif text-[22px] leading-none italic"
                  style={{ color: palette.accent }}
                >
                  &amp;
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* 05. LOVE STORY */}
      <section
        ref={(node) => setSectionRef("story", node)}
        data-inv-section="story"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.surface,
          borderColor: `${palette.accent}30`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.accent }}
          >
            Love Story
          </p>
          <h5
            className="mt-1 font-serif text-[22px] font-medium italic"
            style={{ color: palette.ink }}
          >
            Perjalanan Kami
          </h5>
        </div>

        <ol className="relative mt-5 space-y-4 pl-5">
          <span
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 left-[7px] w-px"
            style={{ backgroundColor: `${palette.accent}66` }}
          />
          {concept.story.map((item) => (
            <li key={item.year} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1 -left-[18px] h-2.5 w-2.5 rounded-full border"
                style={{
                  backgroundColor: palette.surface,
                  borderColor: palette.accent,
                }}
              />
              <p
                className="font-lining font-editorial text-[8.5px] font-bold tracking-[0.18em] uppercase tabular-nums"
                style={{ color: palette.accent }}
              >
                {item.year}
              </p>
              <p
                className="font-serif text-[14.5px] font-medium"
                style={{ color: palette.ink }}
              >
                {item.title}
              </p>
              <p
                className="mt-0.5 font-editorial text-[9.5px] leading-relaxed"
                style={{ color: palette.muted }}
              >
                {item.note}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* 06. DETAIL AKAD & RESEPSI */}
      <section
        ref={(node) => setSectionRef("acara", node)}
        data-inv-section="acara"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.surfaceAlt,
          borderColor: `${palette.accent}35`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.primary }}
          >
            Save The Date
          </p>
          <h5
            className="mt-1 font-serif text-[22px] font-medium"
            style={{ color: palette.ink }}
          >
            Akad &amp; Resepsi
          </h5>
        </div>

        {/* Countdown Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            { v: concept.countdown.days, l: "Hari" },
            { v: concept.countdown.hours, l: "Jam" },
            { v: concept.countdown.mins, l: "Menit" },
          ].map((unit) => (
            <div
              key={unit.l}
              className="border py-2"
              style={{
                backgroundColor: palette.primary,
                borderColor: `${palette.accentBright}55`,
                color: palette.canvas,
              }}
            >
              <p className="font-lining font-serif text-[18px] leading-none font-medium tabular-nums">
                {unit.v}
              </p>
              <p className="mt-1 font-editorial text-[7.5px] tracking-[0.16em] uppercase opacity-85">
                {unit.l}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-3">
          {concept.events.map((ev) => (
            <div
              key={ev.title}
              className="border px-3.5 py-3.5 text-center"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.accent}66`,
              }}
            >
              <CalendarHeart
                className="mx-auto h-4 w-4"
                style={{ color: palette.accent }}
                aria-hidden="true"
              />
              <p
                className="mt-1.5 font-serif text-[18px] font-medium"
                style={{ color: palette.ink }}
              >
                {ev.title}
              </p>
              <p
                className="font-lining mt-1 font-editorial text-[9.5px] font-semibold tabular-nums"
                style={{ color: palette.primary }}
              >
                {ev.date}
              </p>
              <p
                className="mt-0.5 inline-flex items-center gap-1 font-editorial text-[9px] tabular-nums"
                style={{ color: palette.muted }}
              >
                <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                {ev.time}
              </p>
              <p
                className="mt-1.5 font-editorial text-[9.5px] font-medium"
                style={{ color: palette.ink }}
              >
                {ev.venue}
              </p>
              <p
                className="mt-1 font-editorial text-[8px] tracking-[0.12em] uppercase"
                style={{ color: palette.muted }}
              >
                Dress code: {ev.dressCode}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 07. LOKASI & PETA */}
      <section
        ref={(node) => setSectionRef("lokasi", node)}
        data-inv-section="lokasi"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.canvas,
          borderColor: `${palette.accent}30`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.accent }}
          >
            Lokasi Acara
          </p>
          <h5
            className="mt-1 font-serif text-[20px] font-medium"
            style={{ color: palette.ink }}
          >
            {concept.location.venueName}
          </h5>
        </div>

        {/* Stylized Architectural Map Plate */}
        <div
          className="relative mt-4 h-28 overflow-hidden border"
          style={{
            backgroundColor: palette.surfaceAlt,
            borderColor: `${palette.accent}66`,
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 260 120"
            className="h-full w-full"
            fill="none"
          >
            <path d="M0 30 H260 M0 78 H260 M65 0 V120 M190 0 V120" stroke={palette.accent} strokeOpacity="0.28" strokeWidth="6" />
            <path d="M-10 95 Q110 70 270 18" stroke={palette.surface} strokeWidth="9" />
            <path d="M-10 95 Q110 70 270 18" stroke={palette.accent} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="130" cy="60" r="18" fill={palette.primary} fillOpacity="0.14" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="grid h-8 w-8 place-items-center rounded-full border shadow-md"
              style={{
                backgroundColor: palette.primary,
                borderColor: palette.accentBright,
                color: palette.canvas,
              }}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <span
            className="font-lining absolute right-2 bottom-1.5 px-1.5 py-0.5 font-editorial text-[7px] font-medium tabular-nums"
            style={{ backgroundColor: `${palette.surface}DF`, color: palette.muted }}
          >
            {concept.location.coordinates}
          </span>
        </div>

        <p
          className="mt-3 text-center font-editorial text-[9.5px] leading-relaxed"
          style={{ color: palette.muted }}
        >
          {concept.location.address}
        </p>

        <a
          href={concept.location.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 py-2 font-editorial text-[9.5px] font-semibold tracking-[0.14em] uppercase transition-opacity hover:opacity-90"
          style={{ backgroundColor: palette.primary, color: palette.canvas }}
        >
          <span>Buka Google Maps</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </section>

      {/* 08. GALERI FOTO */}
      <section
        ref={(node) => setSectionRef("galeri", node)}
        data-inv-section="galeri"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.surface,
          borderColor: `${palette.accent}30`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.accent }}
          >
            Galeri Momen
          </p>
          <h5
            className="mt-1 font-serif text-[21px] font-medium italic"
            style={{ color: palette.ink }}
          >
            Potret Hangat
          </h5>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {concept.gallery.map((photo) => (
            <div
              key={photo.src}
              className={`overflow-hidden border ${
                photo.span === "wide" ? "col-span-2 aspect-[16/10]" : "aspect-[3/4]"
              }`}
              style={{ borderColor: `${palette.accent}45` }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 09. RSVP INTERAKTIF */}
      <section
        ref={(node) => setSectionRef("rsvp", node)}
        data-inv-section="rsvp"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.surfaceAlt,
          borderColor: `${palette.accent}35`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.primary }}
          >
            Konfirmasi Kehadiran
          </p>
          <h5
            className="mt-1 font-serif text-[21px] font-medium"
            style={{ color: palette.ink }}
          >
            RSVP Tamu
          </h5>
        </div>

        <form onSubmit={handleRsvpSubmit} className="mt-4 space-y-2.5">
          <input
            id={`rsvp-name-${concept.id}`}
            name="guestName"
            type="text"
            value={rsvpName}
            onChange={(e) => {
              setRsvpName(e.target.value);
              if (submitted) setSubmitted(false);
            }}
            placeholder="Nama lengkap tamu"
            aria-label="Nama tamu preview RSVP"
            className="w-full border px-2.5 py-2 font-editorial text-[10px] outline-none"
            style={{
              backgroundColor: palette.surface,
              borderColor: `${palette.accent}66`,
              color: palette.ink,
            }}
          />

          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { value: "hadir", label: "Hadir" },
                { value: "berhalangan", label: "Berhalangan" },
              ] as const
            ).map((opt) => {
              const active = rsvpStatus === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRsvpStatus(opt.value)}
                  className="cursor-pointer border py-1.5 font-editorial text-[9.5px] font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? palette.primary : palette.surface,
                    borderColor: active ? palette.primary : `${palette.accent}55`,
                    color: active ? palette.canvas : palette.ink,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {rsvpStatus === "hadir" ? (
            <select
              id={`rsvp-count-${concept.id}`}
              name="guestCount"
              aria-label="Jumlah tamu"
              value={guestCount}
              onChange={(e) => setGuestCount(e.target.value)}
              className="w-full border px-2.5 py-2 font-editorial text-[10px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.accent}55`,
                color: palette.ink,
              }}
            >
              <option value="1">1 Tamu</option>
              <option value="2">2 Tamu</option>
              <option value="3">3 Tamu</option>
              <option value="4">4 Tamu</option>
            </select>
          ) : null}

          <textarea
            id={`rsvp-message-${concept.id}`}
            name="guestMessage"
            rows={2}
            value={rsvpMessage}
            onChange={(e) => setRsvpMessage(e.target.value)}
            placeholder="Tulis doa & ucapan untuk mempelai..."
            aria-label="Ucapan preview RSVP"
            className="w-full resize-none border px-2.5 py-2 font-editorial text-[10px] outline-none"
            style={{
              backgroundColor: palette.surface,
              borderColor: `${palette.accent}55`,
              color: palette.ink,
            }}
          />

          <button
            type="submit"
            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 py-2 font-editorial text-[9.5px] font-semibold tracking-[0.14em] uppercase"
            style={{ backgroundColor: palette.primary, color: palette.canvas }}
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            <span>Kirim Simulasi RSVP</span>
          </button>

          {submitted ? (
            <p
              role="status"
              className="flex items-center justify-center gap-1 pt-1 font-editorial text-[9px] font-medium"
              style={{ color: palette.primary }}
            >
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Ucapan masuk ke daftar Wedding Wishes di bawah.
            </p>
          ) : null}
        </form>
      </section>

      {/* 10. WEDDING WISHES */}
      <section
        ref={(node) => setSectionRef("wishes", node)}
        data-inv-section="wishes"
        className="border-t px-4 py-9"
        style={{
          backgroundColor: palette.canvas,
          borderColor: `${palette.accent}30`,
        }}
      >
        <div className="text-center">
          <p
            className="font-editorial text-[8.5px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: palette.accent }}
          >
            Wedding Wishes ({wishes.length})
          </p>
          <h5
            className="mt-1 font-serif text-[21px] font-medium italic"
            style={{ color: palette.ink }}
          >
            Doa &amp; Ucapan
          </h5>
        </div>

        <ul className="mt-4 space-y-2.5">
          {wishes.map((wish) => (
            <li
              key={wish.id}
              className="border p-3"
              style={{
                backgroundColor: palette.surface,
                borderColor: `${palette.accent}40`,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className="font-serif text-[13px] font-semibold"
                  style={{ color: palette.ink }}
                >
                  {wish.name}
                </p>
                <span
                  className="px-1.5 py-0.5 font-editorial text-[7px] font-semibold tracking-[0.08em] uppercase"
                  style={{
                    backgroundColor:
                      wish.status === "hadir" ? `${palette.primary}18` : `${palette.accent}22`,
                    color: palette.primary,
                  }}
                >
                  {wish.status === "hadir" ? "Hadir" : "Doa"}
                </span>
              </div>
              <p
                className="mt-1 font-editorial text-[9.5px] leading-relaxed"
                style={{ color: palette.muted }}
              >
                {wish.message}
              </p>
              <p
                className="mt-1.5 font-editorial text-[7.5px]"
                style={{ color: `${palette.muted}CC` }}
              >
                {wish.timeAgo}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* 11. CLOSING SECTION */}
      <section
        ref={(node) => setSectionRef("closing", node)}
        data-inv-section="closing"
        className="relative overflow-hidden border-t px-5 py-10 text-center"
        style={{
          backgroundColor: palette.primary,
          borderColor: `${palette.accentBright}55`,
          color: palette.canvas,
        }}
      >
        <ConceptCrestOrnament
          conceptId={concept.id}
          color={palette.accentBright}
          className="mx-auto h-9 w-12"
        />
        <p className="mt-3 font-editorial text-[9.5px] leading-[1.7] opacity-90">
          {concept.closingMessage}
        </p>
        <ConceptDivider color={palette.accentBright} className="my-4" />
        <p className="font-serif text-[26px] leading-none font-medium italic">
          {concept.groom.nick} &amp; {concept.bride.nick}
        </p>
        <p className="mt-1.5 inline-flex items-center gap-1 font-editorial text-[8px] tracking-[0.18em] uppercase opacity-80">
          <Heart className="h-2.5 w-2.5" fill="currentColor" aria-hidden="true" />
          Adans Organizer Preview
        </p>

        <button
          type="button"
          onClick={onReplayOpening}
          className="mt-6 inline-flex cursor-pointer items-center justify-center gap-1.5 border px-4 py-2 font-editorial text-[9px] font-medium tracking-[0.16em] uppercase transition-colors hover:bg-white/10"
          style={{ borderColor: `${palette.accentBright}99`, color: palette.canvas }}
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Putar Ulang Pembuka 3D</span>
        </button>
      </section>
    </div>
  );
}
