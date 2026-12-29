"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

function resolveNextSectionHref(props: InvitationTemplateProps): string {
  const { activeSections } = props;
  if (activeSections.quote && props.data.quote?.text) return "#quote-section";
  if (activeSections.couple) return "#couple-section";
  if (activeSections.events) return "#events-section";
  if (activeSections.gallery) return "#gallery-section";
  if (activeSections.gifts) return "#gifts-section";
  if (activeSections.rsvp) return "#rsvp-section";
  return "#top";
}

export function ModernMinimalTemplate(props: InvitationTemplateProps) {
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
        motif: "minimal",
        kicker: "Undangan Pernikahan",
        backdropBg: "#221E1A",
        doorBg: "#211C18",
        doorBorder: "#D9BF87",
        accentBright: "#E7CFA0",
        buttonBg: "#292421",
        buttonText: "#FAF5EC",
        dockBg: "rgba(33,28,24,0.92)",
        dockBorder: "rgba(231,207,160,0.34)",
        dockText: "#F7F1E8",
        dockAccent: "#E7CFA0",
        glow: "rgba(231,207,160,0.22)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-zinc-200/80 bg-white text-zinc-900 shadow-[0_32px_72px_-24px_rgba(0,0,0,0.55)] sm:rounded-[28px]"
        >
        <AmbientParticles variant="minimal" />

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

        <footer className="border-t border-zinc-200 bg-zinc-50 px-6 py-8 text-center">
          <p className="font-serif text-lg font-medium text-zinc-800">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="mt-2 text-[11px] font-medium tracking-wide text-zinc-500">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default ModernMinimalTemplate;
