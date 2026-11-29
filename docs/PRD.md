# Blueprint & PRD: Wedding Invitation Micro-SaaS & Digital Add-on Ecosystem

Dokumen ini merupakan panduan arsitektur, spesifikasi produk (PRD), skema database modular yang siap *scale-up*, serta instruksi eksekusi bertahap untuk membangun platform **Wedding Invitation Micro-SaaS** dengan ekosistem produk digital *add-on*. Dokumen ini dirancang khusus untuk dieksekusi oleh Antigravity.

---

## 1. Visi Produk & Model Bisnis

Aplikasi ini adalah platform *Micro-SaaS* yang menjual **Undangan Pernikahan Digital** sebagai produk utama, dilengkapi dengan **Ekosistem Produk Add-on** (seperti *Wedding Budget Planner* berbasis Google Sheets/Notion/Web, Hapus Watermark, Perpanjang Masa Aktif, *Bundle*, hingga Jasa Terima Beres).

### Alur Utama Pengguna (User Journey)

1. **Eksplorasi & Preview:** Calon pembeli mengunjungi Landing Page interaktif, melihat katalog template, dan mencoba *Live Interactive Preview* (Mobile/Desktop).
2. **Auth & Checkout:** User memilih template → Login/Register (Google/Email) → Masuk ke Checkout.
3. **Subdomain & Upsell:** Saat checkout, user memilih dan mengecek ketersediaan subdomain (`nama-mempelai.domainkamu.com`), lalu dapat menambahkan produk *add-on*.
4. **Aktivasi Otomatis:** Setelah pembayaran via Payment Gateway (Midtrans) lunas, subdomain langsung aktif dengan masa berlaku default **1 tahun**, dan seluruh hak akses produk *add-on* (`entitlements`) langsung terbuka di Dashboard User.
5. **Pengelolaan & Analitik:** User mengisi konten undangan, menyalakan/mematikan *section* tertentu (Opsi A), membuat daftar tamu untuk dibagikan via WhatsApp, serta memantau analitik kunjungan tamu dan RSVP.

---

## 2. Arsitektur Sistem & Tech Stack

Aplikasi dibangun menggunakan **Decoupled Architecture** dalam satu **Monorepo (Turborepo)**. Aplikasi utama (bisnis/transaksi) dipisahkan dari mesin *rendering* template undangan agar penambahan puluhan template berkode *custom* tidak membebani performa halaman *checkout* dan dashboard.

| Komponen | Teknologi | Fungsi Utama |
| :--- | :--- | :--- |
| **Monorepo** | Turborepo + pnpm | Mengelola 2 aplikasi terpisah dan paket *shared* dalam 1 repository. |
| **Framework** | Next.js (App Router) + TypeScript | SSR/ISR, API Routes, dan *Middleware* untuk wildcard subdomain (`*.domainkamu.com`). |
| **UI & Animasi** | Tailwind CSS + Framer Motion + Lucide Icons | Styling cepat untuk dashboard dan animasi halus untuk undangan. |
| **Database & Auth** | Supabase (PostgreSQL, Auth, Storage) | Autentikasi Google/Email, database modular dengan RLS, dan penyimpanan foto mempelai. |
| **Payment Gateway** | Midtrans (Snap API + Webhook) | Pembayaran otomatis (QRIS, Virtual Account, E-Wallet) dengan aktivasi instan. |

### Struktur Folder Monorepo

```text
wedding-saas-monorepo/
├── .agent/
│   └── skills/
│       └── create-invitation-template/
│           └── SKILL.md              # Agent Skill untuk otomatisasi pembuatan template baru
├── apps/
│   ├── platform/                     # Service A: domainkamu.com (Landing, Checkout, User & Admin Dashboard)
│   └── invitations/                  # Service B: *.domainkamu.com (Mesin Render Template & Tracking Tamu)
│       └── src/
│           ├── middleware.ts         # Wildcard subdomain resolver
│           ├── app/
│           │   ├── [subdomain]/      # Render undangan live milik user
│           │   ├── preview/[slug]/   # Route preview publik (untuk iframe Landing Page)
│           │   └── dev/preview/[slug]/ # Route preview lokal developer (dengan dummy data)
│           └── templates/            # Folder utama tempat admin ngoding template
│               ├── registry.ts       # Auto-mapping slug -> dynamic component
│               ├── modern-minimal/   # Template 1 (MVP)
│               ├── classic-paper/    # Template 2 (MVP)
│               └── floral-garden/    # Template 3 (MVP)
├── packages/
│   ├── shared/                       # TypeScript Types, Zod Schemas, Dummy Data, Constants
│   └── database/                     # Supabase Client, SQL Migrations, Seed Data
├── turbo.json
└── package.json
```

