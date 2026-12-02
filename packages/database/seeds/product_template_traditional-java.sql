-- ============================================================================
-- Adans Organizer — Seed: traditional-java Template
-- ============================================================================

INSERT INTO public.products (
  slug,
  type,
  name,
  description,
  price,
  thumbnail_url,
  is_public,
  is_active,
  metadata
)
VALUES
  (
    'traditional-java',
    'template',
    'Traditional Java',
    'Nuansa adat Jawa klasik dengan ornamen Gunungan Wayang, palet coklat sogan keraton, motif batik kawung, dan animasi 3D interaktif.',
    139000,
    '/images/templates/traditional-java.svg',
    TRUE,
    TRUE,
    '{
      "category": "vintage",
      "tagline": "Kraton Sogan & Wayang Gunungan",
      "default_sections": {
        "cover": true,
        "quote": true,
        "couple": true,
        "events": true,
        "gallery": true,
        "gifts": true,
        "rsvp": true
      }
    }'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  type = EXCLUDED.type,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  thumbnail_url = EXCLUDED.thumbnail_url,
  is_public = EXCLUDED.is_public,
  is_active = EXCLUDED.is_active,
  metadata = EXCLUDED.metadata,
  updated_at = NOW();
