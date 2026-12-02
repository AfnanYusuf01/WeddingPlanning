-- ============================================================================
-- Adans Organizer — Seed: romantic-gothic Template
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
    'romantic-gothic',
    'template',
    'Romantic Gothic',
    'Estetika velvet malam dramatis berpadu lengkung katedral gotik, aksen crimson rosewood, dan panggung sampul 3D interaktif.',
    149000,
    '/images/templates/romantic-gothic.svg',
    TRUE,
    TRUE,
    '{
      "category": "minimalist",
      "tagline": "Nocturnal Velvet & Crimson Cathedral",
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
