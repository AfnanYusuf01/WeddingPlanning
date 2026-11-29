"use client";

import { sanitizeHttpUrl, type InvitationEvent } from "@adans/shared";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";

interface EventsSectionProps {
  events: InvitationEvent[];
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
}

function formatEventDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function computeCountdown(targetDateStr: string): CountdownParts {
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

export function EventsSection({ events }: EventsSectionProps) {
  const primaryDate = events[0]?.date ?? "";
  const [countdown, setCountdown] = useState<CountdownParts | null>(null);

  useEffect(() => {
    if (!primaryDate) return;
    setCountdown(computeCountdown(primaryDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(primaryDate));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [primaryDate]);

  return (
    <section
      id="events-section"
      aria-label="Rangkaian Acara"
      className="border-t border-zinc-200 bg-zinc-50/70 px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
          Save The Date
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Rangkaian Acara
        </h2>
      </div>

      {primaryDate ? (
        <div className="mt-6 grid grid-cols-3 gap-2 border border-zinc-200 bg-white p-3 text-center">
          <div>
            <div className="font-serif text-2xl font-semibold text-zinc-900 tabular-nums">
              {countdown ? countdown.days : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Hari
            </div>
          </div>
          <div className="border-x border-zinc-200">
            <div className="font-serif text-2xl font-semibold text-zinc-900 tabular-nums">
              {countdown ? countdown.hours : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Jam
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-zinc-900 tabular-nums">
              {countdown ? countdown.minutes : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Menit
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {events.map((event) => (
          <article
            key={event.id}
            className="border border-zinc-200 bg-white p-5 text-left"
          >
            <h3 className="font-serif text-2xl font-semibold text-zinc-900">
              {event.title}
            </h3>
            <div className="mt-3 space-y-2 text-xs text-zinc-600">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatEventDate(event.date)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-zinc-800">
                    {event.venueName}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-zinc-600">
                    {event.address}
                  </p>
                </div>
              </div>
            </div>

            {(() => {
              const safeMapsUrl = sanitizeHttpUrl(event.mapsUrl);
              if (!safeMapsUrl) return null;
              return (
                <a
                  href={safeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 border border-zinc-300 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:border-zinc-900 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Buka Peta Lokasi</span>
                </a>
              );
            })()}
          </article>
        ))}
      </div>
    </section>
  );
}
