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

export default async function PlatformHomePage() {
  const app = getAdansApp();
  const [templates, publicProducts] = await Promise.all([
    app.catalog.listPublicTemplates(),
    app.catalog.listPublicProducts(),
  ]);

  const addons = publicProducts.filter((product) => product.type !== "template");

  return (
    <LandingShowcase
      templates={templates}
      addons={addons}
      invitationsBaseUrl={resolveInvitationsBaseUrl()}
    />
  );
}
