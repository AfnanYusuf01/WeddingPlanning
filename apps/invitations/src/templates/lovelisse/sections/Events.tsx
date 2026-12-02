"use client";

import { sanitizeHttpUrl, type InvitationEvent } from "@adans/shared";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import {
  computeCountdown,
  formatIndonesianDate,
  type CountdownParts,
} from "@/lib/template-helpers";

interface EventsSectionProps {
  events: InvitationEvent[];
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
      className="border-t border-[#E5D5CB] bg-[#F3EAE5]/80 px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D4E4D]">
          Save The Date
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C1E1E]">
          Rangkaian Acara
        </h2>
      </div>

      {primaryDate ? (
        <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-[#E5D5CB] bg-white p-3.5 text-center shadow-xs">
          <div>
            <div className="font-serif text-2xl font-semibold text-[#7D4E4D] tabular-nums">
              {countdown ? countdown.days : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E5352]">
              Hari
            </div>
          </div>
          <div className="border-x border-[#E5D5CB]">
            <div className="font-serif text-2xl font-semibold text-[#7D4E4D] tabular-nums">
              {countdown ? countdown.hours : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E5352]">
              Jam
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-[#7D4E4D] tabular-nums">
              {countdown ? countdown.minutes : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#6E5352]">
              Menit
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {events.map((event) => (
          <article
            key={event.id}
            className="rounded-3xl border border-[#E5D5CB] bg-white p-5 text-left shadow-xs"
          >
            <h3 className="font-serif text-2xl font-semibold text-[#2C1E1E]">
              {event.title}
            </h3>
            <div className="mt-3 space-y-2 text-xs text-[#6E5352]">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-[#7D4E4D]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatIndonesianDate(event.date)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-[#7D4E4D]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7D4E4D]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-[#2C1E1E]">
                    {event.venueName}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#6E5352]">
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
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#7D4E4D] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D4E4D] transition-colors hover:bg-[#7D4E4D] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D4E4D] focus-visible:ring-offset-2"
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
