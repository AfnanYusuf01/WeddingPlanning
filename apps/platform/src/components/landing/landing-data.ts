import type { Product, SubdomainInvalidReason } from "@adans/shared";

export type TemplateCategoryKey =
  | "all"
  | "minimalist"
  | "vintage"
  | "botanical"
  | "glamour";

export interface AddonOption {
  slug: string;
  name: string;
  description: string;
  price: number;
  badgeLabel: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface TemplateVisualConfig {
  badge: string;
  backdropClass: string;
  phoneClass: string;
  kickerText: string;
  kickerClass: string;
  couplePreview: string;
  coupleClass: string;
  dateLine: string;
  dateClass: string;
  venueLine: string;
  ctaLabel: string;
  ctaClass: string;
  accentSeal?: string;
}

export const DEFAULT_WHATSAPP_NUMBER = "6281234567890";

export function buildWhatsAppConsultUrl(
  phoneNumber = DEFAULT_WHATSAPP_NUMBER,
  customMessage = "Halo Adans Organizer, saya ingin berkonsultasi mengenai undangan pernikahan digital."
): string {
  const digits = phoneNumber.replace(/[^0-9]/g, "") || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(customMessage)}`;
}

export const DEFAULT_ADDON_OPTIONS: readonly AddonOption[] = [
  {
    slug: "wedding-budget-planner",
    name: "Wedding Budget Planner",
    description:
      "Tabel estimasi vs biaya aktual, status DP/Lunas per vendor, dan ekspor CSV.",
    price: 49000,
    badgeLabel: "+Rp49rb",
  },
  {
    slug: "remove-watermark",
    name: "Hapus Watermark Platform",
    description: "Tampilan footer bersih 100% atas nama mempelai.",
    price: 35000,
    badgeLabel: "+Rp35rb",
  },
  {
    slug: "jasa-terima-beres",
    name: "Jasa Terima Beres",
    description:
      "Tim admin bantu input data mempelai, jadwal, foto, dan daftar tamu.",
    price: 99000,
    badgeLabel: "+Rp99rb",
  },
];

export const TEMPLATE_FILTER_CHIPS: ReadonlyArray<{
  key: TemplateCategoryKey;
  label: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "vintage", label: "Adat & Klasik" },
  { key: "botanical", label: "Taman & Floral" },
  { key: "minimalist", label: "Minimalis" },
  { key: "glamour", label: "Elegan Malam" },
];

export const TEMPLATE_VISUAL_CONFIGS: Record<string, TemplateVisualConfig> = {
  "modern-minimal": {
    badge: "Minimalis Modern",
    backdropClass: "bg-[#EAE6DF]",
    phoneClass: "bg-[#FFFFFF] text-[#18181B] border-[#E4E4E7]",
    kickerText: "Undangan Pernikahan",
    kickerClass: "text-[#52525B]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[22px] font-semibold leading-tight",
    dateLine: "20 . 12 . 2026",
    dateClass: "text-[#52525B]",
    venueLine: "Jakarta Selatan",
    ctaLabel: "Buka Undangan",
    ctaClass: "border border-[#18181B]/25 text-[#18181B]",
  },
  "classic-paper": {
    badge: "Klasik & Lamaran",
    backdropClass: "bg-[#E9DFD0]",
    phoneClass: "bg-[#FAF5EC] text-[#4A3728] border-[#D9C5AA]",
    kickerText: "Akad & Resepsi",
    kickerClass: "text-[#7A5734]",
    couplePreview: "Dimas & Tari",
    coupleClass: "font-serif text-[22px] italic font-semibold leading-tight",
    dateLine: "26 . 12 . 2026",
    dateClass: "text-[#6D5239]",
    venueLine: "Yogyakarta",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#5C4028] text-[#FAF5EC]",
    accentSeal: "DT",
  },
  "floral-garden": {
    badge: "Taman Tropis 3D",
    backdropClass: "bg-[#DDE6DF]",
    phoneClass: "bg-[#F7FAF8] text-[#1E3A2F] border-[#BBD4C6]",
    kickerText: "Walimatul Ursy",
    kickerClass: "text-[#2D5A47]",
    couplePreview: "Ilham & Aulia",
    coupleClass: "font-script text-[26px] text-[#2D5A47] leading-tight",
    dateLine: "14 . 02 . 2027",
    dateClass: "text-[#2D5A47]",
    venueLine: "Ubud, Bali",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#2D5A47] text-white",
  },
  "traditional-java": {
    badge: "Adat Jawa Keraton",
    backdropClass: "bg-[#D9CEC4]",
    phoneClass: "bg-[#EFE9E4] text-[#3B1F0D] border-[#C59B5F]",
    kickerText: "Pawiwahan Ageng",
    kickerClass: "text-[#5A574E]",
    couplePreview: "Bagas & Sekar",
    coupleClass: "font-serif text-[22px] italic font-semibold leading-tight",
    dateLine: "24 . 01 . 2027",
    dateClass: "text-[#5A574E]",
    venueLine: "Yogyakarta",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#3B1F0D] text-[#EFE9E4]",
    accentSeal: "TJ",
  },
  "luxurious-javanese": {
    badge: "Resepsi Mewah",
    backdropClass: "bg-[#E2E8E9]",
    phoneClass: "bg-[#FAFEFF] text-[#1E2A2F] border-[#D8BB83]",
    kickerText: "Undangan Resepsi",
    kickerClass: "text-[#8A6932]",
    couplePreview: "Satrio & Laras",
    coupleClass: "font-serif text-[22px] font-semibold leading-tight",
    dateLine: "06 . 02 . 2027",
    dateClass: "text-[#52656B]",
    venueLine: "Surakarta",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#D8BB83] text-[#1E2A2F]",
  },
  "seri-kesuma": {
    badge: "Adat Nusantara Songket",
    backdropClass: "bg-[#E6D6CC]",
    phoneClass: "bg-[#FAF3EE] text-[#4A221D] border-[#B67E71]",
    kickerText: "Baralek Gadang",
    kickerClass: "text-[#8F4A40]",
    couplePreview: "Fajar & Naya",
    coupleClass: "font-serif text-[22px] italic font-semibold leading-tight",
    dateLine: "16 . 01 . 2027",
    dateClass: "text-[#6D3B32]",
    venueLine: "Padang",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#8F4A40] text-white",
    accentSeal: "SK",
  },
  "romantic-gothic": {
    badge: "Resepsi Malam Elegan",
    backdropClass: "bg-[#231C20]",
    phoneClass: "bg-[#1A151B] text-[#F4ECEB] border-[#8D4A54]",
    kickerText: "Resepsi Malam",
    kickerClass: "text-[#CBB8B6]",
    couplePreview: "Arif & Clara",
    coupleClass: "font-serif text-[22px] italic font-semibold leading-tight",
    dateLine: "12 . 03 . 2027",
    dateClass: "text-[#CBB8B6]",
    venueLine: "Jakarta",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#7D2340] text-[#F4ECEB]",
  },
  lovelisse: {
    badge: "Romantis Lembut",
    backdropClass: "bg-[#EAE0DA]",
    phoneClass: "bg-[#FAF5F2] text-[#2C1E1E] border-[#C8A27C]",
    kickerText: "Undangan Pernikahan",
    kickerClass: "text-[#7D4E4D]",
    couplePreview: "Reyhan & Rahayu",
    coupleClass: "font-serif text-[21px] italic font-semibold leading-tight",
    dateLine: "28 . 02 . 2027",
    dateClass: "text-[#7D4E4D]",
    venueLine: "Bandung",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#7D4E4D] text-white",
  },
};

export const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    id: "validity",
    question:
      "Berapa lama masa aktif undangan dan bagaimana jika acara ditunda?",
    answer:
      "Masa aktif default adalah 1 tahun sejak pembayaran lunas. Jika membutuhkan durasi lebih lama untuk arsip kenangan atau perubahan jadwal, Anda bisa membeli add-on Perpanjang +1 Tahun langsung dari dasbor.",
    defaultOpen: true,
  },
  {
    id: "no-photos",
    question: "Apakah undangan bisa dibuat tanpa foto prewedding?",
    answer:
      "Bisa. Melalui pengaturan Section Toggle, Anda cukup mematikan tab Galeri atau menggunakan tipografi ilustrasi bawaan template sehingga tampilan tetap utuh dan proporsional.",
  },
  {
    id: "whatsapp-links",
    question: "Bagaimana cara kerja link nama tamu WhatsApp?",
    answer:
      "Masukkan daftar tamu secara satuan atau bulk paste di dasbor. Sistem otomatis membuat link unik ?to=nama-tamu dan tombol 'Kirim via WhatsApp' dengan pesan yang dapat disesuaikan.",
  },
  {
    id: "draft-first",
    question: "Apakah saya bisa mengisi data dan mencoba preview sebelum membayar?",
    answer:
      "Tentu. Anda dapat membuat draft Invitation gratis, mengisi detail mempelai, jadwal acara, dan melihat Private Preview terlebih dahulu sebelum memilih Subdomain dan checkout via Midtrans.",
  },
  {
    id: "terima-beres",
    question: "Bagaimana jika saya tidak sempat mengisi data undangan sendiri?",
    answer:
      "Pilih add-on Jasa Terima Beres saat checkout atau dari dasbor. Tim admin akan membantu menginput data mempelai, jadwal acara, galeri foto, serta daftar tamu Anda melalui komunikasi WhatsApp.",
  },
  {
    id: "payment",
    question: "Metode pembayaran apa saja yang tersedia dan kapan undangan aktif?",
    answer:
      "Pembayaran diproses resmi melalui Midtrans Snap (QRIS, Virtual Account, dan E-Wallet). Setelah pembayaran terkonfirmasi otomatis, subdomain langsung aktif detik itu juga tanpa perlu mengirim bukti transfer manual.",
  },
];

export function resolveTemplateCategory(
  product: Product
): Exclude<TemplateCategoryKey, "all"> {
  const raw =
    typeof product.metadata.category === "string"
      ? product.metadata.category.toLowerCase()
      : "";

  if (
    raw.includes("glamour") ||
    raw.includes("velvet") ||
    raw.includes("gothic") ||
    product.slug.includes("gothic")
  ) {
    return "glamour";
  }
  if (raw.includes("vintage") || product.slug.includes("classic")) {
    return "vintage";
  }
  if (
    raw.includes("botanical") ||
    raw.includes("floral") ||
    product.slug.includes("floral")
  ) {
    return "botanical";
  }
  return "minimalist";
}

export function resolveTemplateVisual(product: Product): TemplateVisualConfig {
  const config = TEMPLATE_VISUAL_CONFIGS[product.slug];
  if (config) {
    return config;
  }

  const category = resolveTemplateCategory(product);
  if (category === "vintage") {
    return TEMPLATE_VISUAL_CONFIGS["classic-paper"];
  }
  if (category === "botanical") {
    return TEMPLATE_VISUAL_CONFIGS["floral-garden"];
  }
  return {
    ...TEMPLATE_VISUAL_CONFIGS["modern-minimal"],
    badge:
      typeof product.metadata.tagline === "string"
        ? product.metadata.tagline
        : "Template Kurasi",
    couplePreview: product.name,
  };
}

function toAddonOption(product: Product, fallbackDescription = ""): AddonOption {
  const shortPrice =
    product.price >= 1000 && product.price % 1000 === 0
      ? `+Rp${product.price / 1000}rb`
      : `+Rp${product.price.toLocaleString("id-ID")}`;

  return {
    slug: product.slug,
    name: product.name,
    description: product.description ?? fallbackDescription,
    price: product.price,
    badgeLabel: shortPrice,
  };
}

export function resolveCatalogAddons(publicProducts: Product[]): AddonOption[] {
  const bySlug = new Map(publicProducts.map((product) => [product.slug, product]));

  const coreOptions = DEFAULT_ADDON_OPTIONS.map((fallback) => {
    const product = bySlug.get(fallback.slug);
    return product ? toAddonOption(product, fallback.description) : fallback;
  });

  const coreSlugs = new Set(DEFAULT_ADDON_OPTIONS.map((item) => item.slug));
  const extraOptions = publicProducts
    .filter((product) => product.type !== "template" && !coreSlugs.has(product.slug))
    .map((product) => toAddonOption(product));

  return [...coreOptions, ...extraOptions];
}

export function getSubdomainStatusLabel(
  reason: SubdomainInvalidReason | "available" | "checking" | "error"
): { label: string; tone: "sage" | "destructive" | "neutral" } {
  switch (reason) {
    case "available":
      return { label: "Tersedia", tone: "sage" };
    case "too_short":
      return { label: "Min. 3 karakter", tone: "destructive" };
    case "too_long":
      return { label: "Maks. 63 karakter", tone: "destructive" };
    case "invalid_format":
      return { label: "Format tidak valid", tone: "destructive" };
    case "reserved":
      return { label: "Direservasi", tone: "destructive" };
    case "taken":
      return { label: "Sudah dipakai", tone: "destructive" };
    case "checking":
      return { label: "Memeriksa...", tone: "neutral" };
    case "error":
      return { label: "Gagal memeriksa", tone: "destructive" };
  }
}
