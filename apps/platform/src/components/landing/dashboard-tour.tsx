"use client";

import { MessageCircle, Wallet } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  ScrollPerspectiveUnfurl,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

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
    <section
      id="dasbor"
      aria-label="Tur Dasbor Pengguna"
      className="overflow-x-clip bg-[#E2ECE5] text-[#14251D]"
    >
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-20 sm:px-8 sm:pt-22 sm:pb-26 lg:px-12 lg:pt-24 lg:pb-28">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[600px]">
            <p className="font-editorial text-[11px] font-semibold tracking-[0.26em] text-[#1A4B37] uppercase">
              06 &mdash; Pratinjau Dasbor
            </p>
            <h2 className="mt-3 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[50px]">
              <TextMaskReveal>
                <span>Kendalikan seluruh acara dari</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <em className="font-normal whitespace-nowrap text-[#143328] italic">
                  satu ruang tenang
                </em>
                .
              </TextMaskReveal>
            </h2>
          </div>
          <StaggerSlide delay={0.18}>
            <p className="max-w-[420px] font-editorial text-[14.5px] leading-[1.7] text-[#355043]">
              Coba langsung tombol section, lihat format tautan tamu WhatsApp,
              dan periksa simulasi tabel Wedding Budget Planner di bawah ini.
            </p>
          </StaggerSlide>
        </div>

        <ScrollPerspectiveUnfurl
          fromRotateX={10}
          fromScale={0.93}
          fromY={30}
          className="mt-12"
        >
        <div className="rounded-2xl border border-[#143328]/16 bg-[#FCFBF7] p-5 text-[#292421] shadow-[0_32px_70px_-38px_rgba(20,51,40,0.34)] sm:p-9">
          <Tabs
            defaultValue="sections"
            value={activeTab}
            onValueChange={setActiveTab}
          >
            <div className="flex flex-col gap-3 border-b border-[#292421]/14 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative -mx-1">
                <div className="overflow-x-auto px-1">
                  <TabsList className="flex w-max flex-nowrap rounded-none border-[#292421]/14 bg-[#E9DFD2] p-1 pr-6 sm:pr-1">
                    <TabsTrigger
                      value="sections"
                      className="rounded-none font-editorial font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49]"
                    >
                      Toggle Section
                    </TabsTrigger>
                    <TabsTrigger
                      value="guests"
                      className="rounded-none font-editorial font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49]"
                    >
                      Manajemen Tamu &amp; WA
                    </TabsTrigger>
                    <TabsTrigger
                      value="budget"
                      className="rounded-none font-editorial font-medium whitespace-nowrap text-[#655C54] hover:text-[#292421] aria-selected:bg-[#292421] aria-selected:text-[#F6F1E9] aria-selected:shadow-none focus-visible:ring-[#743C49]"
                    >
                      Add-on: Budget Planner
                    </TabsTrigger>
                  </TabsList>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F6F1E9] via-[#F6F1E9]/70 to-transparent sm:hidden"
                />
              </div>

              {activeTab === "sections" ? (
                <span className="font-lining w-fit border border-[#292421]/15 bg-[#E9DFD2]/60 px-3.5 py-1.5 font-editorial text-[12px] font-medium text-[#292421] tabular-nums">
                  {activeCount} dari {TOUR_SECTION_ITEMS.length} section aktif
                </span>
              ) : null}
            </div>

            <TabsContent value="sections">
              <div className="mt-5 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="mb-5 font-editorial text-[14px] leading-relaxed text-[#655C54]">
                    Tidak menggunakan amplop digital atau foto prewedding?
                    Nonaktifkan bagian terkait kapan saja dan pratinjau berikut
                    langsung menyesuaikan tata letaknya.
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {TOUR_SECTION_ITEMS.map((item) => {
                      const enabled = sections[item.key] ?? false;

                      return (
                        <div
                          key={item.key}
                          className="flex items-center justify-between gap-3 border border-[#292421]/14 bg-[#FFFFFF] px-4 py-4 transition-colors hover:border-[#743C49]/50"
                        >
                          <span className="font-editorial text-[13.5px] font-medium text-[#292421]">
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

                {/* Live Mini Invitation Structure Preview synced to switches */}
                <div
                  aria-hidden="true"
                  className="mx-auto w-full max-w-[300px] border border-[#292421]/20 bg-[#FFFFFF] p-4 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#292421]/10 pb-2">
                    <span className="font-editorial text-[9.5px] font-medium tracking-[0.18em] text-[#655C54] uppercase">
                      Susunan Undangan
                    </span>
                    <span className="font-serif text-[12px] italic text-[#743C49]">
                      Live
                    </span>
                  </div>
                  <div className="space-y-2 text-center font-editorial text-[10px]">
                    <div className="border border-[#292421]/14 bg-[#F6F1E9] px-3 py-2.5">
                      <p className="font-serif text-[15px] text-[#292421]">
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
                            "border px-3 py-2 transition-all duration-200",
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
                      <th className="px-3 py-3 whitespace-nowrap">Nama Tamu</th>
                      <th className="px-3 py-3 whitespace-nowrap">
                        Link Personal (?to=)
                      </th>
                      <th className="px-3 py-3 whitespace-nowrap">
                        Status Kunjungan
                      </th>
                      <th className="px-3 py-3 whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292421]/10">
                    <tr>
                      <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#292421]">
                        Keluarga Bpk. Hendra
                      </td>
                      <td className="px-3 py-3.5 text-[12.5px] whitespace-nowrap text-[#655C54]">
                        budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span className="inline-block border border-[#B69A72]/50 bg-[#E9DFD2] px-2.5 py-1 text-[11.5px] font-medium text-[#292421]">
                          Sudah Dibuka (2x)
                        </span>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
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
                      <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#292421]">
                        Siti Rahmawati &amp; Partner
                      </td>
                      <td className="px-3 py-3.5 text-[12.5px] whitespace-nowrap text-[#655C54]">
                        budi-ani.adansorganizer.id/?to=siti-rahmawati
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span className="inline-block border border-[#292421]/15 bg-[#FFFFFF] px-2.5 py-1 text-[11.5px] font-medium text-[#655C54]">
                          Belum Dibuka
                        </span>
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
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
                    Ilustrasi Add-on Wedding Budget Planner (tersimpan di akun
                    &amp; mendukung ekspor CSV)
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
                      <th className="px-3 py-3 whitespace-nowrap">Kategori</th>
                      <th className="px-3 py-3 whitespace-nowrap">Estimasi</th>
                      <th className="px-3 py-3 whitespace-nowrap">Aktual</th>
                      <th className="px-3 py-3 whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#292421]/10">
                    <tr>
                      <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#292421]">
                        Venue &amp; Gedung
                      </td>
                      <td className="font-lining px-3 py-3.5 whitespace-nowrap text-[#655C54] tabular-nums">
                        Rp25.000.000
                      </td>
                      <td className="font-lining px-3 py-3.5 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                        Rp24.500.000
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span className="inline-block border border-[#B69A72]/50 bg-[#E9DFD2] px-2.5 py-1 text-[11.5px] font-medium text-[#292421]">
                          Lunas
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#292421]">
                        Katering (500 pax)
                      </td>
                      <td className="font-lining px-3 py-3.5 whitespace-nowrap text-[#655C54] tabular-nums">
                        Rp35.000.000
                      </td>
                      <td className="font-lining px-3 py-3.5 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                        Rp15.000.000
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span className="inline-block border border-[#743C49]/35 bg-[#743C49]/10 px-2.5 py-1 text-[11.5px] font-medium text-[#743C49]">
                          DP 43%
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-3.5 font-medium whitespace-nowrap text-[#292421]">
                        Dokumentasi &amp; MUA
                      </td>
                      <td className="font-lining px-3 py-3.5 whitespace-nowrap text-[#655C54] tabular-nums">
                        Rp14.000.000
                      </td>
                      <td className="font-lining px-3 py-3.5 font-medium whitespace-nowrap text-[#292421] tabular-nums">
                        Rp14.000.000
                      </td>
                      <td className="px-3 py-3.5 whitespace-nowrap">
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
    </section>
  );
}
