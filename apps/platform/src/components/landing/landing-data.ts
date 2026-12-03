import type { Product, SubdomainInvalidReason } from "@adans/shared";

export type TemplateCategoryKey = "all" | "minimalist" | "vintage" | "botanical";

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
  ctaLabel: string;
  ctaClass: string;
  accentSeal?: string;
}

export const DEFAULT_ADDON_OPTIONS: readonly AddonOption[] = [
  {
    slug: "wedding-budget-planner",
    name: "Wedding Budget Planner (Web + CSV)",
    description:
      "Tabel estimasi vs aktual, status DP/Lunas langsung di dasbor.",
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
      "Tim admin bantu input foto, jadwal, dan setup daftar tamu.",
    price: 99000,
    badgeLabel: "+Rp99rb",
  },
];

export const TEMPLATE_FILTER_CHIPS: ReadonlyArray<{
  key: TemplateCategoryKey;
  label: string;
}> = [
  { key: "all", label: "Semua" },
  { key: "minimalist", label: "Minimalis" },
  { key: "vintage", label: "Vintage" },
  { key: "botanical", label: "Botanical" },
];

export const TEMPLATE_VISUAL_CONFIGS: Record<string, TemplateVisualConfig> = {
  "modern-minimal": {
    badge: "Minimalis Editorial",
    backdropClass: "bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB]",
    phoneClass: "bg-white text-[#18181B] border-[#E4E4E7]",
    kickerText: "Save The Date",
    kickerClass: "text-[#52525B]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[21px] font-bold leading-tight",
    dateLine: "20 . 12 . 2026",
    dateClass: "text-[#52525B]",
    ctaLabel: "Buka Undangan",
    ctaClass: "border border-[#D4D4D8] text-[#18181B]",
  },
  "classic-paper": {
    badge: "Vintage Wax-Seal",
    backdropClass: "bg-gradient-to-br from-[#F4ECE0] to-[#E7D8C3]",
    phoneClass: "bg-[#FAF5EC] text-[#4A3728] border-[#D9C5AA]",
    kickerText: "The Wedding",
    kickerClass: "text-[#7A5734]",
    couplePreview: "Dimas & Tari",
    coupleClass: "font-serif text-[21px] italic font-semibold leading-tight",
    dateLine: "26 . 12 . 2026",
    dateClass: "text-[#6D5239]",
    ctaLabel: "Buka Amplop",
    ctaClass: "bg-[#5C4028] text-[#FAF5EC]",
    accentSeal: "DT",
  },
  "floral-garden": {
    badge: "Romantic Botanical",
    backdropClass: "bg-gradient-to-br from-[#E2EDE6] to-[#CFE2D7]",
    phoneClass: "bg-[#F7FAF8] text-[#1E3A2F] border-[#BBD4C6]",
    kickerText: "Walimatul Ursy",
    kickerClass: "text-[#2D5A47]",
    couplePreview: "Ilham & Aulia",
    coupleClass: "font-script text-[24px] text-[#2D5A47] leading-tight",
    dateLine: "Sage Garden Edition",
    dateClass: "text-[#2D5A47]",
    ctaLabel: "Lihat Undangan",
    ctaClass: "bg-[#2D5A47] text-white",
  },
  "traditional-java": {
    badge: "Kraton Sogan & Wayang",
    backdropClass: "bg-gradient-to-br from-[#D8CFC9] to-[#C9BEB6]",
    phoneClass: "bg-[#EFE9E4] text-[#3B1F0D] border-[#C59B5F]",
    kickerText: "The Wedding Of",
    kickerClass: "text-[#5A574E]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[21px] italic font-semibold leading-tight",
    dateLine: "Kraton Jawa Edition",
    dateClass: "text-[#5A574E]",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#3B1F0D] text-[#EFE9E4]",
    accentSeal: "TJ",
  },
  "luxurious-javanese": {
    badge: "Royal Champagne Gold",
    backdropClass: "bg-gradient-to-br from-[#EDF5F7] to-[#DCE9EC]",
    phoneClass: "bg-[#FAFEFF] text-[#1E2A2F] border-[#D8BB83]",
    kickerText: "The Wedding Of",
    kickerClass: "text-[#9E7B3B]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[21px] font-semibold leading-tight",
    dateLine: "Royal Pendopo Edition",
    dateClass: "text-[#5C6F75]",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#D8BB83] text-[#1E2A2F]",
  },
  "seri-kesuma": {
    badge: "Nusantara Songket",
    backdropClass: "bg-gradient-to-br from-[#F2E5DC] to-[#E6CFC2]",
    phoneClass: "bg-[#FAF3EE] text-[#4A221D] border-[#A05A4F]",
    kickerText: "The Wedding Of",
    kickerClass: "text-[#A05A4F]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[21px] italic font-semibold leading-tight",
    dateLine: "Terracotta Songket",
    dateClass: "text-[#784239]",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#A05A4F] text-white",
    accentSeal: "SK",
  },
  "romantic-gothic": {
    badge: "Nocturnal Velvet",
    backdropClass: "bg-gradient-to-br from-[#261C24] to-[#141115]",
    phoneClass: "bg-[#1D181F] text-[#F4ECEB] border-[#A05A4F]",
    kickerText: "The Wedding Of",
    kickerClass: "text-[#C4B2B0]",
    couplePreview: "Raka & Nadia",
    coupleClass: "font-serif text-[21px] italic font-semibold leading-tight",
    dateLine: "Crimson Cathedral",
    dateClass: "text-[#C4B2B0]",
    ctaLabel: "Buka Undangan",
    ctaClass: "bg-[#8B2635] text-[#F4ECEB]",
  },
  lovelisse: {
    badge: "Pearl & Rosewood",
    backdropClass: "bg-gradient-to-br from-[#F3EAE5] to-[#E9D8CE]",
    phoneClass: "bg-[#FAF5F2] text-[#2C1E1E] border-[#C8A27C]",
    kickerText: "The Wedding Of",
    kickerClass: "text-[#7D4E4D]",
    couplePreview: "Reyhan & Rahayu",
    coupleClass: "font-serif text-[20px] italic font-semibold leading-tight",
    dateLine: "Lovelisse Signature",
    dateClass: "text-[#7D4E4D]",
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
      "Masa aktif default adalah 1 tahun sejak pembayaran lunas. Jika membutuhkan durasi lebih lama untuk arsip kenangan atau perubahan jadwal, Anda bisa membeli add-on Perpanjang +1 Tahun dari dasbor.",
    defaultOpen: true,
  },
  {
    id: "no-photos",
    question: "Apakah undangan bisa dibuat tanpa foto prewedding?",
    answer:
      "Bisa. Melalui pengaturan Section Toggle, Anda cukup mematikan tab Galeri atau menggunakan tipografi ilustrasi bawaan template.",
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
];

export function resolveTemplateCategory(
  product: Product
): Exclude<TemplateCategoryKey, "all"> {
  const raw =
    typeof product.metadata.category === "string"
      ? product.metadata.category.toLowerCase()
      : "";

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
