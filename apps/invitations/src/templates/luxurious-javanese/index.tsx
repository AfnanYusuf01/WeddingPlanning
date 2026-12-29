"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { GoldenTruntumDivider } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function LuxuriousJavaneseTemplate(props: InvitationTemplateProps) {
  const {
    data,
    activeSections,
    guestName,
    features,
    invitationId,
    initialRsvps,
    isPreview = false,
  } = props;
  const shouldReduceMotion = useReducedMotion();
  const coupleLabel = `${data.groom.nickName} & ${data.bride.nickName}`;

  return (
    <InvitationExperienceShell
      data={data}
      activeSections={activeSections}
      guestName={guestName}
      theme={{
        motif: "porcelain",
        kicker: "Keraton Porselen & Emas · Surakarta",
        backdropBg: "#1D282D",
        doorBg: "#212E34",
        doorBorder: "#DEC07D",
        accentBright: "#F3DFA9",
        buttonBg: "#1E2A2F",
        buttonText: "#FAFEFF",
        dockBg: "rgba(30,42,47,0.92)",
        dockBorder: "rgba(222,192,125,0.42)",
        dockText: "#FAFEFF",
        dockAccent: "#F3DFA9",
        glow: "rgba(222,192,125,0.24)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-[#D8BB83]/60 bg-[#FAFEFF] text-[#1E2A2F] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.58)] sm:rounded-[28px]"
        >
        <AmbientParticles variant="vintage" />

        {activeSections.cover ? (
          <CoverSection
            data={data}
            guestName={guestName}
            nextSectionHref={resolveNextSectionHref(props)}
          />
        ) : null}

        {activeSections.quote ? (
          <Section3DReveal>
            <QuoteSection quote={data.quote} />
          </Section3DReveal>
        ) : null}

        {activeSections.couple ? (
          <Section3DReveal>
            <CoupleSection data={data} />
          </Section3DReveal>
        ) : null}

        {activeSections.events ? (
          <Section3DReveal>
            <EventsSection events={data.events} />
          </Section3DReveal>
        ) : null}

        {activeSections.gallery ? (
          <Section3DReveal>
            <GallerySection photos={data.gallery} coupleLabel={coupleLabel} />
          </Section3DReveal>
        ) : null}

        {activeSections.gifts ? (
          <Section3DReveal>
            <GiftsSection gifts={data.gifts} />
          </Section3DReveal>
        ) : null}

        {activeSections.rsvp ? (
          <Section3DReveal>
            <RsvpSection
              defaultGuestName={guestName}
              invitationId={invitationId}
              initialRsvps={initialRsvps}
              isPreview={isPreview}
            />
          </Section3DReveal>
        ) : null}

        <footer className="relative overflow-hidden border-t border-[#D8BB83]/45 bg-[#F0F6F7] px-6 py-10 text-center">
          <GoldenTruntumDivider />
          <p className="relative z-10 mt-4 font-serif text-lg font-semibold text-[#1E2A2F]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="relative z-10 mt-2 text-[11px] font-medium tracking-wide text-[#5C6F75]">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default LuxuriousJavaneseTemplate;
