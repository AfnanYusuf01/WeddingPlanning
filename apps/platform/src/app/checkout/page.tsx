import { getAdansApp } from "@adans/core";
import type { Invitation, Order, Product } from "@adans/shared";
import { HeartHandshake, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireServerAuthSession } from "@/lib/auth-session";
import { resolveRootDomain } from "@/lib/utils";

export const dynamic = "force-dynamic";

const SLUG_ALIASES: Record<string, string> = {
  remove_watermark: "remove-watermark",
  extend_1_year: "extend-1-year",
};

interface CheckoutPageProps {
  searchParams: Promise<{
    invitationId?: string | string[];
    addon?: string | string[];
    addons?: string | string[];
  }>;
}

function firstParam(raw?: string | string[]): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function parseAddonParams(
  addonParam?: string | string[],
  addonsParam?: string | string[],
  validSlugs?: Set<string>
): string[] {
  const tokens: string[] = [];
  const collect = (raw?: string | string[]) => {
    if (!raw) return;
    const list = Array.isArray(raw) ? raw : [raw];
    for (const entry of list) {
      for (const part of entry.split(",")) {
        const trimmed = part.trim();
        if (trimmed) tokens.push(trimmed);
      }
    }
  };
  collect(addonParam);
  collect(addonsParam);

  const selected: string[] = [];
  for (const token of tokens) {
    const resolved =
      validSlugs?.has(token) ? token : (SLUG_ALIASES[token] ?? token);
    if ((!validSlugs || validSlugs.has(resolved)) && !selected.includes(resolved)) {
      selected.push(resolved);
    }
  }
  return selected;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  const invitationId = firstParam(params.invitationId);
  const addonParam = firstParam(params.addon);
  const addonsParam = firstParam(params.addons);

  const query = new URLSearchParams();
  if (invitationId) query.set("invitationId", invitationId);
  if (addonParam) query.set("addon", addonParam);
  if (addonsParam) query.set("addons", addonsParam);
  const currentPath = query.toString()
    ? `/checkout?${query.toString()}`
    : "/checkout";

  const session = await requireServerAuthSession(currentPath);
  const app = getAdansApp();

  const [userInvitations, addonProducts, userOrders] = await Promise.all([
    app.invitations.listByUser(session.userId),
    app.commerce.listAddonStoreProducts(),
    app.commerce.listOrdersByUser(session.userId),
  ]);

  let targetInvitation: Invitation | null = null;
  let targetTemplate: Product | null = null;
  let invitationLoadError: string | null = null;

  if (invitationId) {
    const found = await app.persistence.getInvitationById(invitationId);
    if (!found) {
      invitationLoadError = "Undangan yang dipilih untuk checkout tidak ditemukan.";
    } else if (found.userId !== session.userId) {
      invitationLoadError = "Anda tidak memiliki akses untuk melakukan checkout pada undangan ini.";
    } else {
      targetInvitation = found;
      targetTemplate =
        (await app.persistence.getProductById(found.productId)) ??
        (await app.persistence.getProductBySlug(found.templateSlug));
    }
  }

  const eligibleInvitations = userInvitations.filter(
    (inv) => inv.status !== "draft"
  );

  const validAddonSlugs = new Set(addonProducts.map((p) => p.slug));
  const initialSelectedAddonSlugs = parseAddonParams(
    params.addon,
    params.addons,
    validAddonSlugs
  );

  const initialConflictOrder: Order | null =
    targetInvitation && targetInvitation.status === "draft"
      ? (userOrders.find(
          (order) =>
            order.status === "paid" &&
            order.checkoutContext?.subdomain_conflict === true &&
            (order.checkoutContext.invitation_id === targetInvitation.id ||
              order.checkoutContext.invitationId === targetInvitation.id)
        ) ?? null)
      : null;

  const isMidtransConfigured = Boolean(process.env.MIDTRANS_SERVER_KEY?.trim());
  const midtransClientKey =
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() || null;
  const midtransIsProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

  return (
    <div className="min-h-dvh bg-[#EFF6F1] text-[#101C15]">
      <header className="sticky top-0 z-20 border-b border-[rgba(19,58,39,0.1)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full text-sm font-extrabold tracking-tight text-[#133A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#133A27] to-[#1B4D35] text-[#FBCFE8]">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-extrabold">
              Adans Organizer
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/addons"
              className={buttonClasses("ghost", "sm")}
            >
              Produk &amp; Add-on
            </Link>
            <Link href="/dashboard" className={buttonClasses("outline", "sm")}>
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {invitationLoadError ? (
          <Card className="mx-auto max-w-lg text-center">
            <CardHeader>
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FCE7F0] text-[#C81E56]">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="mt-3 text-2xl">
                Checkout Tidak Dapat Dilanjutkan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[#3A4A41]">{invitationLoadError}</p>
              <Link href="/dashboard" className={buttonClasses("primary", "md")}>
                Kembali ke Daftar Undangan
              </Link>
            </CardContent>
          </Card>
        ) : (
          <CheckoutView
            userEmail={session.email}
            userFullName={session.fullName}
            targetInvitation={targetInvitation}
            targetTemplate={targetTemplate}
            eligibleInvitations={eligibleInvitations}
            addonProducts={addonProducts}
            initialSelectedAddonSlugs={initialSelectedAddonSlugs}
            initialConflictOrder={initialConflictOrder}
            isMidtransConfigured={isMidtransConfigured}
            midtransClientKey={midtransClientKey}
            midtransIsProduction={midtransIsProduction}
            rootDomain={resolveRootDomain()}
          />
        )}
      </main>
    </div>
  );
}
