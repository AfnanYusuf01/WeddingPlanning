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
      className="border-t border-[#D8C7AE] bg-[#FAF5EC] px-6 py-14"
    >
      <div className="text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8B5A2B]">
          Portraits
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#4A3728]">
          Galeri Momen
        </h2>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {photos.map((photoUrl, index) => (
          <figure
            key={`${photoUrl}-${index}`}
            className="overflow-hidden border border-[#C9B292] bg-[#F4ECE0] p-2 shadow-xs"
          >
            <img
              src={photoUrl}
              alt={`Galeri ${coupleLabel} ${index + 1}`}
              className="aspect-[4/5] w-full border border-[#D8C7AE] object-cover"
              loading="lazy"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
