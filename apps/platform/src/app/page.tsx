import { getAdansApp } from "@adans/core";
import { LandingShowcase } from "@/components/landing/landing-showcase";

export const dynamic = "force-dynamic";

function resolveInvitationsBaseUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_INVITATIONS_URL ||
    process.env.NEXT_PUBLIC_INVITATIONS_ORIGIN ||
    "http://localhost:3001";
  return configured.replace(/\/$/, "");
}

function resolveWhatsAppNumber(
  addons: Awaited<ReturnType<ReturnType<typeof getAdansApp>["catalog"]["listPublicProducts"]>>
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

export default async function PlatformHomePage() {
  const app = getAdansApp();
  const [templates, publicProducts] = await Promise.all([
    app.catalog.listPublicTemplates(),
    app.catalog.listPublicProducts(),
  ]);

  const addons = publicProducts.filter((product) => product.type !== "template");
  const whatsappNumber = resolveWhatsAppNumber(addons);

  return (
    <LandingShowcase
      templates={templates}
      addons={addons}
      invitationsBaseUrl={resolveInvitationsBaseUrl()}
      whatsappNumber={whatsappNumber}
    />
  );
}
