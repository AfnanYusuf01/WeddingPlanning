"use client";

import type { EnrichedEntitlement } from "@adans/core";
import { sanitizeHttpUrl, type Invitation, type Product } from "@adans/shared";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  WiseScrollReveal,
  WiseTilt3DCard,
} from "@/components/ui/wise-3d-motion";
import { formatIdr } from "@/lib/utils";

export interface AddonsStoreViewProps {
  userEmail: string;
  userFullName: string | null;
  entitlements: EnrichedEntitlement[];
  addonProducts: Product[];
  invitations: Invitation[];
}

function getShortProductName(product: Product): string {
  switch (product.slug) {
    case "remove-watermark":
      return "Hapus Watermark";
    case "extend-1-year":
      return "Perpanjang +1 Tahun";
    case "jasa-terima-beres":
      return "Terima Beres";
    default:
      return product.name;
  }
}

function isInvitationScopedAddon(
  product: Product,
  productBySlug: Map<string, Product>
): boolean {
  if (product.type === "feature_upgrade") return true;
  if (
    product.type === "bundle" &&
    Array.isArray(product.metadata.included_slugs)
  ) {
    return product.metadata.included_slugs.some((slug) => {
      const included =
        typeof slug === "string" ? productBySlug.get(slug) : undefined;
      return included?.type === "feature_upgrade";
    });
  }
  return false;
}

