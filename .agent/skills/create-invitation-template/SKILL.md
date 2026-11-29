---
name: create-invitation-template
description: Membuat template undangan pernikahan baru di apps/invitations lengkap dengan validasi slug kebab-case, struktur folder modular, auto-registration code-split di registry.ts, sinkronisasi katalog produk, thumbnail, dan verifikasi pnpm typecheck && pnpm test.
---

# Skill: Create Invitation Template

Gunakan skill ini setiap kali menambahkan desain `Template` undangan pernikahan mobile-first (9:16) baru ke `apps/invitations`.

## Langkah Eksekusi Wajib

1. **Validasi Slug:**
   - Pastikan `slug` memakai format lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`, misalnya `javanese-royal`).
   - Pastikan `slug` belum ada di `apps/invitations/src/templates/` maupun di `apps/invitations/src/templates/registry.ts`, dan tidak memakai kata tercadang (`www`, `admin`, `api`, `app`, `preview`, `dev`, `mail`).

2. **Scaffolding Folder Template (`apps/invitations/src/templates/<slug>/`):**
   - `config.ts`: Ekspor konfigurasi bertipe `TemplateConfig` (dari `../modern-minimal/config`) berisi `slug`, `name`, `category`, `tagline`, `defaultPrice`, `defaultSections` (`DEFAULT_SECTIONS` dari `@adans/shared`), dan `dummyData` sesuai kontrak `InvitationData` di `@adans/shared` (`packages/shared/src/types.ts`).
   - `sections/`: Buat komponen modular untuk setiap bagian `SectionConfig`:
     - `Cover.tsx` (menampilkan `guestName` dari `?to=` dengan fallback sopan `Bapak/Ibu/Saudara/i`)
     - `Quote.tsx` (kembalikan `null` bila `quote?.text` kosong)
     - `Couple.tsx` (profil `groom` dan `bride` beserta nama orang tua)
     - `Events.tsx` (countdown dan daftar acara + tautan peta opsional)
     - `Gallery.tsx` (kembalikan `null` bila `gallery` kosong)
     - `Gifts.tsx` (rekening amplop digital dengan tombol salin + feedback `Tersalin`)
     - `Rsvp.tsx` (validasi dengan `rsvpInputSchema` dari `@adans/shared`)
   - `index.tsx`: Ekspor default dan named component yang menerima `InvitationTemplateProps`:
     - Render setiap section secara kondisional berdasarkan `activeSections`.
     - Hormati `features.remove_watermark` untuk guard footer `Watermark` (`!features.remove_watermark`).
     - Sertakan kontrol musik latar (`Putar musik latar` / `Jeda musik latar` dengan `aria-pressed`) hanya ketika `data.musicUrl` tersedia.
     - Hormati `prefers-reduced-motion` (CSS dan `useReducedMotion()` dari `framer-motion`) serta gunakan ikon vektor Lucide / SVG inline (`aria-hidden="true"`), tanpa emoji struktural.

3. **Auto-Registration & Code-Split Routing (`apps/invitations/src/templates/registry.ts`):**
   - Impor konfigurasi dari `./<slug>/config` dan daftarkan `<slug>` pada:
     - `TEMPLATE_CONFIGS`
     - `TEMPLATE_LOADERS` (`() => import("./<slug>")`)
     - `TEMPLATE_DYNAMIC_COMPONENTS` (`dynamic(() => import("./<slug>"), { loading: TemplateLoadingFallback })`)
   - Rute `/dev/preview/<slug>` dan `/preview/<slug>` otomatis mengenali `<slug>` melalui `registry.ts`.

4. **Sinkronisasi Katalog Database & Thumbnail:**
   - Buat file SVG thumbnail di `apps/platform/public/images/templates/<slug>.svg`.
   - Buat file SQL seed idempoten (`ON CONFLICT (slug) DO UPDATE`) di `packages/database/seeds/product_template_<slug>.sql` untuk memasukkan entri ke `public.products` dengan `type = 'template'`, `slug = '<slug>'`, `thumbnail_url = '/images/templates/<slug>.svg'`, `is_public = TRUE` (atau `FALSE` jika template private), `is_active = TRUE`, dan `metadata` JSONB (`category`, `tagline`, `default_sections`).
   - Tambahkan entri `Product` yang sama pada `SEED_PRODUCTS` di `packages/core/src/adapters/memory-persistence.ts` agar mode fallback in-memory dan `/preview/<slug>` sinkron.

5. **Verifikasi:**
   - Pastikan kontrak rendering template teruji di Seam 2 (`apps/invitations/tests/all-templates.test.tsx`).
   - Jalankan `pnpm typecheck && pnpm test` dari root monorepo dan pastikan seluruh pemeriksaan lolos (exit code 0).
   - Informasikan URL preview lokal kepada pengguna:
     - Developer dummy preview: `http://localhost:3001/dev/preview/<slug>`
     - Public catalog preview: `http://localhost:3001/preview/<slug>`
