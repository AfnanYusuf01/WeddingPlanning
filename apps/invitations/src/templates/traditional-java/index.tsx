"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
import { AmbientParticles, Section3DReveal } from "@/lib/motion-3d";
import { resolveNextSectionHref } from "@/lib/template-helpers";
import { BatikKawungDivider } from "./ornaments";
import { CoupleSection } from "./sections/Couple";
import { CoverSection } from "./sections/Cover";
import { EventsSection } from "./sections/Events";
import { GallerySection } from "./sections/Gallery";
import { GiftsSection } from "./sections/Gifts";
import { QuoteSection } from "./sections/Quote";
import { RsvpSection } from "./sections/Rsvp";

export function TraditionalJavaTemplate(props: InvitationTemplateProps) {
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
    <div id="top" className="min-h-dvh bg-[#D8CFC9] sm:py-6">
      <motion.main
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip border-x border-[#3B1F0D]/20 bg-[#EFE9E4] text-[#3B1F0D] shadow-[0_12px_48px_rgba(59,31,13,0.18)]"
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

        <footer className="relative overflow-hidden border-t border-[#C59B5F]/45 bg-[#D8CFC9] px-6 py-10 text-center">
          <BatikKawungDivider />
          <p className="relative z-10 mt-4 font-serif text-lg font-semibold text-[#3B1F0D]">
            {coupleLabel}
          </p>
          {!features.remove_watermark ? (
            <p className="relative z-10 mt-2 text-[11px] font-medium tracking-wide text-[#5A574E]">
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
                className="pointer-events-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#C59B5F] bg-[#3B1F0D] text-[#EFE9E4] shadow-md backdrop-blur transition-colors hover:bg-[#522D14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1F0D] focus-visible:ring-offset-2"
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

export default TraditionalJavaTemplate;
