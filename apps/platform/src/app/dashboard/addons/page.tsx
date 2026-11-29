import { getAdansApp } from "@adans/core";
import { AddonsStoreView } from "@/components/dashboard/addons-store-view";
import { requireServerAuthSession } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function DashboardAddonsPage() {
  const session = await requireServerAuthSession("/dashboard/addons");
  const app = getAdansApp();

  const [entitlements, addonProducts, invitations] = await Promise.all([
    app.commerce.listUserEntitlements(session.userId),
    app.commerce.listAddonStoreProducts(),
    app.invitations.listByUser(session.userId),
  ]);

  return (
    <AddonsStoreView
      userEmail={session.email}
      userFullName={session.fullName}
      entitlements={entitlements}
      addonProducts={addonProducts}
      invitations={invitations}
    />
  );
}