---

## 3. Arsitektur Database Modular (3 Domain Inti — Scale-Up Ready)

Database dirancang sangat kompak (**9 tabel** yang terbagi dalam **3 Domain Terpisah**) agar mudah di-*scale* tanpa perlu merombak skema ketika menambah jenis produk baru, kupon, *bundle*, atau menghadapi lonjakan *traffic* tamu:

1. **Domain Commerce & Entitlement** (`profiles`, `products`, `orders`, `order_items`, `entitlements`): Satu pintu untuk seluruh katalog produk (template, produk digital, upgrade fitur, jasa, maupun bundle). Menambah jenis produk baru di masa depan cukup lewat `type` + `metadata` JSONB tanpa menambah tabel baru.
2. **Domain Invitation Core** (`invitations`, `guests`, `rsvps`): Dioptimalkan untuk akses baca super cepat oleh **Service B** menggunakan index unik pada `subdomain`, serta dilengkapi `schema_version` agar pembaruan fitur di masa depan tetap *backward-compatible* dengan undangan lama.
3. **Domain Telemetry** (`visit_logs`): Tabel *append-only* terpisah untuk mencatat log kunjungan mentah agar mudah di-partisi atau dipindahkan ke *analytics engine* saat *traffic* membludak tanpa membebani tabel inti.

### Skema SQL Lengkap (Supabase PostgreSQL)

```sql
-- ============================================================================
-- DOMAIN 1: COMMERCE & ENTITLEMENT (Diakses utama oleh Service A: Platform)
-- ============================================================================

-- 1. Profiles (Sinkron dengan auth.users via Trigger)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Products (Katalog Universal: Template, Add-on Digital, Feature Upgrade, Service, Bundle)
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL, -- Untuk template, wajib sama dengan nama folder di apps/invitations/src/templates/
  type TEXT NOT NULL CHECK (type IN ('template', 'digital_product', 'feature_upgrade', 'service', 'bundle')),
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL CHECK (price >= 0),
  thumbnail_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE, -- false = private/custom template untuk klien tertentu
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  -- metadata fleksibel per tipe:
  -- template: { "default_sections": {...}, "category": "minimalist" }
  -- digital_product: { "delivery_url": "...", "internal_route": "/dashboard/addons/budget-planner" }
  -- feature_upgrade: { "feature_key": "remove_watermark" | "extend_1_year" }
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_products_type_public ON public.products(type, is_public, is_active);

-- 3. Orders (Header Transaksi + Idempotency Midtrans)
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  midtrans_order_id TEXT UNIQUE NOT NULL,
  snap_token TEXT,
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  checkout_context JSONB NOT NULL DEFAULT '{}'::jsonb, -- Menyimpan { "subdomain": "budi-ani", "invitation_id": "..." }
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_orders_user_status ON public.orders(user_id, status);

-- 4. Order Items (Detail Item per Transaksi - siap untuk Bundle, Diskon, & Laporan Omzet)
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL,
  product_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb -- Snapshot nama/slug/type saat dibeli
);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);

-- ============================================================================
-- DOMAIN 2: INVITATION CORE (Dioptimalkan untuk Service B: Invitation Engine)
-- ============================================================================

-- 5. Invitations (Proyek Undangan Milik User)
CREATE TABLE public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id), -- Referensi ke template yang dipilih
  template_slug TEXT NOT NULL, -- Denormalisasi ringan agar Service B cukup 1 query tanpa JOIN berat
  subdomain TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL, -- Default: NOW() + INTERVAL '1 year' saat paid
  schema_version INTEGER NOT NULL DEFAULT 1, -- Menjamin backward-compatibility saat scale-up fitur
  content_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  active_sections JSONB NOT NULL DEFAULT '{"cover":true,"quote":true,"couple":true,"events":true,"gallery":true,"gifts":true,"rsvp":true}'::jsonb,
  features JSONB NOT NULL DEFAULT '{"remove_watermark":false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_invitations_subdomain ON public.invitations(LOWER(subdomain));
CREATE INDEX idx_invitations_user ON public.invitations(user_id);

-- 6. Entitlements (Hak Akses Produk Digital, Upgrade Fitur, & Jasa Milik User)
CREATE TABLE public.entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  invitation_id UUID REFERENCES public.invitations(id) ON DELETE SET NULL, -- Opsional jika terkait undangan spesifik
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'consumed')),
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_entitlements_user ON public.entitlements(user_id, status);

-- 7. Guests (Daftar Tamu + Denormalisasi Counter untuk Dashboard Cepat)
CREATE TABLE public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug_name TEXT NOT NULL, -- Format URL-safe untuk ?to=
  phone_number TEXT,
  visit_count INTEGER NOT NULL DEFAULT 0,
  last_visited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(invitation_id, slug_name)
);
CREATE INDEX idx_guests_invitation ON public.guests(invitation_id);

-- 8. RSVPs (Konfirmasi Kehadiran & Buku Tamu)
CREATE TABLE public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('hadir', 'tidak_hadir', 'ragu')),
  pax INTEGER NOT NULL DEFAULT 1 CHECK (pax >= 0 AND pax <= 20),
  message TEXT,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE, -- Untuk moderasi ucapan spam oleh user
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_rsvps_invitation_visible ON public.rsvps(invitation_id, is_hidden, created_at DESC);

-- ============================================================================
-- DOMAIN 3: TELEMETRY (Terpisah & Append-Only agar Siap Partisi/Scale-Up)
-- ============================================================================

-- 9. Visit Logs (Pencatatan Kunjungan Mentah)
CREATE TABLE public.visit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL, -- Nullable jika tamu umum tanpa ?to=
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  device_type TEXT, -- 'mobile' | 'desktop' | 'tablet'
  user_agent TEXT
);
CREATE INDEX idx_visit_logs_invitation_time ON public.visit_logs(invitation_id, visited_at DESC);
```

