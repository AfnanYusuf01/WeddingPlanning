-- ============================================================================
-- Adans Organizer — Seed: seri-kesuma Template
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
    'seri-kesuma',
    'template',
    'Seri Kesuma',
    'Desain Nusantara hangat memadukan rosewood terracotta, motif songket emas, tipografi klasik, dan efek 3D berlapis.',
    149000,
    '/images/templates/seri-kesuma.svg',
    TRUE,
    TRUE,
    '{
      "category": "vintage",
      "tagline": "Nusantara Terracotta & Songket Emas",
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