function buildTerimaBeresWhatsappUrl(
  whatsappNumber: string,
  userLabel: string,
  invitation?: Invitation
): string {
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "") || "6281234567890";
  const invitationPart = invitation
    ? ` untuk undangan ${invitation.contentData.groom.nickName} & ${invitation.contentData.bride.nickName}${
        invitation.subdomain ? ` (${invitation.subdomain})` : ""
      }`
    : "";
  const message = `Halo Admin Adans Organizer, saya ${userLabel} sudah mengaktifkan Jasa Terima Beres${invitationPart}. Berikut data mempelai, jadwal acara, dan foto untuk dibantu setup.`;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function AddonsStoreView({
  userEmail,
  userFullName,
  entitlements,
  addonProducts,
  invitations,
}: AddonsStoreViewProps) {
  const activeInvitations = useMemo(
    () => invitations.filter((inv) => inv.status !== "draft"),
    [invitations]
  );
  const draftInvitations = useMemo(
    () => invitations.filter((inv) => inv.status === "draft"),
    [invitations]
  );

  const [selectedInvitationId, setSelectedInvitationId] = useState<string>(
    activeInvitations[0]?.id ?? ""
  );

  const invitationById = useMemo(
    () => new Map(invitations.map((inv) => [inv.id, inv])),
    [invitations]
  );

  const productBySlug = useMemo(
    () => new Map(addonProducts.map((p) => [p.slug, p])),
    [addonProducts]
  );

  const unlockedProductSlugs = useMemo(
    () =>
      new Set(
        entitlements
          .map((item) => item.product?.slug)
          .filter((slug): slug is string => Boolean(slug))
      ),
    [entitlements]
  );

  const selectedInvitation = invitationById.get(selectedInvitationId);
  const userLabel = userFullName?.trim() || userEmail;

  return (
    <div className="space-y-10 overflow-x-clip">
      <WiseScrollReveal>
        <section className="flex flex-col gap-4 border-b border-[#C8DDD0] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="blush">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekosistem Add-on &amp; Entitlement</span>
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight uppercase text-[#101C15] sm:text-4xl">
              Produk Saya &amp; Add-on Store
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#3A4A41]">
              Kelola produk digital dan layanan yang sudah terbuka untuk akun
              Anda, atau tambahkan upgrade fitur pada undangan yang sudah aktif.
            </p>
          </div>

          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            innerClassName="rounded-2xl border border-[#133A27] bg-[#133A27] px-5 py-3.5 text-left text-white shadow-[0_14px_30px_-16px_rgba(19,58,39,0.55)] sm:text-right"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FBCFE8]">
              Entitlement Aktif
            </p>
            <p className="mt-0.5 font-display text-3xl font-extrabold text-white tabular-nums">
              {entitlements.length}
            </p>
          </WiseTilt3DCard>
        </section>
      </WiseScrollReveal>

      {/* Produk Saya (Unlocked Entitlements) */}
      <section aria-labelledby="my-products-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#D9F5E3] text-[#133A27]">
            <PackageCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <h2
            id="my-products-heading"
            className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#101C15]"
          >
            Produk Saya
          </h2>
        </div>

        {entitlements.length === 0 ? (
          <Card className="border-dashed border-[#C8DDD0] bg-white/80 p-8 text-center">
            <p className="font-display text-xl font-extrabold tracking-tight text-[#101C15]">
              Belum ada Add-on yang terbuka
            </p>
            <p className="mt-1.5 text-sm text-[#3A4A41]">
              Pilih Wedding Budget Planner, Hapus Watermark, Perpanjang +1
              Tahun, atau Jasa Terima Beres di etalase bawah ini.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {entitlements.map((ent, index) => {
              const product = ent.product;
              if (!product) return null;

              const targetInv = ent.invitationId
                ? invitationById.get(ent.invitationId)
                : undefined;

              const isBudgetPlanner =
                product.slug === "wedding-budget-planner" ||
                typeof product.metadata.internal_route === "string";
              const isTerimaBeres =
                product.slug === "jasa-terima-beres" ||
                product.metadata.service_key === "terima_beres";

              const internalRoute =
                typeof product.metadata.internal_route === "string"
                  ? product.metadata.internal_route
                  : "/dashboard/addons/budget-planner";
              const deliveryUrl = sanitizeHttpUrl(product.metadata.delivery_url);
              const whatsappNumber =
                typeof product.metadata.whatsapp_number === "string"
                  ? product.metadata.whatsapp_number
                  : "6281234567890";

              return (
                <WiseScrollReveal
                  key={ent.id}
                  delay={Math.min(index * 0.04, 0.16)}
                >
                  <Card className="flex h-full flex-col border-[#C8DDD0]">
                    <CardHeader>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="sage">
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Aktif</span>
                        </Badge>
                        {targetInv ? (
                          <Badge variant="default">
                            {targetInv.subdomain ??
                              `${targetInv.contentData.groom.nickName} & ${targetInv.contentData.bride.nickName}`}
                          </Badge>
                        ) : (
                          <Badge variant="default">Akses Akun</Badge>
                        )}
                      </div>
                      <CardTitle className="mt-3 text-xl">
                        {product.name}
                      </CardTitle>
                      <CardDescription>{product.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 text-xs text-[#3A4A41]">
                      {targetInv &&
                      product.metadata.feature_key === "extend_1_year" &&
                      targetInv.expiresAt ? (
                        <p className="inline-flex items-center gap-1.5 font-bold text-[#133A27]">
                          <CalendarClock
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            Aktif hingga{" "}
                            {new Date(targetInv.expiresAt).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </p>
                      ) : null}
                    </CardContent>

                    {isBudgetPlanner || deliveryUrl || isTerimaBeres ? (
                      <CardFooter className="flex-wrap border-t border-[#C8DDD0] pt-4">
                        {isBudgetPlanner ? (
                          <Link
                            href={internalRoute}
                            className={buttonClasses("sage", "sm")}
                          >
                            <span>Buka Wedding Budget Planner</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}

                        {deliveryUrl ? (
                          <a
                            href={deliveryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonClasses("outline", "sm")}
                          >
                            <span>Buka Spreadsheet Eksternal</span>
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        ) : null}

                        {isTerimaBeres ? (
                          <a
                            href={buildTerimaBeresWhatsappUrl(
                              whatsappNumber,
                              userLabel,
                              targetInv
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonClasses("sage", "sm")}
                          >
                            <MessageCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Kirim Data via WhatsApp ke Admin</span>
                          </a>
                        ) : null}
                      </CardFooter>
                    ) : null}
                  </Card>
                </WiseScrollReveal>
              );
            })}
          </div>
        )}
      </section>

      {/* Add-on Store */}
      <section aria-labelledby="addon-store-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FCE7F0] text-[#9D174D]">
              <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <h2
              id="addon-store-heading"
              className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#101C15]"
            >
              Add-on Store
            </h2>
          </div>

          {activeInvitations.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="store-target-invitation"
                className="text-xs font-bold text-[#3A4A41]"
              >
                Terapkan upgrade ke undangan:
              </label>
              <select
                id="store-target-invitation"
                value={selectedInvitationId}
                onChange={(e) => setSelectedInvitationId(e.target.value)}
                className="h-9 rounded-full border border-[#C8DDD0] bg-white px-3.5 text-xs font-bold text-[#101C15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
              >
                {activeInvitations.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.subdomain ?? inv.templateSlug} (
                    {inv.contentData.groom.nickName} &amp;{" "}
                    {inv.contentData.bride.nickName})
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {addonProducts.map((addon, index) => {
            const scoped = isInvitationScopedAddon(addon, productBySlug);
            const alreadyBudgetUnlocked =
              addon.slug === "wedding-budget-planner" &&
              unlockedProductSlugs.has("wedding-budget-planner");
            const alreadyWatermarkRemoved =
              addon.slug === "remove-watermark" &&
              Boolean(selectedInvitation?.features.remove_watermark);
            const isBundle = addon.type === "bundle";

            const targetId = selectedInvitationId || draftInvitations[0]?.id;
            const checkoutHref =
              scoped && targetId
                ? `/checkout?addon=${encodeURIComponent(addon.slug)}&invitationId=${encodeURIComponent(targetId)}`
                : `/checkout?addon=${encodeURIComponent(addon.slug)}`;

            const cardElement = (
              <Card
                className={`flex h-full flex-col transition-colors ${
                  isBundle
                    ? "border-[#133A27] bg-[#133A27] text-white shadow-[0_22px_48px_-26px_rgba(19,58,39,0.65)]"
                    : "border-[#C8DDD0] hover:border-[#C81E56]/45"
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={isBundle ? "blush" : "default"}
                      className={
                        isBundle
                          ? "border-[#FBCFE8] bg-[#FBCFE8] text-[#133A27]"
                          : undefined
                      }
                    >
                      {isBundle
                        ? "Hemat Paket"
                        : addon.type === "feature_upgrade"
                          ? "Upgrade Undangan"
                          : addon.type === "service"
                            ? "Layanan Admin"
                            : "Produk Digital"}
                    </Badge>
                    <span
                      className={`font-display text-xl font-extrabold tabular-nums ${
                        isBundle ? "text-[#8EE8B6]" : "text-[#133A27]"
                      }`}
                    >
                      {formatIdr(addon.price)}
                    </span>
                  </div>
                  <CardTitle
                    className={`mt-3 text-xl ${
                      isBundle ? "text-white" : "text-[#101C15]"
                    }`}
                  >
                    {addon.name}
                  </CardTitle>
                  <CardDescription
                    className={isBundle ? "text-[#E6EFE9]" : undefined}
                  >
                    {addon.description}
                  </CardDescription>
                </CardHeader>

                <CardContent
                  className={`flex-1 text-xs ${
                    isBundle ? "text-[#E6EFE9]" : "text-[#3A4A41]"
                  }`}
                >
                  {Array.isArray(addon.metadata.included_slugs) ? (
                    <ul
                      className={`space-y-1.5 font-medium ${
                        isBundle ? "text-[#8EE8B6]" : "text-[#133A27]"
                      }`}
                    >
                      {addon.metadata.included_slugs.map((slug) => {
                        const slugStr = String(slug);
                        return (
                          <li
                            key={slugStr}
                            className="flex items-center gap-1.5"
                          >
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {productBySlug.get(slugStr)?.name ?? slugStr}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </CardContent>

                <CardFooter
                  className={`border-t pt-4 ${
                    isBundle ? "border-white/15" : "border-[#C8DDD0]"
                  }`}
                >
                  {alreadyBudgetUnlocked ? (
                    <Link
                      href="/dashboard/addons/budget-planner"
                      className={buttonClasses(
                        isBundle ? "primary" : "sage",
                        "md",
                        "w-full"
                      )}
                    >
                      <span>Buka Budget Planner</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : alreadyWatermarkRemoved ? (
                    <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#8EE8B6] bg-[#D9F5E3] px-4 py-2 text-xs font-bold text-[#133A27]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Watermark Sudah Dihapus</span>
                    </span>
                  ) : scoped && !targetId ? (
                    <Link
                      href="/dashboard"
                      className={buttonClasses("outline", "md", "w-full")}
                    >
                      <span>Buat Draft Undangan Dulu</span>
                    </Link>
                  ) : (
                    <Link
                      href={checkoutHref}
                      className={buttonClasses("primary", "md", "w-full")}
                    >
                      <span>Beli {getShortProductName(addon)}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </CardFooter>
              </Card>
            );

            return (
              <WiseScrollReveal
                key={addon.id}
                delay={Math.min(index * 0.04, 0.2)}
              >
                {isBundle ? (
                  <WiseTilt3DCard
                    intensity={5}
                    ambientFloat={false}
                    className="h-full"
                    innerClassName="h-full rounded-3xl"
                  >
                    {cardElement}
                  </WiseTilt3DCard>
                ) : (
                  cardElement
                )}
              </WiseScrollReveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
