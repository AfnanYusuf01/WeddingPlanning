import { getAdansApp } from "@adans/core";
import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Undangan Digital 3D — Adans Organizer",
  description:
    "Jelajahi seluruh koleksi tema undangan pernikahan digital 3D khas Indonesia — adat Jawa, Nusantara songket, taman tropis, minimalis, hingga resepsi malam.",
};

function resolveWhatsAppNumber(
  addons: Awaited<
    ReturnType<ReturnType<typeof getAdansApp>["catalog"]["listPublicProducts"]>
  >
): string {
  const concierge = addons.find((item) => item.slug === "jasa-terima-beres");
  const raw = concierge?.metadata.whatsapp_number;
  if (typeof raw === "string") {
    const digits = raw.replace(/[^0-9]/g, "");
    if (digits.length >= 8) {
      return digits;
    }
  }
  return "6281234567890";
}

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; urut?: string }>;
}) {
  const app = getAdansApp();
  const [templates, publicProducts, params] = await Promise.all([
    app.catalog.listPublicTemplates(),
    app.catalog.listPublicProducts(),
    searchParams,
  ]);

  const addons = publicProducts.filter((product) => product.type !== "template");
  const whatsappNumber = resolveWhatsAppNumber(addons);

  return (
    <CatalogBrowser
      templates={templates}
      whatsappNumber={whatsappNumber}
      initialCategory={params.kategori}
      initialQuery={params.q}
      initialSort={params.urut}
    />
  );
}
