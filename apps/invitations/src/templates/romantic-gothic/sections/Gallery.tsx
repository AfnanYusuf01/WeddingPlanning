"use client";

import { CrimsonRoseDivider } from "../ornaments";

interface GallerySectionProps {
  photos: string[];
  coupleLabel: string;
}

export function GallerySection({ photos, coupleLabel }: GallerySectionProps) {
  if (photos.length === 0) {
    return null;
  }

  return (
    <section
      id="gallery-section"
      aria-label="Galeri Momen"
      className="border-t border-[#382832] bg-[#141115] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D68F86]">
          Nocturnal Portraits
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F4ECEB]">
          Galeri Momen
        </h2>
        <div className="mt-3">
          <CrimsonRoseDivider />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {photos.map((photoUrl, index) => (
          <figure
            key={`${photoUrl}-${index}`}
            className="overflow-hidden rounded-t-[80px] rounded-b-xl border border-[#523741] bg-[#261C24] p-1.5 shadow-sm"
          >
            <img
              src={photoUrl}
              alt={`Galeri ${coupleLabel} ${index + 1}`}
              className="aspect-[4/5] w-full rounded-t-[72px] rounded-b-lg object-cover"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
