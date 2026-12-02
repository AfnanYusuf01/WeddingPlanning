"use client";

import { sanitizeHttpUrl, type InvitationEvent } from "@adans/shared";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import {
  computeCountdown,
  formatIndonesianDate,
  type CountdownParts,
} from "@/lib/template-helpers";
import { CrimsonRoseDivider } from "../ornaments";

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
      className="border-t border-[#382832] bg-[#1D181F] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D68F86]">
          Save The Date
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F4ECEB]">
          Rangkaian Acara
        </h2>
        <div className="mt-3">
          <CrimsonRoseDivider />
        </div>
      </div>

      {primaryDate ? (
        <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-[#523741] bg-[#261C24] p-3.5 text-center shadow-sm">
          <div>
            <div className="font-serif text-2xl font-semibold text-[#F4ECEB] tabular-nums">
              {countdown ? countdown.days : "--"}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D68F86]">
              Hari
            </div>
          </div>
          <div className="border-x border-[#45313B]">
            <div className="font-serif text-2xl font-semibold text-[#F4ECEB] tabular-nums">
              {countdown ? countdown.hours : "--"}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D68F86]">
              Jam
            </div>
          </div>
          <div>
            <div className="font-serif text-2xl font-semibold text-[#F4ECEB] tabular-nums">
              {countdown ? countdown.minutes : "--"}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D68F86]">
              Menit
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-4">
        {events.map((event) => (
          <article
            key={event.id}
            className="relative overflow-hidden rounded-t-3xl rounded-b-2xl border border-[#523741] bg-[#141115]/95 p-5 text-left shadow-sm"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#8B2635] via-[#D68F86] to-[#8B2635]"
            />
            <h3 className="font-serif text-2xl font-semibold text-[#F4ECEB]">
              {event.title}
            </h3>
            <div className="mt-3 space-y-2 text-xs text-[#C4B2B0]">
              <div className="flex items-center gap-2">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-[#D68F86]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatIndonesianDate(event.date)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-[#D68F86]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {event.startTime}
                  {event.endTime ? ` – ${event.endTime}` : ""}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D68F86]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-[#F4ECEB]">
                    {event.venueName}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#C4B2B0]">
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
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#D68F86]/65 bg-[#261C24] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4ECEB] transition-colors hover:bg-[#8B2635] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141115]"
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
