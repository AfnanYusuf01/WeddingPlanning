-- ============================================================================
-- Adans Organizer — Seed: lovelisse Template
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
    'lovelisse',
    'template',
    'Lovelisse',
    'Desain editorial romantis Pearl Blush & Rosewood terinspirasi Lovelisse Signature dengan gerbang arch 3D dan kartu hadiah satin.',
    139000,
    '/images/templates/lovelisse.svg',
    TRUE,
    TRUE,
    '{
      "category": "botanical",
      "tagline": "Romantic Pearl & Rosewood",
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
