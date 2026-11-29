"use client";

import { MessageCircle, SlidersHorizontal, Wallet } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "./section-header";

interface SectionToggleItem {
  key: string;
  label: string;
  ariaLabel: string;
  defaultEnabled: boolean;
}

const TOUR_SECTION_ITEMS: readonly SectionToggleItem[] = [
  {
    key: "quote",
    label: "Kutipan / Ayat",
    ariaLabel: "Toggle Kutipan / Ayat",
    defaultEnabled: true,
  },
  {
    key: "gallery",
    label: "Galeri Foto",
    ariaLabel: "Toggle Galeri Foto",
    defaultEnabled: true,
  },
  {
    key: "gifts",
    label: "Amplop Digital",
    ariaLabel: "Toggle Amplop Digital",
    defaultEnabled: false,
  },
  {
    key: "rsvp",
    label: "Buku Tamu & RSVP",
    ariaLabel: "Toggle Buku Tamu & RSVP",
    defaultEnabled: true,
  },
];

export function DashboardTour() {
  const [sections, setSections] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      TOUR_SECTION_ITEMS.map((item) => [item.key, item.defaultEnabled])
    )
  );

  const activeCount = Object.values(sections).filter(Boolean).length;

  function toggleSection(key: string, nextValue: boolean) {
    setSections((prev) => ({
      ...prev,
      [key]: nextValue,
    }));
  }

  return (
    <section
      id="dasbor"
      aria-label="Tur Dasbor Pengguna"
      className="border-y border-[#E7DFD5] bg-[#F4EDE4] px-4 py-10 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          eyebrow="Tur Dasbor Pengguna"
          icon={<SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />}
          title="Kelola konten, tamu WhatsApp, hingga budget dari satu dasbor."
          subtitle="Coba langsung interaksi editor modular, pengiriman link tamu personal, dan Wedding Budget Planner add-on."
        />

        <div className="mt-6 rounded-3xl border border-[#E7DFD5] bg-white p-4 shadow-[0_2px_8px_rgba(28,25,23,0.05)] sm:p-6">
          <Tabs defaultValue="sections">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DFD5] pb-3.5">
              <TabsList className="max-w-full rounded-2xl sm:rounded-full">
                <TabsTrigger value="sections">Toggle Section</TabsTrigger>
                <TabsTrigger value="guests">
                  Manajemen Tamu &amp; WA
                </TabsTrigger>
                <TabsTrigger value="budget">
                  Add-on: Budget Planner
                </TabsTrigger>
              </TabsList>

              <Badge variant="sage" className="tabular-nums">
                {activeCount} dari {TOUR_SECTION_ITEMS.length} section aktif
              </Badge>
            </div>

            <TabsContent value="sections">
              <p className="mb-3.5 text-[13px] text-[#57534E]">
                Tidak memakai amplop digital atau galeri prewedding? Matikan
                section kapan saja tanpa merusak tata letak template.
              </p>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {TOUR_SECTION_ITEMS.map((item) => {
                  const enabled = sections[item.key] ?? false;

                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E7DFD5] bg-[#FCF9F5] px-3.5 py-2.5"
                    >
                      <span className="text-[13px] font-semibold text-[#1C1917]">
                        {item.label}
                      </span>
                      <Switch
                        checked={enabled}
                        onCheckedChange={(checked) =>
                          toggleSection(item.key, checked)
                        }
                        aria-label={item.ariaLabel}
                        className={enabled ? "bg-[#2D5A47]" : undefined}
                      />
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="guests">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#E7DFD5] text-[11px] font-semibold tracking-wider text-[#57534E] uppercase">
                      <th className="px-3 py-2.5 whitespace-nowrap">
                        Nama Tamu
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap">
                        Link Personal (?to=)
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap">
                        Status Kunjungan
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[#E7DFD5]">
                      <td className="px-3 py-3 font-semibold whitespace-nowrap text-[#1C1917]">
                        Keluarga Bpk. Hendra
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap text-[#57534E]">
                        budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant="sage">Sudah Dibuka (2x)</Badge>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#2D5A47]">
                          <MessageCircle
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Kirim WA</span>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-3 font-semibold whitespace-nowrap text-[#1C1917]">
                        Siti Rahmawati &amp; Partner
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap text-[#57534E]">
                        budi-ani.adansorganizer.id/?to=siti-rahmawati
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant="gold">Belum Dibuka</Badge>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#2D5A47]">
                          <MessageCircle
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Kirim WA</span>
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="budget">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Wallet
                    className="h-3.5 w-3.5 text-[#2D5A47]"
                    aria-hidden="true"
                  />
                  <span>Sinkronisasi estimasi vs realisasi antar pasangan</span>
                </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  Total Aktual: Rp53.500.000
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#E7DFD5] text-[11px] font-semibold tracking-wider text-[#57534E] uppercase">
                      <th className="px-3 py-2.5 whitespace-nowrap">
                        Kategori
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap">
                        Estimasi
                      </th>
                      <th className="px-3 py-2.5 whitespace-nowrap">Aktual</th>
                      <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[#E7DFD5]">
                      <td className="px-3 py-3 font-medium whitespace-nowrap text-[#1C1917]">
                        Venue &amp; Gedung
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#57534E]">
                        Rp25.000.000
                      </td>
                      <td className="px-3 py-3 font-semibold whitespace-nowrap tabular-nums text-[#1C1917]">
                        Rp24.500.000
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant="sage">Lunas</Badge>
                      </td>
                    </tr>
                    <tr className="border-b border-[#E7DFD5]">
                      <td className="px-3 py-3 font-medium whitespace-nowrap text-[#1C1917]">
                        Katering (500 pax)
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#57534E]">
                        Rp35.000.000
                      </td>
                      <td className="px-3 py-3 font-semibold whitespace-nowrap tabular-nums text-[#1C1917]">
                        Rp15.000.000
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant="gold">DP 43%</Badge>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-3 font-medium whitespace-nowrap text-[#1C1917]">
                        Dokumentasi &amp; MUA
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#57534E]">
                        Rp14.000.000
                      </td>
                      <td className="px-3 py-3 font-semibold whitespace-nowrap tabular-nums text-[#1C1917]">
                        Rp14.000.000
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <Badge variant="sage">Lunas</Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  );
}