### Aturan Row Level Security (RLS)

- **User (`auth.uid()`):** Hanya bisa membaca/mengubah `profiles`, `invitations`, `guests`, `rsvps`, `orders`, `entitlements`, dan `visit_logs` miliknya sendiri.
- **Admin (`profiles.role = 'admin'`):** Akses penuh (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) ke seluruh tabel untuk monitoring, kelola katalog, dan *impersonate edit* undangan klien.
- **Publik (`anon`):**
  - `SELECT` pada `products` di mana `is_public = true AND is_active = true`.
  - `SELECT` pada `invitations` di mana `status = 'active'` (melalui Service B).
  - `SELECT` pada `rsvps` di mana `is_hidden = false`.
  - `INSERT` pada `rsvps` dan `visit_logs` (sebaiknya melalui API Route / Edge Function dengan *rate-limit* ringan & *atomic increment* `guests.visit_count`).

---

## 4. Kontrak Data Bersama (`packages/shared`)

Agar semua template yang dibuat di `apps/invitations` 100% kompatibel dengan editor di `apps/platform`, gunakan kontrak TypeScript berikut:

```ts
export interface InvitationData {
  groom: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    instagram?: string;
    photoUrl?: string;
  };
  bride: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    instagram?: string;
    photoUrl?: string;
  };
  quote?: {
    text: string;
    source?: string;
  };
  events: Array<{
    id: string;
    title: string; // e.g., "Akad Nikah", "Resepsi"
    date: string;  // ISO Date
    startTime: string;
    endTime?: string;
    venueName: string;
    address: string;
    mapsUrl?: string;
  }>;
  gallery: string[]; // Array of Supabase Storage image URLs
  gifts: Array<{
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  }>;
  musicUrl?: string;
  coverImageUrl?: string;
}

export interface SectionConfig {
  cover: boolean;
  quote: boolean;
  couple: boolean;
  events: boolean;
  gallery: boolean;
  gifts: boolean;
  rsvp: boolean;
}

export interface FeatureFlags {
  remove_watermark: boolean;
}

export interface InvitationTemplateProps {
  data: InvitationData;
  activeSections: SectionConfig;
  guestName?: string;
  features: FeatureFlags;
  invitationId?: string;
  schemaVersion?: number;
  isPreview?: boolean;
}
```

