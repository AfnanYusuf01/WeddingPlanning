"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  Clock,
  FileSpreadsheet,
  HeartHandshake,
  Lock,
  MessageCircle,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WiseScrollReveal } from "@/components/ui/wise-3d-motion";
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

const JOURNEY_STEPS = [
  {
    num: "01",
    title: "Pilih Template",
    desc: "Preview interaktif Mobile & Desktop tanpa perlu daftar dulu.",
  },
  {
    num: "02",
    title: "Isi Draft Gratis",
    desc: "Lengkapi data mempelai, jadwal acara, & galeri foto.",
  },
  {
    num: "03",
    title: "Klaim Subdomain",
    desc: "Cek ketersediaan alamat impian secara real-time.",
  },
  {
    num: "04",
    title: "Aktivasi Midtrans",
    desc: "Bayar via QRIS, VA, atau E-Wallet — langsung aktif 1 tahun.",
  },
  {
    num: "05",
    title: "Sebar WA & Pantau",
    desc: "Bagikan link personal ?to= dan pantau RSVP serta budget.",
  },
] as const;

export function DashboardTour() {
  const reduceMotion = useReducedMotion();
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
      className="relative isolate overflow-hidden bg-white px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <WiseScrollReveal>
          <SectionHeader
            align="center"
            eyebrow="Tur Dasbor Pengguna"
            icon={
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            }
            title={
              <>
                Pantau semuanya dari{" "}
                <span className="inline-block rounded-xl bg-[#9FE870] px-2.5 py-0.5 text-[#163300]">
                  satu dasbor
                </span>
                .
              </>
            }
            subtitle="Coba langsung interaksi editor modular, pengiriman link tamu WhatsApp personal, dan Wedding Budget Planner add-on."
          />
        </WiseScrollReveal>

        {/* Wise 5-Step Journey Strip */}
        <ol className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {JOURNEY_STEPS.map((step) => (
            <motion.li
              key={step.num}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="rounded-3xl border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0] p-4"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#163300] text-xs font-extrabold text-[#9FE870] tabular-nums">
                {step.num}
              </span>
              <strong className="mt-3 block text-[14px] font-extrabold text-[#0E0F0C]">
                {step.title}
              </strong>
              <span className="mt-1 block text-xs leading-relaxed text-[#3B4238]">
                {step.desc}
              </span>
            </motion.li>
          ))}
        </ol>

        {/* Interactive Sage Mist Console Card */}
        <div className="mt-8 rounded-[32px] border border-[rgba(14,15,12,0.14)] bg-[#E8EBE6] p-5 shadow-[0_24px_48px_-28px_rgba(14,15,12,0.18)] sm:p-8">
          <div className="rounded-[24px] border border-[rgba(14,15,12,0.1)] bg-white p-5 sm:p-6">
            <Tabs defaultValue="sections">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(14,15,12,0.1)] pb-4">
                <TabsList className="max-w-full rounded-2xl bg-[#E8EBE6] p-1 sm:rounded-full">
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
                <p className="mb-4 text-[13.5px] text-[#3B4238]">
                  Tidak memakai amplop digital atau galeri prewedding? Matikan
                  section kapan saja tanpa merusak tata letak template.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {TOUR_SECTION_ITEMS.map((item) => {
                    const enabled = sections[item.key] ?? false;

                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[rgba(14,15,12,0.12)] bg-[#F2F5F0] px-4 py-3 transition-colors hover:border-[#163300]/40"
                      >
                        <span className="text-[13px] font-bold text-[#0E0F0C]">
                          {item.label}
                        </span>
                        <Switch
                          checked={enabled}
                          onCheckedChange={(checked) =>
                            toggleSection(item.key, checked)
                          }
                          aria-label={item.ariaLabel}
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
                      <tr className="border-b border-[rgba(14,15,12,0.12)] text-[11px] font-extrabold tracking-wider text-[#3B4238] uppercase">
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
                      <tr className="border-b border-[rgba(14,15,12,0.08)]">
                        <td className="px-3 py-3 font-bold whitespace-nowrap text-[#0E0F0C]">
                          Keluarga Bpk. Hendra
                        </td>
                        <td className="px-3 py-3 text-xs whitespace-nowrap text-[#3B4238]">
                          budi-ani.adansorganizer.id/?to=keluarga-bpk-hendra
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Badge variant="blush">Sudah Dibuka (2x)</Badge>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#163300]">
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Kirim WA</span>
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3 py-3 font-bold whitespace-nowrap text-[#0E0F0C]">
                          Siti Rahmawati &amp; Partner
                        </td>
                        <td className="px-3 py-3 text-xs whitespace-nowrap text-[#3B4238]">
                          budi-ani.adansorganizer.id/?to=siti-rahmawati
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Badge variant="gold">Belum Dibuka</Badge>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#163300]">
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
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#3B4238]">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Wallet
                      className="h-3.5 w-3.5 text-[#163300]"
                      aria-hidden="true"
                    />
                    <span>Sinkronisasi estimasi vs realisasi antar pasangan</span>
                  </span>
                  <span className="font-extrabold text-[#0E0F0C] tabular-nums">
                    Total Aktual: Rp53.500.000
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[rgba(14,15,12,0.12)] text-[11px] font-extrabold tracking-wider text-[#3B4238] uppercase">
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
                      <tr className="border-b border-[rgba(14,15,12,0.08)]">
                        <td className="px-3 py-3 font-semibold whitespace-nowrap text-[#0E0F0C]">
                          Venue &amp; Gedung
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#3B4238]">
                          Rp25.000.000
                        </td>
                        <td className="px-3 py-3 font-bold whitespace-nowrap tabular-nums text-[#0E0F0C]">
                          Rp24.500.000
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Badge variant="blush">Lunas</Badge>
                        </td>
                      </tr>
                      <tr className="border-b border-[rgba(14,15,12,0.08)]">
                        <td className="px-3 py-3 font-semibold whitespace-nowrap text-[#0E0F0C]">
                          Katering (500 pax)
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#3B4238]">
                          Rp35.000.000
                        </td>
                        <td className="px-3 py-3 font-bold whitespace-nowrap tabular-nums text-[#0E0F0C]">
                          Rp15.000.000
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Badge variant="gold">DP 43%</Badge>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3 py-3 font-semibold whitespace-nowrap text-[#0E0F0C]">
                          Dokumentasi &amp; MUA
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap tabular-nums text-[#3B4238]">
                          Rp14.000.000
                        </td>
                        <td className="px-3 py-3 font-bold whitespace-nowrap tabular-nums text-[#0E0F0C]">
                          Rp14.000.000
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <Badge variant="blush">Lunas</Badge>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Wise Bento Feature Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-6">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold text-[#0E0F0C]">
              Estetika Template Terjaga
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B4238]">
              Warna, tipografi, dan animasi 3D terkunci rapi sesuai kurasi
              sehingga konten pasangan tetap terlihat harmonis.
            </p>
          </div>

          <div className="rounded-3xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-6">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold text-[#0E0F0C]">
              Analitik Kunjungan Real-Time
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B4238]">
              Pantau persentase tamu yang sudah membuka link undangan beserta
              waktu terakhir dibuka dari HP maupun desktop.
            </p>
          </div>

          <div className="rounded-3xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-6">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold text-[#0E0F0C]">
              Budget Planner + Ekspor CSV
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B4238]">
              Catat estimasi vendor, biaya aktual, dan progres DP/Lunas
              langsung di dasbor dan ekspor ke spreadsheet kapan saja.
            </p>
          </div>

          <div className="rounded-3xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-6">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold text-[#0E0F0C]">
              Link Personal WhatsApp 1-Klik
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B4238]">
              Tambahkan tamu satuan atau bulk paste lalu kirim pesan template
              dengan variabel nama tamu dan link unik otomatis.
            </p>
          </div>

          <div className="rounded-3xl border border-[rgba(14,15,12,0.1)] bg-[#F2F5F0] p-6">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold text-[#0E0F0C]">
              Draft Gratis Sebelum Bayar
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#3B4238]">
              Susun isi undangan, uji section, dan lihat Private Preview lebih
              dulu sebelum mengaktifkan subdomain lewat Midtrans.
            </p>
          </div>

          <div className="rounded-3xl border border-[#9FE870] bg-[#9FE870] p-6 text-[#163300]">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-[#163300] text-[#9FE870]">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="text-[15.5px] font-extrabold">
              Siap Dibantu Terima Beres
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#163300]/90">
              Sedang sibuk menjelang hari H? Tambah Add-on Terima Beres agar
              tim admin membantu pengisian data dan daftar tamu Anda.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
