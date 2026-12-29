"use client";

import {
  BarChart3,
  Clock,
  Gift,
  Globe,
  Images,
  MapPin,
  MessageSquareHeart,
  Music2,
  Send,
  SlidersHorizontal,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  ScrollMaskMorph,
  ScrollScenePlane,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";

const VERIFIED_FEATURES: ReadonlyArray<{
  icon: typeof MessageSquareHeart;
  title: string;
  description: ReactNode;
}> = [
  {
    icon: MessageSquareHeart,
    title: "RSVP & Buku Tamu",
    description:
      "Tamu mengonfirmasi kehadiran beserta jumlah orang dan doa restu. Dilengkapi moderasi untuk menyembunyikan ucapan spam.",
  },
  {
    icon: Clock,
    title: "Hitung Mundur Hari H",
    description:
      "Timer countdown otomatis menyesuaikan tanggal akad atau resepsi yang kalian masukkan di editor.",
  },
  {
    icon: MapPin,
    title: "Integrasi Google Maps",
    description:
      "Sertakan nama lokasi, alamat lengkap, dan tautan Google Maps langsung agar tamu mudah menemukan titik acara.",
  },
  {
    icon: Images,
    title: "Galeri Foto Prewedding",
    description:
      "Unggah hingga 12 foto yang terkompresi rapi agar tetap cepat dibuka. Tanpa foto? Bagian ini dapat dimatikan kapan saja.",
  },
  {
    icon: Music2,
    title: "Musik Latar Kurasi",
    description:
      "Pilihan instrumental lembut bawaan (Serenade Ivory, Canon Senja, Taman Botani) dengan tombol putar dan jeda bagi tamu.",
  },
  {
    icon: Gift,
    title: "Amplop Digital",
    description:
      "Tampilkan beberapa nomor rekening bank dengan tombol salin satu klik dan konfirmasi teks otomatis.",
  },
  {
    icon: Send,
    title: "Link Tamu & WhatsApp",
    description: (
      <>
        Tambah nama tamu satuan atau bulk paste, lalu bagikan tautan{" "}
        <span className="whitespace-nowrap font-medium text-[#292421]">
          ?to=nama-tamu
        </span>{" "}
        lengkap dengan format pesan WhatsApp.
      </>
    ),
  },
  {
    icon: BarChart3,
    title: "Analitik Kunjungan Tamu",
    description:
      "Pantau total kunjungan, jumlah tamu unik yang sudah membuka undangan, serta waktu kunjungan terakhir.",
  },
  {
    icon: Globe,
    title: "Subdomain Pribadi",
    description:
      "Alamat unik nama-kalian.adansorganizer.id yang aktif segera setelah pembayaran Midtrans terkonfirmasi.",
  },
  {
    icon: SlidersHorizontal,
    title: "Toggle Section Modular",
    description:
      "Nyalakan atau matikan bagian Kutipan, Galeri, Amplop Digital, atau RSVP sesuai kebutuhan acara tanpa merusak tata letak.",
  },
];

export function FeaturesShowcase() {
  return (
    <section
      id="fitur"
      aria-label="Fitur dan Manfaat Undangan"
      className="overflow-x-clip bg-[#152232] text-[#F6F2EB]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-26 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-16">
          {/* Asymmetric Sticky Left Editorial Column with morphing stationery photo */}
          <div className="lg:sticky lg:top-28">
            <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E2C17A] uppercase">
              05 &mdash; Fitur Lengkap
            </p>
            <h2 className="mt-3 font-serif text-[40px] leading-[1.02] font-medium tracking-[-0.02em] sm:text-[54px]">
              <TextMaskReveal>
                <span>Seluruh detail penting,</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <span>
                  dalam{" "}
                  <em className="font-normal whitespace-nowrap text-[#E2C17A] italic">
                    satu tautan
                  </em>
                  .
                </span>
              </TextMaskReveal>
            </h2>

            <div className="mt-6 flex items-end gap-5 border-t border-[#E2C17A]/22 pt-5">
              <ScrollScenePlane yRange={[14, -18]} rotateRange={[-2, 2]}>
                <p className="font-lining font-serif text-[64px] leading-none font-medium text-[#E2C17A] italic tabular-nums">
                  10
                </p>
              </ScrollScenePlane>
              <p className="max-w-[260px] pb-1 font-editorial text-[13.5px] leading-relaxed text-[#CBD6E2]">
                Fitur inti langsung aktif di seluruh tema tanpa paket berjenjang
                atau biaya tambahan.
              </p>
            </div>

            <div className="mt-7 hidden overflow-hidden rounded-2xl border border-[#E2C17A]/32 bg-[#101B29] p-2 lg:block">
              <ScrollMaskMorph
                fromClip="inset(10% 10% 10% 10% round 16px)"
                toClip="inset(0% 0% 0% 0% round 12px)"
                imageScale={[1.15, 1.0]}
                className="rounded-xl"
              >
                <img
                  src="/images/landing/hero-stationery.jpg"
                  width={864}
                  height={1152}
                  loading="lazy"
                  alt="Undangan kertas katun dengan pita batik sogan, melati segar, dan anggrek bulan putih"
                  className="aspect-[4/3] w-full rounded-xl object-cover object-center"
                />
              </ScrollMaskMorph>
            </div>
          </div>

          {/* Right Scrolling Asymmetric Two-Column Feature Journal */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {VERIFIED_FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              const colShift = idx % 2 === 1 ? [22, -16] : [-10, 12];
              return (
                <ScrollScenePlane
                  key={feature.title}
                  yRange={colShift as [number, number]}
                  className="h-full"
                >
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E2C17A]/22 bg-[#1C2D42] p-6 transition-colors duration-300 hover:border-[#E2C17A]/65 hover:bg-[#22364F]">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="grid h-10 w-10 place-items-center rounded-full border border-[#E2C17A]/40 bg-[#152232] text-[#E2C17A]">
                          <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
                        </span>
                        <span className="font-lining font-editorial text-[10px] font-medium tracking-[0.18em] text-[#B8C7D6] tabular-nums">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="mt-5 font-serif text-[24px] leading-snug font-medium text-[#FAF6EF]">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="mt-3 font-editorial text-[13px] leading-[1.66] text-[#CBD6E2] [&_span]:text-[#E2C17A]">
                      {feature.description}
                    </p>
                  </div>
                </ScrollScenePlane>
              );
            })}
          </div>
        </div>
      </div>

      <SectionCurveDivider
        variant="arch"
        topColor="#152232"
        fillColor="#E2ECE5"
        strokeColor="rgba(226,193,122,0.34)"
      />
    </section>
  );
}
