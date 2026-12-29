"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { BotanicalCornerSprig } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function FloralGardenTemplate(props: InvitationTemplateProps) {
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
        motif: "botanical",
        kicker: "Taman Tropis · Golden Hour",
        backdropBg: "#12261E",
        doorBg: "#183327",
        doorBorder: "#DEC17E",
        accentBright: "#E7CC8A",
        buttonBg: "#1F3E30",
        buttonText: "#F7FAF8",
        dockBg: "rgba(24,51,39,0.92)",
        dockBorder: "rgba(231,204,138,0.36)",
        dockText: "#F7FAF8",
        dockAccent: "#E7CC8A",
        glow: "rgba(222,193,126,0.24)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-[#C4D9CB]/80 bg-[#F7FAF8] text-[#1B3429] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.58)] sm:rounded-[28px]"
        >
        <AmbientParticles variant="botanical" />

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

        <footer className="relative overflow-hidden border-t border-[#D7E6DC] bg-[#E2EDE6] px-6 py-10 text-center">
          <BotanicalCornerSprig position="bottom-left" />
          <BotanicalCornerSprig position="bottom-right" />
          <p className="relative z-10 font-serif text-lg font-semibold text-[#1B3429]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="relative z-10 mt-2 text-[11px] font-medium tracking-wide text-[#4B6B5C]">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default FloralGardenTemplate;
