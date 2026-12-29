"use client";

import type { Product } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Eye, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn, formatIdr } from "@/lib/utils";
import {
  DEFAULT_WHATSAPP_NUMBER,
  TEMPLATE_FILTER_CHIPS,
  buildWhatsAppConsultUrl,
  resolveTemplateCategory,
  resolveTemplateVisual,
  type TemplateCategoryKey,
} from "./landing-data";
import { HorizontalGalleryReel } from "./horizontal-gallery-reel";
import { Invitation3DExperience } from "./invitation-3d-experience";
import { InvitationScrollCinema } from "./invitation-scroll-cinema";
import {
  DepthTiltCard,
  OrnamentalMarquee,
  ScrollParallaxLayer,
  ScrollPerspectiveUnfurl,
  ScrollScenePlane,
  SectionCurveDivider,
  TextMaskReveal,
} from "./motion-primitives";
import { RichTemplateMockup } from "./rich-template-mockup";

export interface InvitationShowcaseProps {
  templates: Product[];
  onSelectTemplate: (slug: string) => void;
  whatsappNumber?: string;
}

const SPOTLIGHT_DESCRIPTIONS: Record<string, string> = {
  "modern-minimal":
    "Lengkung arsitektur gading dan anggrek bulan 3D — pilihan aman dan berkelas untuk akad putih maupun resepsi modern di gedung.",
  "classic-paper":
    "Pintu gebyok putih ukir dengan roncean melati segar — rapi dibaca keluarga besar maupun sahabat di hari akad.",
  "floral-garden":
    "Lorong altar taman tropis di waktu senja dengan sentuhan monstera, kamboja, dan anggrek. Pas untuk outdoor atau garden wedding.",
  "traditional-java":
    "Tema adat Jawa keraton dengan pintu ukir pendopo joglo 3D, melati segar, dan nuansa cokelat sogan yang anggun serta berwibawa.",
  "luxurious-javanese":
    "Pendopo porselen putih dan emas ala Surakarta dengan lampu kristal — menonjolkan kesan mewah untuk pesta keluarga besar.",
  "seri-kesuma":
    "Terinspirasi rumah adat Nusantara dan tenun songket emas. Pilihan tepat untuk perayaan adat daerah yang hangat dan membanggakan.",
  "romantic-gothic":
    "Gerbang Joglo–Bali malam diterangi puluhan lilin hangat dan mawar burgundy — dramatis dan romantis untuk resepsi malam.",
  lovelisse:
    "Pelaminan modern bernuansa blush pearl, anggrek bulan, dan tirai sutra yang manis serta anggun untuk resepsi ballroom.",
};

const PEDESTAL_SURFACES: Record<string, string> = {
  "modern-minimal": "bg-[#ECE5DA]",
  "classic-paper": "bg-[#EFE6D4]",
  "floral-garden": "bg-[#D9E6DD]",
  "traditional-java": "bg-[#E2D2C0]",
  "luxurious-javanese": "bg-[#DFEAE8]",
  "seri-kesuma": "bg-[#ECD5C9]",
  "romantic-gothic": "bg-[#24171A]",
  lovelisse: "bg-[#F2DFDC]",
};

const TEMPLATE_THUMBNAILS: Record<string, string> = {
  "modern-minimal": "/images/invitations-3d/modern-minimal.jpg",
  "classic-paper": "/images/invitations-3d/classic-paper.jpg",
  "floral-garden": "/images/invitations-3d/tropical-garden.jpg",
  "traditional-java": "/images/invitations-3d/javanese-royal.jpg",
  "luxurious-javanese": "/images/invitations-3d/luxurious-javanese.jpg",
  "seri-kesuma": "/images/invitations-3d/nusantara-heritage.jpg",
  "romantic-gothic": "/images/invitations-3d/romantic-gothic.jpg",
  lovelisse: "/images/invitations-3d/lovelisse.jpg",
};

const TEMPLATE_FEATURE_TAGS: readonly string[] = [
  "Pintu 3D",
  "RSVP & Doa",
  "Maps",
  "Amplop Digital",
  "Link Tamu WA",
];

