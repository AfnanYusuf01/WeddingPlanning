-- ============================================================================
-- Adans Organizer — MVP Seed: Walking Skeleton Catalog (modern-minimal)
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
VALUES (
  'modern-minimal',
  'template',
  'Modern Minimal',
  'Desain editorial minimalis dengan latar putih bersih, garis pemisah simetris tipis, serta tipografi serif dan sans-serif kontras tinggi.',
  99000,
  '/images/templates/modern-minimal.svg',
  TRUE,
  TRUE,
  '{
    "category": "minimalist",
    "tagline": "Minimalist Editorial",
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
