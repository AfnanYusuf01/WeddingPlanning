"use client";

import { ArrowUpRight, Check, Minus } from "lucide-react";
import Link from "next/link";
import {
  RuleDraw,
  ScrollMaskMorph,
  ScrollScenePlane,
  SectionCurveDivider,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

const VALUE_POINTS = [
  {
    num: "01",
    title: "Coba penuh sebelum membayar",
    body: "Susun nama mempelai, jadwal acara, dan foto di ruang draft gratis. Uji hasil aslinya lewat Private Preview sebelum mengaktifkan subdomain.",
  },
  {
    num: "02",
    title: "Tanpa paket berjenjang atau batas tamu",
    body: "Tidak ada tier Basic, Premium, atau Luxury yang mengunci kuota tamu. Seluruh fitur inti langsung terbuka — add-on hanya dibeli bila perlu.",
  },
  {
    num: "03",
    title: "Revisi langsung tanpa antre chat",
    body: "Jadwal akad bergeser atau perlu mengganti rekening amplop? Perbarui sendiri dari dasbor kapan saja dan perubahan tayang otomatis tanpa biaya tambahan.",
  },
  {
    num: "04",
    title: "Tersedia pendampingan Jasa Terima Beres",
    body: "Sibuk menjelang hari pernikahan? Pilih add-on Terima Beres agar admin membantu pengisian data mempelai, jadwal, foto, dan daftar tamu via WhatsApp.",
  },
] as const;

export function ValueProposition() {
  return (
    <section
      id="keunggulan"
      aria-label="Keunggulan Adans Organizer"
      className="relative overflow-x-clip bg-[#6E3224] text-[#FAF3EA]"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-5 py-20 sm:px-8 sm:py-26 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16 lg:px-12 lg:py-28">
        {/* Left Still-Life Photography — Scroll-linked Cameo-to-Arch Morph + Foreground Plaque */}
        <div className="relative mx-auto w-full max-w-[440px] pb-10 lg:mx-0 lg:max-w-none">
          <figure className="relative">
            <div className="overflow-hidden rounded-t-[200px] border-2 border-[#E7C882]/55 bg-[#4C2017] p-2 shadow-[0_34px_70px_-34px_rgba(0,0,0,0.65)]">
              <div className="overflow-hidden rounded-t-[190px]">
                <ScrollMaskMorph
                  fromClip="inset(18% 16% 12% 16% round 190px 190px 16px 16px)"
                  toClip="inset(0% 0% 0% 0% round 0px 0px 0px 0px)"
                  imageScale={[1.18, 1]}
                >
                  <img
                    src="/images/landing/editorial-story.jpg"
                    width={864}
                    height={1152}
                    alt="Buket pengantin Indonesia berisi melati, anggrek bulan putih, dan mawar gading di atas kursi kayu jati ukir berbalut kain songket emas"
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover object-center"
                  />
                </ScrollMaskMorph>
              </div>
            </div>
            <ScrollScenePlane
              yRange={[34, -22]}
              className="absolute right-0 bottom-0 sm:-right-6"
            >
              <figcaption className="max-w-[265px] border border-[#E7C882]/55 bg-[#1B120E] px-5 py-4 font-serif text-[18px] leading-snug text-[#FAF3EA] italic shadow-[0_20px_40px_-18px_rgba(0,0,0,0.7)]">
                &ldquo;Kesan pertama pernikahan dimulai saat tamu membuka undangan.&rdquo;
              </figcaption>
            </ScrollScenePlane>
          </figure>
        </div>

        {/* Right Contrasting Luminous Value Stack — opposing subtle vertical scroll depth */}
        <ScrollScenePlane yRange={[24, -14]}>
        <div className="bg-[#FAF2E8] p-7 text-[#261914] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.55)] sm:p-10 lg:p-12">
          <p className="font-editorial text-[11px] font-semibold tracking-[0.26em] text-[#7A283A] uppercase">
            04 &mdash; Mengapa Adans Organizer
          </p>
          <h2 className="mt-4 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] text-[#261914] sm:text-[50px]">
            <TextMaskReveal>
              <span>Hemat jutaan dari cetak fisik,</span>
            </TextMaskReveal>
            <TextMaskReveal delay={0.12}>
              <span>
                tampil lebih{" "}
                <em className="font-normal text-[#6E3224] italic">mewah &amp; praktis</em>.
              </span>
            </TextMaskReveal>
          </h2>
          <StaggerSlide delay={0.22}>
            <p className="mt-5 max-w-[560px] font-editorial text-[15px] leading-[1.72] text-[#5C4C44]">
              Satu tautan undangan cukup untuk ratusan tamu tanpa biaya cetak
              ulang. Revisi jadwal, lokasi, atau nomor rekening bisa langsung
              dilakukan sendiri kapan saja.
            </p>
          </StaggerSlide>

          <div className="mt-9">
            <RuleDraw color="rgba(38,25,20,0.18)" delay={0.1} />
            {VALUE_POINTS.map((point, idx) => (
              <div key={point.num}>
                <StaggerSlide from="right" delay={0.1 + idx * 0.08}>
                  <div className="grid grid-cols-[40px_1fr] gap-4 py-5 sm:grid-cols-[52px_1fr]">
                    <span className="font-serif text-[22px] text-[#6E3224] italic tabular-nums">
                      {point.num}
                    </span>
                    <div>
                      <h3 className="font-editorial text-[15.5px] font-semibold text-[#261914]">
                        {point.title}
                      </h3>
                      <p className="mt-1 font-editorial text-[13.5px] leading-[1.68] text-[#5C4C44]">
                        {point.body}
                      </p>
                    </div>
                  </div>
                </StaggerSlide>
                <RuleDraw color="rgba(38,25,20,0.14)" delay={0.14 + idx * 0.08} />
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-px bg-[#261914]/14 sm:grid-cols-2">
            <div className="bg-[#EADACC] p-5">
              <p className="font-editorial text-[10.5px] font-semibold tracking-[0.18em] text-[#5C4C44] uppercase">
                Vendor Chat Manual
              </p>
              <ul className="mt-3 space-y-2 font-editorial text-[12.5px] text-[#5C4C44]">
                <li className="flex items-start gap-2">
                  <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Wajib bayar dulu sebelum lihat hasil</span>
                </li>
                <li className="flex items-start gap-2">
                  <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Menunggu balasan admin untuk tiap revisi</span>
                </li>
              </ul>
            </div>
            <div className="bg-[#FFFFFF] p-5">
              <p className="font-editorial text-[10.5px] font-semibold tracking-[0.18em] text-[#143328] uppercase">
                Adans Organizer
              </p>
              <ul className="mt-3 space-y-2 font-editorial text-[12.5px] text-[#261914]">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#143328]" strokeWidth={2} aria-hidden="true" />
                  <span>Draft &amp; preview gratis tanpa risiko</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#143328]" strokeWidth={2} aria-hidden="true" />
                  <span>Revisi instan &amp; aktif otomatis Midtrans</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 border-b border-[#6E3224] pb-1 font-editorial text-[13.5px] font-medium text-[#6E3224] transition-colors hover:border-[#261914] hover:text-[#261914]"
            >
              <span>Mulai susun draft undangan gratis</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </div>
        </div>
        </ScrollScenePlane>
      </div>

      <SectionCurveDivider
        variant="hairline"
        fillColor="#152232"
        strokeColor="rgba(226,193,122,0.42)"
      />
    </section>
  );
}