function formatShortIdr(price: number): string {
  if (price >= 1000 && price % 1000 === 0) {
    return `Rp${price / 1000}rb`;
  }
  return formatIdr(price);
}

const MARQUEE_ITEMS = [
  "Adat Jawa Keraton",
  "Islami Elegan",
  "Nusantara Songket",
  "Taman Tropis Ubud",
  "Pelaminan Modern",
  "Link Nama Tamu WhatsApp",
  "RSVP & Amplop Digital",
  "Aktif 1 Tahun Penuh",
] as const;

export function InvitationShowcase({
  templates,
  onSelectTemplate,
  whatsappNumber = DEFAULT_WHATSAPP_NUMBER,
}: InvitationShowcaseProps) {
  const reduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] =
    useState<TemplateCategoryKey>("all");
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const activeSpotlight =
    templates[spotlightIndex % Math.max(1, templates.length)] ?? null;
  const prevSpotlight =
    templates.length > 1
      ? templates[(spotlightIndex - 1 + templates.length) % templates.length]
      : null;
  const nextSpotlight =
    templates.length > 1
      ? templates[(spotlightIndex + 1) % templates.length]
      : null;

  const filteredTemplates = useMemo(() => {
    if (activeCategory === "all") return templates;
    return templates.filter(
      (template) => resolveTemplateCategory(template) === activeCategory
    );
  }, [templates, activeCategory]);

  function stepSpotlight(delta: number) {
    if (templates.length === 0) return;
    setSpotlightIndex(
      (prev) => (prev + delta + templates.length) % templates.length
    );
  }

  const customConsultUrl = buildWhatsAppConsultUrl(
    whatsappNumber,
    "Halo Adans Organizer, saya tertarik konsultasi konsep undangan pernikahan custom."
  );

  const needsAtelierTile =
    filteredTemplates.length >= 2 && filteredTemplates.length % 3 === 2;

  return (
    <div id="katalog">
      {/* === BAND 01: DEEP EMERALD BOTANICAL EXHIBITION CAROUSEL === */}
      {activeSpotlight ? (
        <section
          aria-label="Sorotan Template Kurasi"
          className="overflow-x-clip bg-[#143328] pt-10 text-[#FAF3EA] sm:pt-14"
        >
          <div className="mx-auto max-w-[1320px] px-5 pb-16 sm:px-8 sm:pb-22 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-[#E7C882]/22 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#E7C882] uppercase">
                  01 &mdash; Koleksi Unggulan &middot;{" "}
                  <span className="tabular-nums">
                    {String(spotlightIndex + 1).padStart(2, "0")} /{" "}
                    {String(templates.length).padStart(2, "0")}
                  </span>
                </p>
                <h2 className="mt-3 font-serif text-[40px] leading-[1.02] font-medium tracking-[-0.02em] sm:text-[56px]">
                  <TextMaskReveal>
                    <span>Pilih desain yang paling</span>
                  </TextMaskReveal>
                  <TextMaskReveal delay={0.1}>
                    <span>
                      <em className="font-normal text-[#E7C882] italic">mencerminkan</em>{" "}
                      acara kalian.
                    </span>
                  </TextMaskReveal>
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Template unggulan sebelumnya"
                  onClick={() => stepSpotlight(-1)}
                  className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-[#E7C882]/55 text-[#FAF3EA] transition-colors hover:border-[#FAF3EA] hover:bg-[#7A283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Template unggulan berikutnya"
                  onClick={() => stepSpotlight(1)}
                  className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-[#E7C882]/55 text-[#FAF3EA] transition-colors hover:border-[#FAF3EA] hover:bg-[#7A283A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
              <motion.div
                key={activeSpotlight.slug}
                initial={reduceMotion ? false : { opacity: 0.9, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="font-editorial text-[11px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
                  {typeof activeSpotlight.metadata.tagline === "string"
                    ? activeSpotlight.metadata.tagline
                    : "Desain Siap Pakai di Ponsel"}
                </p>
                <h3 className="mt-3 font-serif text-[44px] leading-[1.0] font-medium tracking-[-0.02em] text-[#FAF3EA] sm:text-[54px]">
                  {activeSpotlight.name}
                </h3>
                <p className="mt-5 max-w-[440px] font-editorial text-[15px] leading-[1.72] text-[#D7E4DC]">
                  {SPOTLIGHT_DESCRIPTIONS[activeSpotlight.slug] ??
                    activeSpotlight.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Fitur yang disertakan">
                  {TEMPLATE_FEATURE_TAGS.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-[#E7C882]/32 bg-[#0F261E]/75 px-3 py-1 font-editorial text-[11px] font-medium text-[#E9DFC9]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <p className="font-lining mt-6 font-serif text-[32px] font-medium text-[#FAF3EA] tabular-nums">
                  {formatIdr(activeSpotlight.price)}{" "}
                  <span className="font-editorial text-[13px] font-normal text-[#C6D8CE]">
                    / masa aktif 1 tahun &middot; tanpa batas tamu
                  </span>
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/preview/${encodeURIComponent(activeSpotlight.slug)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-burgundy-btn inline-flex min-w-[172px] items-center justify-center gap-2 rounded-full border border-[#E7C882]/65 bg-[#E7C882] px-5 py-3.5 font-editorial text-[13px] font-semibold tracking-[0.03em] text-[#143328] transition-colors hover:bg-[#D5B267] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF3EA]"
                  >
                    <Eye className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    <span>Coba Langsung</span>
                  </Link>
                  <a
                    href="#harga"
                    onClick={() => onSelectTemplate(activeSpotlight.slug)}
                    className="inline-flex min-w-[172px] items-center justify-center gap-2 rounded-full border border-[#FAF3EA]/40 px-5 py-3.5 font-editorial text-[13px] font-medium tracking-[0.03em] text-[#FAF3EA] transition-colors hover:border-[#E7C882] hover:text-[#E7C882] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                  >
                    <span>Pilih Desain Ini</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </div>

                {templates.length > 1 ? (
                  <div
                    role="group"
                    aria-label="Indikator slide unggulan"
                    className="mt-7 -ml-1.5 flex flex-wrap items-center gap-0.5"
                  >
                    {templates.map((item, idx) => {
                      const active = idx === spotlightIndex % templates.length;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          aria-label={`Tampilkan ${item.name}`}
                          aria-pressed={active}
                          onClick={() => setSpotlightIndex(idx)}
                          className="flex min-h-[28px] min-w-[28px] cursor-pointer items-center justify-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "block h-1.5 rounded-full transition-all duration-300",
                              active
                                ? "w-7 bg-[#E7C882]"
                                : "w-3 bg-[#FAF3EA]/35 hover:bg-[#FAF3EA]/65"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </motion.div>

              <ScrollPerspectiveUnfurl fromRotateX={8} fromScale={0.94} fromY={24}>
              <div className="relative flex items-center justify-center rounded-2xl border border-[#E7C882]/18 bg-gradient-to-b from-[#1B4234]/55 via-[#0F261E]/40 to-transparent px-4 py-8 sm:px-8 sm:py-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-12 bottom-6 h-12 rounded-full"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(0,0,0,0.45), transparent 80%)",
                  }}
                />
                <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-6">
                  {prevSpotlight ? (
                    <ScrollParallaxLayer yRange={[24, -18]} className="hidden shrink-0 sm:block">
                      <button
                        type="button"
                        onClick={() => stepSpotlight(-1)}
                        className="cursor-pointer opacity-78 transition-all duration-300 hover:scale-[1.03] hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                      >
                        <span className="sr-only">Sebelumnya: {prevSpotlight.name}</span>
                        <RichTemplateMockup product={prevSpotlight} size="sm" rimLight />
                      </button>
                    </ScrollParallaxLayer>
                  ) : null}

                  <DepthTiltCard intensity={8} className="shrink-0">
                    <Link
                      href={`/preview/${encodeURIComponent(activeSpotlight.slug)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block transition-transform duration-500 ease-out hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                    >
                      <span className="sr-only">Preview {activeSpotlight.name}</span>
                      <RichTemplateMockup product={activeSpotlight} size="lg" rimLight />
                    </Link>
                  </DepthTiltCard>

                  {nextSpotlight ? (
                    <ScrollParallaxLayer yRange={[-18, 24]} className="hidden shrink-0 xl:block">
                      <button
                        type="button"
                        onClick={() => stepSpotlight(1)}
                        className="cursor-pointer opacity-78 transition-all duration-300 hover:scale-[1.03] hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C882]"
                      >
                        <span className="sr-only">Berikutnya: {nextSpotlight.name}</span>
                        <RichTemplateMockup product={nextSpotlight} size="sm" rimLight />
                      </button>
                    </ScrollParallaxLayer>
                  ) : null}
                </div>
              </div>
              </ScrollPerspectiveUnfurl>
            </div>

            {/* Visual thumbnail lookbook strip — subtly glides horizontally on scroll */}
            <ScrollScenePlane xRange={[18, -10]} className="overflow-x-clip">
            <div className="no-scrollbar mt-10 flex items-stretch gap-3 overflow-x-auto border-t border-[#E7C882]/18 pt-6">
              {templates.map((tpl, idx) => {
                const isCurr = idx === spotlightIndex % templates.length;
                const thumbSrc =
                  TEMPLATE_THUMBNAILS[tpl.slug] ??
                  "/images/invitations-3d/modern-minimal.jpg";
                return (
                  <button
                    key={tpl.slug}
                    type="button"
                    onClick={() => setSpotlightIndex(idx)}
                    className={cn(
                      "flex shrink-0 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-left transition-all",
                      isCurr
                        ? "border-[#E7C882] bg-[#FAF3EA] text-[#143328] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]"
                        : "border-[#FAF3EA]/18 bg-[#0F261E]/75 text-[#E5ECE7] hover:border-[#E7C882]/70 hover:bg-[#193D2F]"
                    )}
                  >
                    <img
                      src={thumbSrc}
                      alt=""
                      width={36}
                      height={48}
                      loading="lazy"
                      className="h-12 w-9 shrink-0 rounded-md object-cover"
                    />
                    <span className="pr-1">
                      <span className="block font-editorial text-[12px] font-semibold whitespace-nowrap">
                        {tpl.name}
                      </span>
                      <span
                        className={cn(
                          "font-lining mt-0.5 block font-editorial text-[10.5px] whitespace-nowrap tabular-nums",
                          isCurr ? "text-[#143328]/75" : "text-[#E7C882]"
                        )}
                      >
                        {formatShortIdr(tpl.price)} / thn
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            </ScrollScenePlane>
          </div>

          <OrnamentalMarquee
            items={MARQUEE_ITEMS}
            bgColor="#0F261E"
            textColor="#E7C882"
            borderColor="rgba(231,200,130,0.22)"
          />

          <SectionCurveDivider
            variant="hairline"
            fillColor="#351721"
            strokeColor="rgba(231,200,130,0.48)"
          />
        </section>
      ) : null}

      {/* === BAND 02: ROYAL VELVET BURGUNDY 3D INTERACTIVE GATE STAGE === */}
      <section className="overflow-x-clip bg-[#351721] text-[#FAF3EA]">
        <Invitation3DExperience onSelectTemplate={onSelectTemplate} />
        <SectionCurveDivider
          variant="hairline"
          fillColor="#191311"
          strokeColor="rgba(231,200,130,0.42)"
        />
      </section>

      {/* === BAND 02.5: PINNED HORIZONTAL CINEMA GALLERY REEL === */}
      <HorizontalGalleryReel
        templates={templates}
        onSelectTemplate={onSelectTemplate}
      />
      <SectionCurveDivider
        variant="hairline"
        fillColor="#111618"
        strokeColor="rgba(231,200,130,0.4)"
      />

      {/* === BAND 02.75: VIDEO-STYLE 3D INVITATION SCROLL-THROUGH CINEMA === */}
      <InvitationScrollCinema
        onSelectTemplate={onSelectTemplate}
        whatsappNumber={whatsappNumber}
      />
      <SectionCurveDivider
        variant="arch"
        topColor="#111618"
        fillColor="#FAF5EC"
        strokeColor="rgba(231,200,130,0.45)"
      />

      {/* === BAND 03: SUNLIT WARM PEARL 8-CARD CATALOG GALLERY === */}
      <section
        id="koleksi-grid"
        aria-label="Katalog Template Kurasi"
        className="scroll-mt-20 bg-[#FAF5EC] px-5 py-20 text-[#241B16] sm:px-8 sm:py-28 lg:px-12 lg:py-30"
      >
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-col justify-between gap-8 border-b border-[#241B16]/14 pb-9 lg:flex-row lg:items-end">
            <div className="max-w-[640px]">
              <p className="font-editorial text-[11px] font-medium tracking-[0.26em] text-[#8E402E] uppercase">
                02 &mdash; Seluruh Koleksi
              </p>
              <h2 className="mt-3 font-serif text-[38px] leading-[1.04] font-medium tracking-[-0.02em] sm:text-[54px]">
                {templates.length} tema siap pakai untuk{" "}
                <em className="font-normal text-[#7A283A] italic">beragam adat</em>{" "}
                &amp; konsep acara.
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter kategori template"
              className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-7"
            >
              {TEMPLATE_FILTER_CHIPS.map((chip) => {
                const isSelected = activeCategory === chip.key;
                const label =
                  chip.key === "all"
                    ? `${chip.label} (${templates.length})`
                    : chip.label;

                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setActiveCategory(chip.key)}
                    className={cn(
                      "cursor-pointer border-b-2 pb-2 font-editorial text-[12px] font-medium tracking-[0.03em] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF5EC] sm:text-[13px] sm:tracking-[0.04em]",
                      isSelected
                        ? "border-[#7A283A] text-[#241B16]"
                        : "border-transparent text-[#61554C] hover:text-[#241B16]"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTemplates.length > 0 ? (
            <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {filteredTemplates.map((template, index) => {
                const visual = resolveTemplateVisual(template);
                const pedestal =
                  PEDESTAL_SURFACES[template.slug] ?? "bg-[#EAE0D2]";
                const isDarkPedestal = template.slug === "romantic-gothic";

                return (
                  <article
                    key={template.id}
                    className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#241B16]/12 bg-[#FFFFFF] shadow-[0_14px_32px_-24px_rgba(36,27,22,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#B69A72]/65 hover:shadow-[0_26px_52px_-24px_rgba(36,27,22,0.24)]"
                  >
                    {/* Symmetrical Product Gallery Stage with scroll-linked internal phone depth */}
                    <div
                      className={cn(
                        "relative flex items-center justify-center overflow-hidden px-6 pt-12 pb-9",
                        pedestal
                      )}
                    >
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute inset-x-10 top-6 bottom-0 rounded-t-full border-x border-t",
                          isDarkPedestal
                            ? "border-[#E7C882]/22"
                            : "border-[#241B16]/10"
                        )}
                      />
                      <span
                        className={cn(
                          "font-lining absolute top-4 left-5 font-editorial text-[10.5px] font-semibold tracking-[0.18em] uppercase tabular-nums",
                          isDarkPedestal ? "text-[#E7C882]" : "text-[#493E36]"
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "absolute top-3.5 right-4 rounded-full border px-2.5 py-0.5 font-editorial text-[10px] font-medium tracking-[0.06em]",
                          isDarkPedestal
                            ? "border-[#E7C882]/38 bg-[#180E10]/70 text-[#F2DFBA]"
                            : "border-[#241B16]/12 bg-[#FFFFFF]/82 text-[#453830]"
                        )}
                      >
                        {visual.badge}
                      </span>
                      <ScrollScenePlane
                        yRange={index % 3 === 1 ? [14, -14] : [8, -10]}
                        scaleRange={[0.97, 1.02]}
                        className="relative z-10"
                      >
                        <div className="transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
                          <RichTemplateMockup
                            product={template}
                            size="sm"
                            rimLight={isDarkPedestal}
                          />
                        </div>
                      </ScrollScenePlane>
                    </div>

                    {/* Boutique Card Details + Aligned Dual Actions */}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-serif text-[27px] leading-tight font-medium text-[#241B16]">
                          {template.name}
                        </h3>
                        <span className="font-lining shrink-0 font-serif text-[21px] font-semibold text-[#143328] tabular-nums">
                          {formatIdr(template.price)}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 font-editorial text-[13.5px] leading-[1.64] text-[#5B5047]">
                        {template.description}
                      </p>

                      <p className="mt-3.5 border-t border-[#241B16]/10 pt-3 font-editorial text-[11px] font-medium tracking-[0.02em] text-[#6B5E54]">
                        Pintu 3D &middot; RSVP &middot; Maps &middot; Amplop &middot; 1 Thn
                      </p>

                      <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                        <Link
                          href={`/preview/${encodeURIComponent(template.slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#241B16]/24 bg-[#FAF5EC] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#241B16] transition-colors hover:border-[#143328] hover:bg-[#143328] hover:text-[#FAF5EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
                        >
                          <Eye className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                          <span>Live Preview</span>
                        </Link>
                        <a
                          href="#harga"
                          onClick={() => onSelectTemplate(template.slug)}
                          className="editorial-burgundy-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#7A283A] bg-[#7A283A] px-3 py-2.5 font-editorial text-[12px] font-semibold text-[#FAF3EA] transition-colors hover:bg-[#611E2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A283A]"
                        >
                          <span>Gunakan</span>
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}

              {needsAtelierTile ? (
                <div className="hidden h-full flex-col justify-between rounded-[20px] border border-[#E7C882]/42 bg-[#143328] p-8 text-[#FAF3EA] shadow-[0_14px_32px_-24px_rgba(20,51,40,0.45)] lg:flex">
                  <div>
                    <p className="font-lining font-editorial text-[10.5px] font-medium tracking-[0.22em] text-[#E7C882] uppercase">
                      {String(filteredTemplates.length + 1).padStart(2, "0")} &mdash; Konsep Eksklusif
                    </p>
                    <h3 className="mt-5 font-serif text-[34px] leading-[1.1] font-medium text-[#FAF3EA]">
                      Ingin nuansa adat atau warna yang{" "}
                      <em className="font-normal text-[#E7C882] italic">khusus</em>?
                    </h3>
                    <p className="mt-4 font-editorial text-[14px] leading-[1.7] text-[#D7E4DC]">
                      Ceritakan adat daerah, palet warna, atau referensi visual
                      yang diinginkan. Tim kami siap menyiapkan konsep khusus
                      maupun pengisian penuh lewat Jasa Terima Beres.
                    </p>
                    <div className="mt-6 overflow-hidden rounded-xl border border-[#E7C882]/28">
                      <img
                        src="/images/landing/hero-stationery.jpg"
                        width={864}
                        height={1152}
                        loading="lazy"
                        alt="Komposisi undangan kertas katun dengan pita batik sogan dan anggrek bulan putih"
                        className="aspect-[16/10] w-full object-cover object-center"
                      />
                    </div>
                  </div>

                  <div className="mt-8 border-t border-[#E7C882]/22 pt-6">
                    <a
                      href={customConsultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E7C882] bg-[#E7C882] px-5 py-3.5 font-editorial text-[13px] font-semibold text-[#143328] transition-colors hover:bg-[#D5B267]"
                    >
                      <MessageCircle className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                      <span>Konsultasi via WhatsApp</span>
                    </a>
                    <a
                      href="#harga"
                      className="mt-3 block text-center font-editorial text-[12px] font-medium text-[#D7E4DC] underline underline-offset-4 hover:text-[#FAF3EA]"
                    >
                      Lihat opsi Jasa Terima Beres
                    </a>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-14 border border-[#241B16]/14 bg-[#F0E6D8] px-6 py-16 text-center">
              <p className="font-serif text-[30px] font-medium text-[#241B16]">
                Belum ada template aktif untuk kategori ini.
              </p>
              <p className="mt-2 font-editorial text-sm text-[#5B5047]">
                Silakan kembali ke seluruh koleksi untuk melihat seluruh desain
                yang tersedia saat ini.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className="mt-6 inline-flex cursor-pointer items-center rounded-full border border-[#241B16] px-6 py-2.5 font-editorial text-[13px] font-medium text-[#241B16] transition-colors hover:bg-[#241B16] hover:text-[#FAF5EC]"
              >
                Tampilkan Semua Template
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
