"use client";

import { MessageCircle, Wallet } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ScrollPerspectiveUnfurl } from "./motion-primitives";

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
  const [activeTab, setActiveTab] = useState("sections");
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
    <div
      id="dasbor"
      role="region"
      aria-label="Tur Dasbor Pengguna"
      className="mt-12 border-t border-[#E2C17A]/20 pt-10"
    >
      <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-editorial text-[10.5px] font-semibold tracking-[0.22em] text-[#E2C17A] uppercase">
            Coba Antarmuka Dasbor
          </p>
          <p className="mt-1 font-serif text-[26px] leading-tight font-medium text-[#FAF6EF] sm:text-[30px]">
            Atur section, link WhatsApp, hingga anggaran acara.
          </p>
        </div>
        <p className="max-w-[340px] font-editorial text-[12.5px] leading-relaxed text-[#CBD6E2]">
          Klik tab atau sakelar di bawah untuk mencoba cara kerja dasbor.
        </p>
      </div>

      <ScrollPerspectiveUnfurl fromRotateX={9} fromScale={0.93} fromY={32}>
      <div className="rounded-2xl border border-[#E2C17A]/22 bg-[#FCFBF7] p-5 text-[#292421] shadow-[0_24px_60px_-34px_rgba(0,0,0,0.45)] sm:p-7">
        <Tabs
          defaultValue="sections"
          value={activeTab}
          onValueChange={setActiveTab}
        >
          <div className="flex flex-col gap-3 border-b border-[#292421]/14 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="flex h-auto w-full flex-wrap gap-1 rounded-none border-[#292421]/14 bg-[#E9DFD2] p-1 sm:w-max sm:flex-nowrap">
              <TabsTrigger
                value="sections"
                className="flex-1 rounded-none px-3 py-2 font-editorial text-[12px] font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49] sm:flex-initial sm:text-[13px]"
              >
                Toggle Section
              </TabsTrigger>
              <TabsTrigger
                value="guests"
                className="flex-1 rounded-none px-3 py-2 font-editorial text-[12px] font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49] sm:flex-initial sm:text-[13px]"
              >
                Manajemen Tamu &amp; WA
              </TabsTrigger>
              <TabsTrigger
                value="budget"
                className="w-full rounded-none px-3 py-2 font-editorial text-[12px] font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49] sm:w-auto sm:text-[13px]"
              >
                Add-on: Budget Planner
              </TabsTrigger>
            </TabsList>

            {activeTab === "sections" ? (
              <span className="font-lining w-fit border border-[#292421]/15 bg-[#E9DFD2]/60 px-3 py-1 font-editorial text-[12px] font-medium text-[#292421] tabular-nums">
                {activeCount} dari {TOUR_SECTION_ITEMS.length} section aktif
              </span>
            ) : null}
          </div>

          <TabsContent value="sections">
            <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <p className="mb-4 font-editorial text-[13.5px] leading-relaxed text-[#655C54]">
                  Tidak memakai amplop digital atau foto prewedding? Nonaktifkan
                  bagian terkait dan susunan undangan menyesuaikan otomatis.
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {TOUR_SECTION_ITEMS.map((item) => {
                    const enabled = sections[item.key] ?? false;

                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 border border-[#292421]/14 bg-[#FFFFFF] px-4 py-3.5 transition-colors hover:border-[#743C49]/50"
                      >
                        <span className="font-editorial text-[13px] font-medium text-[#292421]">
                          {item.label}
                        </span>
                        <Switch
                          checked={enabled}
                          onCheckedChange={(checked) =>
                            toggleSection(item.key, checked)
                          }
                          aria-label={item.ariaLabel}
                          className={
                            enabled
                              ? "bg-[#743C49] focus-visible:ring-[#292421] [&>span]:bg-[#F6F1E9]"
                              : "bg-[#D5C9B9] focus-visible:ring-[#292421] [&>span]:bg-[#F6F1E9]"
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                aria-hidden="true"
                className="mx-auto w-full max-w-[300px] border border-[#292421]/20 bg-[#FFFFFF] p-4 shadow-sm"
              >
                <div className="mb-2.5 flex items-center justify-between border-b border-[#292421]/10 pb-2">
                  <span className="font-editorial text-[9.5px] font-medium tracking-[0.18em] text-[#655C54] uppercase">
                    Susunan Undangan
                  </span>
                  <span className="font-serif text-[12px] italic text-[#743C49]">
                    Live
                  </span>
                </div>
                <div className="space-y-1.5 text-center font-editorial text-[10px]">
                  <div className="border border-[#292421]/14 bg-[#F6F1E9] px-3 py-2">
                    <p className="font-serif text-[14px] text-[#292421]">
                      Sampul &middot; Acara &middot; Mempelai
                    </p>
                    <p className="text-[8.5px] tracking-[0.14em] text-[#655C54] uppercase">
                      Selalu tampil
                    </p>
                  </div>
                  {TOUR_SECTION_ITEMS.map((item) => {
                    const on = sections[item.key] ?? false;
                    return (
                      <div
                        key={item.key}
                        className={cn(
                          "border px-3 py-1.5 transition-all duration-200",
                          on
                            ? "border-[#B69A72]/55 bg-[#E9DFD2]/55 text-[#292421]"
                            : "border-dashed border-[#292421]/25 bg-transparent text-[#655C54] line-through"
                        )}
                      >
                        {item.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="guests">
            <div className="mt-4 mb-3 font-editorial text-[12.5px] text-[#655C54]">
              Contoh antarmuka daftar tamu (data ilustrasi)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-editorial text-[13px]">
                <thead>
                  <tr className="border-b border-[#292421]/16 text-[11px] font-medium tracking-[0.14em] text-[#655C54] uppercase">
                    <th className="px-3 py-2.5 whitespace-nowrap">Nama Tamu</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">
                      Link Personal (?to=)
                    </th>
                    <th className="px-3 py-2.5 whitespace-nowrap">
                      Status Kunjungan
                    </th>
                    <th className="px-3 py-2.5 whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292421]/10">
                  <tr>
                    <td className="px-3 py-3 font-medium whitespace-nowrap text-[#292421]">
                      Keluarga Bpk. Hendra
                    </td>
                    <td className="px-3 py-3 text-[12.5px] whitespace-nowrap text-[#655C54]">
                      budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-block border border-[#B69A72]/50 bg-[#E9DFD2] px-2.5 py-1 text-[11.5px] font-medium text-[#292421]">
                        Sudah Dibuka (2x)
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#743C49]">
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span>Kirim WA</span>
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-3 font-medium whitespace-nowrap text-[#292421]">
                      Siti Rahmawati &amp; Partner
                    </td>
                    <td className="px-3 py-3 text-[12.5px] whitespace-nowrap text-[#655C54]">
                      budi-ani.adansorganizer.id/?to=siti-rahmawati
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-block border border-[#292421]/15 bg-[#FFFFFF] px-2.5 py-1 text-[11.5px] font-medium text-[#655C54]">
                        Belum Dibuka
                      </span>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#743C49]">
                        <MessageCircle
                          className="h-3.5 w-3.5"
                          strokeWidth={1.6}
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
            <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-2 font-editorial text-[12.5px] text-[#655C54]">
              <span className="inline-flex items-center gap-1.5">
                <Wallet
                  className="h-3.5 w-3.5 text-[#743C49]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>
                  Ilustrasi Add-on Wedding Budget Planner (ekspor CSV)
                </span>
              </span>
              <span className="font-lining font-semibold text-[#292421] tabular-nums">
                Total Aktual: Rp53.500.000
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-editorial text-[13px]">
                <thead>
                  <tr className="border-b border-[#292421]/16 text-[11px] font-medium tracking-[0.14em] text-[#655C54] uppercase">
                    <th className="px-3 py-2.5 whitespace-nowrap">Kategori</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">Estimasi</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">Aktual</th>
                    <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292421]/10">
                  <tr>
                    <td className="px-3 py-3 font-medium whitespace-nowrap text-[#292421]">
                      Venue &amp; Gedung
                    </td>
                    <td className="font-lining px-3 py-3 whitespace-nowrap text-[#655C54] tabular-nums">
                      Rp25.000.000
                    </td>
                    <td className="font-lining px-3 py-3 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                      Rp24.500.000
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-block border border-[#B69A72]/50 bg-[#E9DFD2] px-2.5 py-1 text-[11.5px] font-medium text-[#292421]">
                        Lunas
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-3 font-medium whitespace-nowrap text-[#292421]">
                      Katering (500 pax)
                    </td>
                    <td className="font-lining px-3 py-3 whitespace-nowrap text-[#655C54] tabular-nums">
                      Rp35.000.000
                    </td>
                    <td className="font-lining px-3 py-3 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                      Rp15.000.000
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-block border border-[#743C49]/35 bg-[#743C49]/10 px-2.5 py-1 text-[11.5px] font-medium text-[#743C49]">
                        DP 43%
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-3 font-medium whitespace-nowrap text-[#292421]">
                      Dokumentasi &amp; MUA
                    </td>
                    <td className="font-lining px-3 py-3 whitespace-nowrap text-[#655C54] tabular-nums">
                      Rp14.000.000
                    </td>
                    <td className="font-lining px-3 py-3 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                      Rp14.000.000
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-block border border-[#B69A72]/50 bg-[#E9DFD2] px-2.5 py-1 text-[11.5px] font-medium text-[#292421]">
                        Lunas
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      </ScrollPerspectiveUnfurl>
    </div>
  );
}
