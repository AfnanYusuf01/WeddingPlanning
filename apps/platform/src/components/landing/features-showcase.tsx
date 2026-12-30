"use client";

import {
  ArrowUpRight,
  BarChart3,
  Check,
  Clock,
  Gift,
  Globe,
  Images,
  MapPin,
  MessageSquareHeart,
  Minus,
  Music2,
  Send,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardTour } from "./dashboard-tour";
import {
  ScrollDepthReveal,
  ScrollGeometricDial,
  ScrollScenePlane,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";

const CORE_BENEFITS = [
  {
    title: "Draft & preview gratis",
    body: "Uji tampilan asli dengan data Anda sebelum membayar.",
  },
  {
    title: "Tanpa batas kuota tamu",
    body: "Satu tautan untuk ratusan tamu, tanpa biaya per nama.",
  },
  {
    title: "Revisi mandiri kapan saja",
    body: "Ubah jadwal, lokasi, atau rekening langsung dari dasbor.",
  },
  {
    title: "Tersedia Jasa Terima Beres",
    body: "Sibuk? Tim admin siap mengisikan seluruh data via WA.",
  },
] as const;

const VERIFIED_FEATURES: ReadonlyArray<{
  icon: typeof MessageSquareHeart;
  title: string;
  description: ReactNode;
}> = [
  {
    icon: MessageSquareHeart,
    title: "RSVP & Buku Tamu",
    description:
      "Konfirmasi hadir, jumlah tamu, doa restu, dan moderasi ucapan spam.",
  },
  {
    icon: Clock,
    title: "Hitung Mundur Hari H",
    description:
      "Countdown otomatis mengikuti tanggal akad atau resepsi di editor.",
  },
  {
    icon: MapPin,
    title: "Integrasi Google Maps",
    description:
      "Alamat lengkap dan tombol navigasi langsung ke lokasi acara.",
  },
  {
    icon: Images,
    title: "Galeri Foto Prewedding",
    description:
      "Hingga 12 foto terkompresi rapi — bisa dimatikan jika tanpa foto.",
  },
  {
    icon: Music2,
    title: "Musik Latar Kurasi",
    description:
      "Pilihan instrumental lembut bawaan dengan tombol putar dan jeda.",
  },
  {
    icon: Gift,
    title: "Amplop Digital",
    description:
      "Daftar rekening bank dengan salin satu klik dan konfirmasi teks.",
  },
  {
    icon: Send,
    title: "Link Tamu & WhatsApp",
    description: (
      <>
        Tautan personal{" "}
        <span className="whitespace-nowrap font-medium text-[#E2C17A]">
          ?to=nama-tamu
        </span>{" "}
        siap kirim dengan template pesan WA.
      </>
    ),
  },
  {
    icon: BarChart3,
    title: "Analitik Kunjungan",
    description:
      "Pantau total klik, tamu unik, serta waktu kunjungan terakhir.",
  },
  {
    icon: Globe,
    title: "Subdomain Pribadi",
    description:
      "Alamat nama-kalian.adansorganizer.id aktif instan usai bayar.",
  },
  {
    icon: SlidersHorizontal,
    title: "Toggle Section Modular",
    description:
      "Nyalakan atau matikan Galeri, Kutipan, Amplop, atau RSVP sesuai acara.",
  },
];

export function FeaturesShowcase() {
  return (
    <section
      id="fitur"
      aria-label="Fitur dan Manfaat Undangan"
      className="scroll-mt-20 overflow-x-clip bg-[#152232] text-[#F6F2EB]"
    >
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-16 sm:px-8 sm:pt-22 sm:pb-20 lg:px-12 lg:pt-24 lg:pb-22">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-14">
          {/* Left column: headline + 4 honest differentiators + compact comparison */}
          <div className="relative lg:sticky lg:top-28">
            <ScrollGeometricDial
              color="rgba(226,193,122,0.34)"
              size={64}
              turns={120}
              className="absolute -top-6 right-0 hidden sm:block"
            />
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E2C17A] uppercase">
              03 &mdash; Fitur &amp; Keunggulan
            </p>
            <h2 className="mt-3 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[50px]">
              <TextMaskReveal>
                <span>Hemat dari cetak fisik,</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <span>
                  lengkap dalam{" "}
                  <em className="font-normal whitespace-nowrap text-[#E2C17A] italic">
                    satu tautan
                  </em>
                  .
                </span>
              </TextMaskReveal>
            </h2>

            <ul className="mt-7 divide-y divide-[#E2C17A]/16 border-y border-[#E2C17A]/16">
              {CORE_BENEFITS.map((item, idx) => (
                <ScrollScenePlane
                  key={item.title}
                  xRange={[idx % 2 === 0 ? -12 : 12, 0]}
                  offset={["start 96%", "start 68%"]}
                >
                  <li className="flex items-start gap-3 py-3.5">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#E2C17A]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-editorial text-[14px] font-semibold text-[#FAF6EF]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 font-editorial text-[12.5px] leading-relaxed text-[#CBD6E2]">
                        {item.body}
                      </p>
                    </div>
                  </li>
                </ScrollScenePlane>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[#E2C17A]/22 bg-[#E2C17A]/16 text-[12px]">
              <div className="bg-[#111C2A] p-4">
                <p className="font-editorial text-[10px] font-semibold tracking-[0.16em] text-[#9FB0C2] uppercase">
                  Vendor Manual
                </p>
                <p className="mt-2 flex items-start gap-1.5 font-editorial text-[#CBD6E2]">
                  <Minus className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Bayar dulu baru lihat hasil</span>
                </p>
              </div>
              <div className="bg-[#1C2E42] p-4">
                <p className="font-editorial text-[10px] font-semibold tracking-[0.16em] text-[#E2C17A] uppercase">
                  Adans Organizer
                </p>
                <p className="mt-2 flex items-start gap-1.5 font-editorial text-[#FAF6EF]">
                  <Check
                    className="mt-0.5 h-3 w-3 shrink-0 text-[#E2C17A]"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>Draft gratis &amp; revisi instan</span>
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 border-b border-[#E2C17A] pb-1 font-editorial text-[13px] font-medium text-[#E2C17A] transition-colors hover:border-[#FAF6EF] hover:text-[#FAF6EF]"
              >
                <span>Mulai susun draft gratis</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right column: compact scannable 10-feature grid with opposing scroll parallax */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {VERIFIED_FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              const isRight = idx % 2 === 1;
              return (
                <ScrollDepthReveal
                  key={feature.title}
                  yFrom={isRight ? 40 : 22}
                  xFrom={isRight ? 18 : -18}
                  scaleFrom={0.94}
                  minOpacity={0.5}
                  className="h-full"
                >
                  <ScrollScenePlane
                    yRange={isRight ? [16, -16] : [-10, 12]}
                    className="h-full"
                  >
                    <div className="flex h-full items-start gap-4 rounded-xl border border-[#E2C17A]/20 bg-[#1C2D42] p-5 transition-colors duration-200 hover:border-[#E2C17A]/55 hover:bg-[#22364F]">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#E2C17A]/38 bg-[#152232] text-[#E2C17A]">
                        <Icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-serif text-[21px] leading-snug font-medium text-[#FAF6EF]">
                          {feature.title}
                        </h3>
                        <p className="mt-1 font-editorial text-[12.5px] leading-[1.6] text-[#CBD6E2]">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </ScrollScenePlane>
                </ScrollDepthReveal>
              );
            })}
          </div>
        </div>

        {/* Embedded interactive dashboard mini-tour (no separate full section bloat) */}
        <DashboardTour />
      </div>

      <SectionCurveDivider
        variant="arch"
        topColor="#152232"
        fillColor="#F4E4CE"
        strokeColor="rgba(226,193,122,0.34)"
      />
    </section>
  );
}
