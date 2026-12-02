"use client";

import type { InvitationTemplateProps } from "@adans/shared";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Volume2 } from "lucide-react";
import { useRef, useState } from "react";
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
    <div id="top" className="min-h-dvh bg-[#EAE0CE] sm:py-6">
      <motion.main
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip border-x border-[#C9B292] bg-[#FAF5EC] text-[#4A3728] shadow-[0_10px_48px_rgba(74,55,40,0.12)]"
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
                className="pointer-events-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#8B5A2B] bg-[#FAF5EC]/95 text-[#4A3728] shadow-md backdrop-blur transition-colors hover:bg-[#8B5A2B] hover:text-[#FAF5EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5A2B] focus-visible:ring-offset-2"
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

export default ClassicPaperTemplate;