---

## 5. Spesifikasi Fitur Mendetail

### A. Service A: Core Platform (`apps/platform`)

#### 1. Landing Page & Live Preview
- Hero section yang menjelaskan ekosistem undangan + *wedding planner*.
- Katalog template (query `products` dengan `type = 'template' AND is_public = true AND is_active = true`).
- **Modal / Halaman Live Preview:** Menampilkan `iframe` ke `apps/invitations/preview/[slug]` dengan tombol pengubah ukuran layar (**Mobile 390px vs Desktop**).
- Tombol **"Gunakan Template Ini"**: Memicu login (Google/Email) jika belum masuk, lalu mengarah ke `/checkout?template=[slug]`.

#### 2. Checkout & Midtrans Integration
- **Subdomain Checker:** Input teks subdomain dengan pengecekan *real-time* (debounce) ke tabel `invitations`. Wajib menolak *reserved words* (`www`, `admin`, `api`, `app`, `preview`, `dev`, `mail`).
- **Upsell Add-on:** Menampilkan daftar `products` aktif bertipe `digital_product`, `feature_upgrade`, dan `service` sebagai checkbox tambahan yang otomatis menghitung ulang total harga.
- **Pembayaran Midtrans Snap:**
  - Membuat record `orders` (`status = 'pending'`) beserta `order_items` dan menyimpan pilihan subdomain pada `checkout_context`.
  - Endpoint Webhook `/api/webhooks/midtrans`: Memverifikasi *signature key* Midtrans (bersifat *idempotent* terhadap `midtrans_order_id`). Jika status `settlement` / `capture`:
    1. Update `orders.status = 'paid'` & `paid_at = NOW()`.
    2. Jika ada item bertipe `template`: buat/aktifkan record `invitations` dengan `expires_at = NOW() + 1 year` dan `template_slug` yang sesuai.
    3. Untuk setiap item add-on: buat record di `entitlements` (`status = 'active'`). Jika bertipe `feature_upgrade`, langsung update `invitations.features` atau perpanjang `expires_at`.

#### 3. User Dashboard (`/dashboard`)
- **Overview & Status Undangan:** Menampilkan link subdomain aktif, tanggal kadaluarsa, dan tombol salin link / buka undangan.
- **Editor Konten (Opsi A — Terstruktur):** Form multi-tab (Mempelai, Kutipan, Acara & Maps, Upload Galeri ke Supabase Storage, Amplop Digital, Musik). Desain/warna/font dikunci sesuai template agar estetika terjaga.
- **Pengaturan Halaman (Section Toggle):** Daftar *switch* On/Off untuk `quote`, `couple`, `events`, `gallery`, `gifts`, dan `rsvp`.
- **Manajemen Tamu & Share WA:**
  - Tambah tamu satuan atau *bulk import* (satu nama per baris).
  - Otomatis generate URL `https://[subdomain].domainkamu.com/?to=[slug_name]`.
  - Editor template pesan WhatsApp (mendukung variabel `{nama_tamu}` dan `{link_undangan}`) + tombol **"Kirim via WhatsApp"** (`wa.me`).
- **Analitik Kunjungan:** Total kunjungan, jumlah tamu unik yang membuka, persentase tamu yang sudah membuka, serta tabel detail status per tamu (Sudah Dibuka / Belum + waktu terakhir dibuka).
- **RSVP & Buku Tamu:** Rekap jumlah tamu (Hadir, Tidak Hadir, Ragu, Total Pax) dan daftar ucapan dengan tombol sembunyikan (`is_hidden`) untuk moderasi spam.
- **Produk Saya & Add-on Store:** Membaca tabel `entitlements` milik user untuk menampilkan produk digital yang sudah terbuka beserta tombol aksesnya, serta etalase untuk membeli *add-on* tambahan kapan saja.

