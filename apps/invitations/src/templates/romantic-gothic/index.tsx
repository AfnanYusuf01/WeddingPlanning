"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { CrimsonRoseDivider, GothicCornerTracery } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function RomanticGothicTemplate(props: InvitationTemplateProps) {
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
        motif: "gothic",
        kicker: "Resepsi Malam · Joglo–Bali",
        backdropBg: "#0D090B",
        doorBg: "#1A1014",
        doorBorder: "#D9AE68",
        accentBright: "#EED6A8",
        buttonBg: "#7A283A",
        buttonText: "#FAF3EA",
        dockBg: "rgba(26,16,20,0.92)",
        dockBorder: "rgba(217,174,104,0.38)",
        dockText: "#F4ECEB",
        dockAccent: "#EED6A8",
        glow: "rgba(122,40,58,0.32)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-[#3E2B35] bg-[#141115] text-[#F4ECEB] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.78)] sm:rounded-[28px]"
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

        <footer className="relative overflow-hidden border-t border-[#382832] bg-[#1D181F] px-6 py-10 text-center">
          <GothicCornerTracery position="bottom-left" />
          <GothicCornerTracery position="bottom-right" />
          <div className="relative z-10 mb-3">
            <CrimsonRoseDivider />
          </div>
          <p className="relative z-10 font-serif text-lg font-semibold text-[#F4ECEB]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="relative z-10 mt-2 text-[11px] font-medium tracking-wide text-[#C4B2B0]">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default RomanticGothicTemplate;
