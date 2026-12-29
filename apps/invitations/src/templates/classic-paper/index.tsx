"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { DeckleEdgeStrip } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function ClassicPaperTemplate(props: InvitationTemplateProps) {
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
      skipGate
      theme={{
        motif: "vintage",
        kicker: "Akad & Resepsi · Gebyok Putih",
        backdropBg: "#271F17",
        doorBg: "#2D2218",
        doorBorder: "#DEC184",
        accentBright: "#F1D9A2",
        buttonBg: "#5C4028",
        buttonText: "#FAF5EC",
        dockBg: "rgba(45,34,24,0.92)",
        dockBorder: "rgba(222,193,132,0.38)",
        dockText: "#FAF5EC",
        dockAccent: "#F1D9A2",
        glow: "rgba(222,193,132,0.24)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-[#C9B292] bg-[#FAF5EC] text-[#4A3728] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.58)] sm:rounded-[28px]"
        >
        <AmbientParticles variant="vintage" />

        <div className="bg-[#EAE0CE]">
          <DeckleEdgeStrip fill="#FAF5EC" />
        </div>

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

        <footer className="border-t border-[#D8C7AE] bg-[#F4ECE0] px-6 py-8 text-center">
          <p className="font-serif text-lg font-semibold text-[#4A3728]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="mt-2 text-[11px] font-medium tracking-wide text-[#7A624E]">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>

        <div className="bg-[#EAE0CE]">
          <DeckleEdgeStrip flip fill="#F4ECE0" />
        </div>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default ClassicPaperTemplate;