#### 4. Admin Panel (`/admin`)
Dilindungi oleh *middleware* khusus yang mengecek `profiles.role === 'admin'`.
- **Dashboard Monitoring:** Ringkasan total omzet (dari `orders` berstatus `paid`), jumlah user aktif, undangan aktif, dan transaksi terbaru.
- **Manajemen User & Impersonate Edit:** Tabel daftar user dan undangannya. Dilengkapi tombol **"Bantu Edit Undangan"** agar admin bisa langsung mengubah `content_data` dan `active_sections` milik user tertentu (untuk layanan *Terima Beres*).
- **Manajemen Katalog Produk (`products`):** Satu antarmuka terpadu untuk mengelola Template (`type = 'template'`), Produk Digital, Upgrade Fitur, dan Jasa—termasuk pengaturan harga, thumbnail, `metadata`, toggle `is_public`, serta fitur **"Assign Template Private"** ke user tertentu.
- **Manajemen Transaksi:** Daftar seluruh `orders` & `order_items` beserta status pembayaran.

---

### B. Service B: Invitation Engine (`apps/invitations`)

- **Wildcard Subdomain Middleware (`middleware.ts`):**
  - Mengekstrak `[subdomain]` dari header `host` dan melakukan *rewrite* internal ke `/[subdomain]`.
  - Query tunggal ke tabel `invitations` berdasarkan `LOWER(subdomain)`.
  - Jika tidak ditemukan → halaman 404 khusus.
  - Jika `status === 'expired'` atau `expires_at < NOW()` → halaman khusus **"Masa Aktif Undangan Telah Berakhir"**.
- **Guest Tracking:**
  - Membaca query parameter `?to=...` untuk ditampilkan di Cover undangan.
  - Mengirim request `POST` *non-blocking* ke `/api/track-visit` yang mencatat log di `visit_logs` dan menaikkan `visit_count` + `last_visited_at` pada tabel `guests` secara atomik.
- **Submit RSVP:** Form RSVP di dalam undangan mengirim `POST` ke `/api/rsvp`.
- **Watermark Guard:** Jika `features.remove_watermark === false`, komponen footer menampilkan watermark kecil platform.

---

## 6. Spesifikasi Produk Awal (MVP Seed)

Antigravity diminta menyiapkan **3 Template Undangan** dan **1 Produk Add-on** sebagai *seed data* di tabel `products`:

### A. 3 Template Undangan Pernikahan (`type = 'template'`, Mobile-First 9:16)

Ketiga template mendukung seluruh `SectionConfig` secara modular (Cover, Quote, Mempelai, Countdown & Acara, Galeri, Amplop Digital dengan tombol salin rekening, RSVP & Ucapan, serta tombol Play/Pause musik):

1. **`modern-minimal` (*Minimalist Editorial*):** Latar putih/off-white bersih, kombinasi font *serif editorial* & *sans-serif* modern, garis tipis simetris, animasi *fade-in* lembut.
2. **`classic-paper` (*Vintage Deckle-Edge*):** Nuansa kertas bertekstur hangat (ivory/cream), animasi pembuka bergaya amplop/segel lilin (*wax seal*), tipografi klasik dengan aksen emas/cokelat tua.
3. **`floral-garden` (*Romantic Botanical*):** Palet warna *sage green* dan krem pastel, ornamen dedaunan/bunga SVG ringan, nuansa romantis dan organik.

### B. 1 Produk Add-on Awal: Wedding Budget Planner (`slug = 'wedding-budget-planner'`, `type = 'digital_product'`)

- Didaftarkan di tabel `products` dengan metadata: `{ "internal_route": "/dashboard/addons/budget-planner", "delivery_url": null }`.
- Disediakan sebagai halaman/aplikasi mini interaktif di dalam `/dashboard/addons/budget-planner` (dan otomatis mendukung link eksternal Google Sheets/Notion jika `delivery_url` diisi oleh admin).
- Fitur minimal: Tabel estimasi vs biaya aktual per kategori (Venue, Katering, Dekorasi, MUA/Busana, Dokumentasi, Souvenir), status pembayaran (Belum/DP/Lunas), ringkasan total budget, dan tombol export CSV.

---

## 7. Spesifikasi Agent Skill: `create-invitation-template`

Antigravity wajib membuatkan sebuah Agent Skill di `.agent/skills/create-invitation-template/SKILL.md` agar pembuatan template undangan baru di masa depan berlangsung otomatis, rapi, dan terstandarisasi.

### Rancangan Isi `.agent/skills/create-invitation-template/SKILL.md`

````markdown
---
name: create-invitation-template
description: Membuat template undangan pernikahan baru di apps/invitations lengkap dengan struktur folder modular, auto-registration ke registry.ts, routing preview, dan migrasi database katalog produk.
---

