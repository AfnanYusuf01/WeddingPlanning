"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { InvitationExperienceShell } from "@/components/invitation-experience-shell";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { SongketCornerMedallion, SongketFiligreeDivider } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function SeriKesumaTemplate(props: InvitationTemplateProps) {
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
        motif: "songket",
        kicker: "Adat Nusantara · Songket & Rumah Gadang",
        backdropBg: "#311612",
        doorBg: "#431D17",
        doorBorder: "#E0C079",
        accentBright: "#F3D99B",
        buttonBg: "#6B3027",
        buttonText: "#FAF3EE",
        dockBg: "rgba(67,29,23,0.92)",
        dockBorder: "rgba(224,192,121,0.4)",
        dockText: "#FAF3EE",
        dockAccent: "#F3D99B",
        glow: "rgba(224,192,121,0.28)",
      }}
    >
      <div id="top" className="min-h-dvh sm:py-6">
        <motion.main
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
          className="relative mx-auto min-h-dvh w-full max-w-[460px] overflow-x-clip border border-[#DEC5B8]/80 bg-[#FAF3EE] text-[#4A221D] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.6)] sm:rounded-[28px]"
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

        <footer className="relative overflow-hidden border-t border-[#DEC5B8] bg-[#F2E5DC] px-6 py-10 text-center">
          <SongketCornerMedallion position="bottom-left" />
          <SongketCornerMedallion position="bottom-right" />
          <div className="relative z-10 mb-3">
            <SongketFiligreeDivider />
          </div>
          <p className="relative z-10 font-serif text-lg font-semibold text-[#4A221D]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="relative z-10 mt-2 text-[11px] font-medium tracking-wide text-[#6B3B34]">
              Dibuat dengan Adans Organizer
            </p>
          ) : null}
        </footer>
        </motion.main>
      </div>
    </InvitationExperienceShell>
  );
}

export default SeriKesumaTemplate;
