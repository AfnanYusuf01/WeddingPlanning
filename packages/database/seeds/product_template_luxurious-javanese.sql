-- ============================================================================
-- Adans Organizer — Seed: luxurious-javanese Template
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
    'luxurious-javanese',
    'template',
    'Luxurious Javanese',
    'Kemewahan adat Jawa modern dengan porselen putih mutiara, aksen champagne gold, mahkota pendopo 3D, dan animasi elegan.',
    159000,
    '/images/templates/luxurious-javanese.svg',
    TRUE,
    TRUE,
    '{
      "category": "vintage",
      "tagline": "Royal Champagne Gold & Porcelain",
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
