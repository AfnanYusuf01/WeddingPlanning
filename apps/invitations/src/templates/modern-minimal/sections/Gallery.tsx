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
      className="border-t border-zinc-200 bg-white px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-zinc-500">
          Portraits
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Galeri Momen
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {photos.map((photoUrl, index) => (
          <figure
            key={`${photoUrl}-${index}`}
            className="overflow-hidden border border-zinc-200 bg-zinc-50 p-1.5"
          >
            <img
              src={photoUrl}
              alt={`Galeri ${coupleLabel} ${index + 1}`}
              className="aspect-[4/5] w-full object-cover"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
