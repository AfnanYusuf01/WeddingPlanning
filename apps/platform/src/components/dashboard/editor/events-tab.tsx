"use client";

import type { InvitationData, InvitationEvent } from "@adans/shared";
import { CalendarPlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FieldGroup, TEXTAREA_CLASSES } from "./field-group";

interface EventsTabProps {
  data: InvitationData;
  onChange: (next: InvitationData) => void;
}

export function EventsTab({ data, onChange }: EventsTabProps) {
  function updateEvent(index: number, patch: Partial<InvitationEvent>) {
    const nextEvents = data.events.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...data, events: nextEvents });
  }

  function addEvent() {
    const newEvent: InvitationEvent = {
      id: `acara-${Date.now()}-${data.events.length + 1}`,
      title: `Acara ${data.events.length + 1}`,
      date: data.events[0]?.date ?? "2026-12-20",
      startTime: "10:00 WIB",
      endTime: "12:00 WIB",
      venueName: "",
      address: "",
      mapsUrl: "",
    };
    onChange({ ...data, events: [...data.events, newEvent] });
  }

  function removeEvent(index: number) {
    if (data.events.length <= 1) return;
    onChange({
      ...data,
      events: data.events.filter((_, idx) => idx !== index),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#0E0F0C]">
            Rangkaian Acara &amp; Peta Lokasi
          </h2>
          <p className="text-xs text-[#3B4238]">
            Tambahkan jadwal Akad Nikah, Pemberkatan, Resepsi, atau Ngunduh
            Mantu beserta tautan Google Maps.
          </p>
        </div>

        <Button type="button" variant="outline" size="md" onClick={addEvent}>
          <CalendarPlus className="h-4 w-4 text-[#163300]" aria-hidden="true" />
          <span>Tambah Acara</span>
        </Button>
      </div>

      <div className="space-y-4">
        {data.events.map((event, index) => (
          <Card key={event.id}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
              <div>
                <CardTitle className="text-xl">
                  {event.title || `Acara ${index + 1}`}
                </CardTitle>
                <CardDescription>
                  Jadwal acara #{index + 1}
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={data.events.length <= 1}
                aria-label={`Hapus ${event.title || `Acara ${index + 1}`}`}
                onClick={() => removeEvent(index)}
              >
                <Trash2 className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                <span>Hapus</span>
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldGroup
                  htmlFor={`event-title-${index}`}
                  label="Nama Acara"
                >
                  <Input
                    id={`event-title-${index}`}
                    required
                    value={event.title}
                    onChange={(e) =>
                      updateEvent(index, { title: e.target.value })
                    }
                    placeholder="Contoh: Akad Nikah"
                  />
                </FieldGroup>

                <FieldGroup
                  htmlFor={`event-date-${index}`}
                  label="Tanggal Acara"
                >
                  <Input
                    id={`event-date-${index}`}
                    type="date"
                    required
                    value={event.date}
                    onChange={(e) =>
                      updateEvent(index, { date: e.target.value })
                    }
                  />
                </FieldGroup>

                <FieldGroup
                  htmlFor={`event-start-${index}`}
                  label="Waktu Mulai"
                >
                  <Input
                    id={`event-start-${index}`}
                    required
                    value={event.startTime}
                    onChange={(e) =>
                      updateEvent(index, { startTime: e.target.value })
                    }
                    placeholder="08:00 WIB"
                  />
                </FieldGroup>

                <FieldGroup
                  htmlFor={`event-end-${index}`}
                  label="Waktu Selesai (Opsional)"
                >
                  <Input
                    id={`event-end-${index}`}
                    value={event.endTime ?? ""}
                    onChange={(e) =>
                      updateEvent(index, {
                        endTime: e.target.value || undefined,
                      })
                    }
                    placeholder="10:00 WIB"
                  />
                </FieldGroup>
              </div>

              <FieldGroup
                htmlFor={`event-venue-${index}`}
                label="Nama Gedung / Lokasi"
              >
                <Input
                  id={`event-venue-${index}`}
                  required
                  value={event.venueName}
                  onChange={(e) =>
                    updateEvent(index, { venueName: e.target.value })
                  }
                  placeholder="Contoh: Glasshouse Kemang"
                />
              </FieldGroup>

              <FieldGroup
                htmlFor={`event-address-${index}`}
                label="Alamat Lengkap"
              >
                <textarea
                  id={`event-address-${index}`}
                  required
                  className={TEXTAREA_CLASSES}
                  value={event.address}
                  onChange={(e) =>
                    updateEvent(index, { address: e.target.value })
                  }
                  placeholder="Jl. Kemang Timur No. 45, Jakarta Selatan"
                />
              </FieldGroup>

              <FieldGroup
                htmlFor={`event-maps-${index}`}
                label="Tautan Google Maps (Opsional)"
              >
                <Input
                  id={`event-maps-${index}`}
                  type="url"
                  value={event.mapsUrl ?? ""}
                  onChange={(e) =>
                    updateEvent(index, {
                      mapsUrl: e.target.value || undefined,
                    })
                  }
                  placeholder="https://maps.google.com/?q=..."
                />
              </FieldGroup>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
