"use client";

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
      className="border-t border-[#E5D5CB] bg-[#FAF5F2] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D4E4D]">
          Gallery
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C1E1E]">
          Galeri Momen
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {photos.map((photoUrl, index) => (
          <figure
            key={`${photoUrl}-${index}`}
            className="overflow-hidden rounded-2xl border border-[#E5D5CB] bg-white p-1.5 shadow-xs"
          >
            <img
              src={photoUrl}
              alt={`Galeri ${coupleLabel} ${index + 1}`}
              className="aspect-[4/5] w-full rounded-xl object-cover"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
