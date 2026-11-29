-- ============================================================================
-- Adans Organizer — MVP Seed: classic-paper & floral-garden Templates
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
    'classic-paper',
    'template',
    'Classic Paper',
    'Nuansa kertas bertekstur ivory hangat bergaya vintage deckle-edge dengan pembuka amplop segel lilin dan tipografi klasik beraksen emas tua.',
    129000,
    '/images/templates/classic-paper.svg',
    TRUE,
    TRUE,
    '{
      "category": "vintage",
      "tagline": "Vintage Deckle-Edge",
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
  ),
  (
    'floral-garden',
    'template',
    'Floral Garden',
    'Desain botani romantis dengan palet sage green dan krem pastel, bingkai arch elegan, serta ornamen dedaunan SVG ringan.',
    119000,
    '/images/templates/floral-garden.svg',
    TRUE,
    TRUE,
    '{
      "category": "botanical",
      "tagline": "Romantic Botanical",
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
