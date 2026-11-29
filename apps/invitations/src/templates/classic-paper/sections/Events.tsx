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
      className="border-t border-[#D8C7AE] bg-[#F4ECE0] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
          Save The Date
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A3728]">
          Rangkaian Acara
        </h2>
      </div>

      {primaryDate ? (
        <div className="mt-6 grid grid-cols-3 gap-2 border border-[#C9B292] bg-[#FAF5EC] p-3 text-center">
          <div>
            <div className="font-serif text-2xl font-semibold text-[#4A3728] tabular-nums">
              {countdown ? countdown.days : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#8B5A2B]">
              Hari
            </div>
          </div>
          <div className="border-x border-[#D8C7AE]">
            <div className="font-serif text-2xl font-semibold text-[#4A3728] tabular-nums">
              {countdown ? countdown.hours : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#8B5A2B]">
              Jam
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-[#4A3728] tabular-nums">
              {countdown ? countdown.minutes : "--"}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#8B5A2B]">
              Menit
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {events.map((event) => (
          <article
            key={event.id}
            className="border border-[#C9B292] bg-[#FAF5EC] p-5 text-left shadow-xs"
          >
            <h3 className="font-serif text-2xl font-semibold text-[#4A3728]">
              {event.title}
            </h3>
            <div className="mt-3 space-y-2 text-xs text-[#624B38]">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-[#8B5A2B]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatIndonesianDate(event.date)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-[#8B5A2B]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B5A2B]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-[#4A3728]">
                    {event.venueName}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#624B38]">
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
                  className="mt-4 inline-flex items-center gap-1.5 border border-[#8B5A2B] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A3728] transition-colors hover:bg-[#8B5A2B] hover:text-[#FAF5EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B] focus-visible:ring-offset-2"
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
