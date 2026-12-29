"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  SectionCurveDivider,
  StaggerSlide,
  TextMaskReveal,
} from "./motion-primitives";

const PROCESS_STEPS: ReadonlyArray<{
  num: string;
  title: string;
  description: ReactNode;
}> = [
  {
    num: "01",
    title: "Pilih desain undangan",
    description:
      "Jelajahi seluruh koleksi kurasi dan buka live preview untuk melihat tampilan serta transisi aslinya langsung di layar ponsel.",
  },
  {
    num: "02",
    title: "Isi atau kirim detail acara",
    description:
      "Buat draft gratis dan lengkapi nama mempelai, jadwal, peta, foto, dan rekening. Atau serahkan ke admin lewat Jasa Terima Beres.",
  },
  {
    num: "03",
    title: "Terima undangan siap tayang",
    description:
      "Klaim subdomain pribadi dan bayar resmi melalui Midtrans (QRIS, Virtual Account, E-Wallet). Undangan aktif seketika.",
  },
  {
    num: "04",
    title: "Bagikan ke seluruh tamu",
    description: (
      <>
        Buat daftar tamu untuk tautan personal{" "}
        <span className="whitespace-nowrap font-medium text-[#2A1D16]">
          ?to=nama-tamu
        </span>
        , kirim via WhatsApp satu klik, lalu pantau kehadiran dan doa restu.
      </>
    ),
  },
];

function ScrollStepCard({
  step,
  index,
  progress,
  active,
}: {
  step: (typeof PROCESS_STEPS)[number];
  index: number;
  progress: MotionValue<number>;
  active: boolean;
}) {
  const start = index * 0.22;
  const end = Math.min(1, start + 0.28);
  const y = useTransform(progress, [start, end], [24, 0]);
  const scale = useTransform(progress, [start, end], [0.95, 1]);
  const opacity = useTransform(progress, [start, end], [0.55, 1]);

  return (
    <li className="relative h-full">
      <motion.div
        style={active ? { y, scale, opacity } : undefined}
        className="relative flex h-full min-h-[268px] flex-col justify-between rounded-2xl border border-[#8E3C2B]/22 bg-[#FCF6EE] p-7 shadow-[0_18px_38px_-28px_rgba(42,29,22,0.35)] will-change-transform"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="font-lining relative z-10 grid h-11 w-11 place-items-center rounded-full border border-[#8E3C2B] bg-[#8E3C2B] font-editorial text-[12px] font-semibold text-[#FCF6EE] tabular-nums">
              {step.num}
            </span>
            <span
              aria-hidden="true"
              className="font-lining font-serif text-[46px] leading-none font-normal text-[#C89D72]/55 italic select-none"
            >
              {index + 1}
            </span>
          </div>
          <h3 className="mt-5 font-serif text-[26px] leading-[1.12] font-medium text-[#2A1D16]">
            {step.title}
          </h3>
          <p className="mt-3 font-editorial text-[13.5px] leading-[1.7] text-[#5C493D]">
            {step.description}
          </p>
        </div>
      </motion.div>
    </li>
  );
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 78%", "center 48%"],
  });
  const lineScale = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      id="cara-kerja"
      ref={sectionRef}
      aria-label="Cara Kerja Pemesanan"
      className="overflow-x-clip bg-[#F4E4CE] text-[#2A1D16]"
    >
      <SectionCurveDivider
        variant="hairline"
        fillColor="#F4E4CE"
        strokeColor="rgba(142,60,43,0.28)"
      />
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-22 sm:px-8 sm:pt-22 sm:pb-28 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[600px]">
            <p className="font-editorial text-[11px] font-semibold tracking-[0.26em] text-[#8E3C2B] uppercase">
              07 &mdash; Alur Pemesanan
            </p>
            <h2 className="mt-3 font-serif text-[38px] leading-[1.03] font-medium tracking-[-0.02em] sm:text-[52px]">
              <TextMaskReveal>
                <span>Empat langkah sederhana menuju</span>
              </TextMaskReveal>
              <TextMaskReveal delay={0.1}>
                <span>
                  undangan yang{" "}
                  <em className="font-normal whitespace-nowrap text-[#7A283A] italic">
                    siap dibagikan
                  </em>
                  .
                </span>
              </TextMaskReveal>
            </h2>
          </div>
          <StaggerSlide delay={0.18}>
            <p className="max-w-[380px] font-editorial text-[14.5px] leading-[1.7] text-[#5C493D]">
              Tanpa proses berbelit. Anda dapat mulai menyusun draft hari ini
              dan menayangkannya begitu seluruh detail terasa tepat.
            </p>
          </StaggerSlide>
        </div>

        {/* Connected Horizontal Journey Steps with scroll-linked beam */}
        <ol className="relative mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[50px] right-12 left-12 hidden h-[2px] bg-[#8E3C2B]/20 lg:block"
          />
          <motion.span
            aria-hidden="true"
            style={
              mounted && !reduceMotion
                ? { scaleX: lineScale, transformOrigin: "0% 50%" }
                : undefined
            }
            className="pointer-events-none absolute top-[50px] right-12 left-12 hidden h-[2px] bg-[#8E3C2B] lg:block"
          />
          {PROCESS_STEPS.map((step, index) => (
            <ScrollStepCard
              key={step.num}
              step={step}
              index={index}
              progress={lineScale}
              active={mounted && !reduceMotion}
            />
          ))}
        </ol>
      </div>
      <SectionCurveDivider
        variant="javanese-crown"
        topColor="#F4E4CE"
        fillColor="#231A15"
        strokeColor="rgba(226,193,122,0.42)"
      />
    </section>
  );
}
