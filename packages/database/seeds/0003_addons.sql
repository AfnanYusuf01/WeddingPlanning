-- ============================================================================
-- Adans Organizer — MVP Seed: Core Add-on Ecosystem Catalog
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
    'wedding-budget-planner',
    'digital_product',
    'Wedding Budget Planner',
    'Tabel interaktif estimasi vs biaya aktual, status pembayaran DP/Lunas per kategori vendor, dan ekspor CSV.',
    49000,
    NULL,
    TRUE,
    TRUE,
    '{
      "internal_route": "/dashboard/addons/budget-planner",
      "delivery_url": null
    }'::jsonb
  ),
  (
    'remove-watermark',
    'feature_upgrade',
    'Hapus Watermark Platform',
    'Tampilan footer undangan bersih 100% atas nama mempelai tanpa atribusi platform.',
    35000,
    NULL,
    TRUE,
    TRUE,
    '{
      "feature_key": "remove_watermark"
    }'::jsonb
  ),
  (
    'extend-1-year',
    'feature_upgrade',
    'Perpanjang Masa Aktif +1 Tahun',
    'Tambahkan masa aktif undangan selama 1 tahun penuh dari tanggal kedaluwarsa saat ini.',
    45000,
    NULL,
    TRUE,
    TRUE,
    '{
      "feature_key": "extend_1_year"
    }'::jsonb
  ),
  (
    'jasa-terima-beres',
    'service',
    'Jasa Terima Beres',
    'Tim admin membantu input data mempelai, jadwal acara, galeri foto, dan setup daftar tamu via WhatsApp.',
    99000,
    NULL,
    TRUE,
    TRUE,
    '{
      "service_key": "terima_beres",
      "whatsapp_number": "6281234567890"
    }'::jsonb
  ),
  (
    'bundle-hemat-nikah',
    'bundle',
    'Bundle Hemat Nikah',
    'Paket hemat berisi Wedding Budget Planner, Hapus Watermark Platform, dan Perpanjang Masa Aktif +1 Tahun.',
    119000,
    NULL,
    TRUE,
    TRUE,
    '{
      "included_slugs": [
        "wedding-budget-planner",
        "remove-watermark",
        "extend-1-year"
      ]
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