# Skill: Create Invitation Template

Gunakan skill ini setiap kali user meminta pembuatan tema/template undangan pernikahan baru.

## Langkah Eksekusi Wajib
1. **Validasi Slug:** Pastikan parameter `slug` (kebab-case, misal: `javanese-royal`) belum ada di `apps/invitations/src/templates/`.
2. **Scaffolding Folder Template:** Buat folder `apps/invitations/src/templates/<slug>/` dengan struktur:
   - `config.ts`: Metadata template (`name`, `slug`, `defaultPrice`, `defaultSections`) dan `dummyData` yang sesuai dengan interface `InvitationData` di `packages/shared`.
   - `sections/`: Buat komponen modular (`Cover.tsx`, `Quote.tsx`, `Couple.tsx`, `Events.tsx`, `Gallery.tsx`, `Gifts.tsx`, `Rsvp.tsx`).
   - `index.tsx`: Komponen utama yang menerima `InvitationTemplateProps`, me-render section secara kondisional berdasarkan `activeSections`, menampilkan `guestName`, dan menghormati flag `features.remove_watermark`.
3. **Auto-Registration & Routing:**
   - Tambahkan entri `<slug>` ke `apps/invitations/src/templates/registry.ts` menggunakan `next/dynamic` agar kode terpisah (code-splitting).
   - Pastikan rute `/dev/preview/<slug>` dan `/preview/<slug>` otomatis mengenali `<slug>` melalui `registry.ts`.
4. **Sinkronisasi Katalog Database:**
   - Buat file SQL seed/migration baru di `packages/database/seeds/product_template_<slug>.sql` untuk meng-insert metadata template ke tabel `public.products` dengan `type = 'template'`, `slug = '<slug>'`, `is_public = true` (atau `false` jika diminta private), dan `metadata = '{"default_sections": ...}'`.
5. **Verifikasi:**
   - Jalankan `pnpm typecheck` untuk memastikan tidak ada error TypeScript terhadap `packages/shared`.
   - Informasikan URL preview lokal (`http://localhost:3001/dev/preview/<slug>`) kepada user.
````

---

## 8. Roadmap Eksekusi untuk Antigravity

Eksekusi proyek dalam **4 Fase berurutan**. Pastikan setiap fase lulus verifikasi (*build* & *typecheck* bersih) sebelum lanjut ke fase berikutnya:

- **Fase 1 — Fondasi Monorepo & Database Modular**
  - Setup Turborepo (`apps/platform`, `apps/invitations`, `packages/shared`, `packages/database`).
  - Implementasi kontrak TypeScript di `packages/shared`.
  - Jalankan SQL Migration 3-Domain (`profiles`, `products`, `orders`, `order_items`, `invitations`, `entitlements`, `guests`, `rsvps`, `visit_logs`) + RLS policies + Auth Supabase (Google & Email).

- **Fase 2 — Invitation Engine, Agent Skill & 3 Template Awal**
  - Bangun `middleware.ts` untuk wildcard subdomain, sistem `registry.ts`, API `/api/track-visit`, `/api/rsvp`, serta route `/preview/[slug]` dan `/dev/preview/[slug]`.
  - Buat Agent Skill `.agent/skills/create-invitation-template/SKILL.md`.
  - Bangun 3 template awal (`modern-minimal`, `classic-paper`, `floral-garden`).

- **Fase 3 — Core Platform, Checkout & Add-on**
  - Bangun Landing Page dengan Live Interactive Preview (`iframe`).
  - Bangun halaman Checkout (Subdomain Checker + Add-on Upsell).
  - Integrasikan Midtrans Snap API + Webhook handler untuk aktivasi otomatis (`invitations` +1 tahun & `entitlements`).
  - Bangun produk add-on awal **Wedding Budget Planner** + seed data di tabel `products`.

- **Fase 4 — User Dashboard & Admin Panel**
  - Bangun User Dashboard (Editor Konten, Section Toggle, Manajemen Tamu + Share WA, Analitik Kunjungan, Moderasi RSVP, Produk Saya/Add-on Store).
  - Bangun Admin Panel (Monitoring Transaksi, Manajemen User + Impersonate Edit, Manajemen Katalog `products` Public/Private).
