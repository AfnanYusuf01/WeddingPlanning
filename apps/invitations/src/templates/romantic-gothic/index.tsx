"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const coupleLabel = `${data.groom.nickName} & ${data.bride.nickName}`;

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <div id="top" className="min-h-dvh bg-[#0C0A0D] sm:py-6">
      <motion.main
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip border-x border-[#382832] bg-[#141115] text-[#F4ECEB] shadow-[0_16px_64px_rgba(0,0,0,0.68)]"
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

        {data.musicUrl ? (
          <>
            <audio ref={audioRef} src={data.musicUrl} loop preload="none" />
            <div className="pointer-events-none sticky bottom-5 z-20 flex justify-end px-4 pb-2">
              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={isPlaying}
                aria-label={
                  isPlaying ? "Jeda musik latar" : "Putar musik latar"
                }
                className="pointer-events-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D68F86]/75 bg-[#261C24]/95 text-[#F4ECEB] shadow-[0_8px_24px_rgba(0,0,0,0.65)] backdrop-blur transition-colors hover:bg-[#8B2635] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D68F86] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141115]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </>
        ) : null}
      </motion.main>
    </div>
  );
}

export default RomanticGothicTemplate;
