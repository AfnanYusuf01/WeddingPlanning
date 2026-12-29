"use client";

import type {
  Invitation,
  Order,
  Product,
  SubdomainInvalidReason,
} from "@adans/shared";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { getSubdomainStatusLabel } from "@/components/landing/landing-data";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  WiseScrollReveal,
  WiseTilt3DCard,
} from "@/components/ui/wise-3d-motion";
import { buildInvitationPublicUrl, cn, formatIdr } from "@/lib/utils";

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

type CheckerStatus =
  | SubdomainInvalidReason
  | "available"
  | "checking"
  | "error"
  | "idle";

function useDebouncedSubdomainChecker(initialValue = "") {
  const [value, setValue] = useState(initialValue);
  const [normalized, setNormalized] = useState(initialValue);
  const [status, setStatus] = useState<CheckerStatus>(
    initialValue ? "checking" : "idle"
  );
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  function handleChange(nextValue: string) {
    setValue(nextValue);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    abortRef.current?.abort();

    if (!nextValue.trim()) {
      setNormalized("");
      setStatus("idle");
      return;
    }

    setStatus("checking");
    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(
          `/api/subdomains/check?subdomain=${encodeURIComponent(nextValue)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setStatus("error");
          return;
        }
        const json = (await res.json()) as {
          normalized?: string;
          available?: boolean;
          reason?: SubdomainInvalidReason | "available";
        };
        if (typeof json.normalized === "string") {
          setNormalized(json.normalized);
        }
        if (json.reason) {
          setStatus(json.reason);
        } else {
          setStatus(json.available ? "available" : "invalid_format");
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setStatus("error");
      }
    }, 250);
  }

  return { value, normalized, status, handleChange };
}

function getAddonTypeLabel(product: Product): string {
  switch (product.type) {
    case "digital_product":
      return "Produk Digital";
    case "feature_upgrade":
      return "Upgrade Fitur";
    case "service":
      return "Layanan Admin";
    case "bundle":
      return "Paket Hemat";
    default:
      return "Add-on";
  }
}

function requiresTargetInvitation(
  addon: Product,
  productBySlug: Map<string, Product>
): boolean {
  if (addon.type === "feature_upgrade") return true;
  if (addon.type === "bundle" && Array.isArray(addon.metadata.included_slugs)) {
    return addon.metadata.included_slugs.some((slug) => {
      const included =
        typeof slug === "string" ? productBySlug.get(slug) : undefined;
      return included?.type === "feature_upgrade";
    });
  }
  return false;
}

function formatExpiryDate(iso: string | null): string {
  if (!iso) return "-";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export interface CheckoutViewProps {
  userEmail: string;
  userFullName: string | null;
  targetInvitation: Invitation | null;
  targetTemplate: Product | null;
  eligibleInvitations: Invitation[];
  addonProducts: Product[];
  initialSelectedAddonSlugs: string[];
  initialConflictOrder?: Order | null;
  isMidtransConfigured: boolean;
  midtransClientKey?: string | null;
  midtransIsProduction?: boolean;
  rootDomain: string;
}

export function CheckoutView({
  userEmail,
  userFullName,
  targetInvitation,
  targetTemplate,
  eligibleInvitations,
  addonProducts,
  initialSelectedAddonSlugs,
  initialConflictOrder = null,
  isMidtransConfigured,
  midtransClientKey,
  midtransIsProduction = false,
  rootDomain,
}: CheckoutViewProps) {
  const isDraftActivation = targetInvitation?.status === "draft";

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    initialSelectedAddonSlugs
  );
  const [selectedTargetInvId, setSelectedTargetInvId] = useState<string>(() => {
    if (targetInvitation && targetInvitation.status !== "draft") {
      return targetInvitation.id;
    }
    return eligibleInvitations[0]?.id ?? "";
  });

  const subdomainChecker = useDebouncedSubdomainChecker("");
  const conflictChecker = useDebouncedSubdomainChecker("");

  const [submitting, setSubmitting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [resolvingConflict, setResolvingConflict] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [snapToken, setSnapToken] = useState<string | null>(null);
  const [conflictOrder, setConflictOrder] = useState<Order | null>(
    initialConflictOrder
  );
  const [paidOrder, setPaidOrder] = useState<Order | null>(null);
  const [activatedInvitation, setActivatedInvitation] =
    useState<Invitation | null>(null);

  const subInputId = useId();
  const conflictInputId = useId();
  const targetSelectId = useId();

  const productBySlug = useMemo(
    () => new Map(addonProducts.map((p) => [p.slug, p])),
    [addonProducts]
  );

  const selectedAddons = useMemo(
    () =>
      addonProducts.filter((addon) => selectedSlugs.includes(addon.slug)),
    [addonProducts, selectedSlugs]
  );

  const needsInvitationScope = useMemo(
    () =>
      !isDraftActivation &&
      selectedAddons.some((addon) =>
        requiresTargetInvitation(addon, productBySlug)
      ),
    [isDraftActivation, selectedAddons, productBySlug]
  );

  const baseTemplatePrice = isDraftActivation
    ? (targetTemplate?.price ?? 0)
    : 0;
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const totalAmount = baseTemplatePrice + addonsTotal;

  function toggleAddon(slug: string) {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  const canCreateOrder = useMemo(() => {
    if (submitting || paidOrder || conflictOrder) return false;
    if (isDraftActivation) {
      return subdomainChecker.status === "available";
    }
    if (selectedSlugs.length === 0) return false;
    if (needsInvitationScope && !selectedTargetInvId) return false;
    return true;
  }, [
    submitting,
    paidOrder,
    conflictOrder,
    isDraftActivation,
    subdomainChecker.status,
    selectedSlugs.length,
    needsInvitationScope,
    selectedTargetInvId,
  ]);

  async function handleCreateCheckoutOrder() {
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = isDraftActivation
        ? {
            invitationId: targetInvitation!.id,
            requestedSubdomain: subdomainChecker.value.trim(),
            addonSlugs: selectedSlugs,
          }
        : {
            ...(needsInvitationScope && selectedTargetInvId
              ? { invitationId: selectedTargetInvId }
              : !needsInvitationScope &&
                  targetInvitation &&
                  targetInvitation.status !== "draft"
                ? { invitationId: targetInvitation.id }
                : {}),
            addonSlugs: selectedSlugs,
          };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        order?: Order;
        snapToken?: string;
        error?: string;
      };

      if (!res.ok || !json.order || !json.snapToken) {
        setErrorMessage(json.error ?? "Gagal membuat transaksi checkout.");
        return;
      }

      setPendingOrder(json.order);
      setSnapToken(json.snapToken);

      if (isMidtransConfigured && typeof window !== "undefined" && window.snap) {
        window.snap.pay(json.snapToken, {
          onError: () => {
            setErrorMessage("Pembayaran Midtrans Snap mengalami kendala.");
          },
        });
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulateSettlement() {
    if (!pendingOrder) return;
    setSimulating(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/checkout/simulate-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          midtransOrderId: pendingOrder.midtransOrderId,
          transactionStatus: "settlement",
        }),
      });
      const json = (await res.json()) as {
        order?: Order;
        activatedInvitation?: Invitation | null;
        subdomainConflict?: boolean;
        error?: string;
      };

      if (!res.ok || !json.order) {
        setErrorMessage(json.error ?? "Gagal memproses simulasi pembayaran.");
        return;
      }

      if (json.subdomainConflict) {
        setConflictOrder(json.order);
        setPendingOrder(null);
      } else {
        setPaidOrder(json.order);
        setActivatedInvitation(json.activatedInvitation ?? null);
        setPendingOrder(null);
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat simulasi pembayaran.");
    } finally {
      setSimulating(false);
    }
  }

  async function handleResolveSubdomainConflict() {
    if (!conflictOrder) return;
    setResolvingConflict(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/checkout/resolve-conflict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: conflictOrder.id,
          subdomain: conflictChecker.value.trim(),
        }),
      });
      const json = (await res.json()) as {
        order?: Order;
        invitation?: Invitation;
        error?: string;
      };

      if (!res.ok || !json.order || !json.invitation) {
        setErrorMessage(json.error ?? "Gagal mengklaim subdomain pengganti.");
        return;
      }

      setConflictOrder(null);
      setPaidOrder(json.order);
      setActivatedInvitation(json.invitation);
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mengklaim subdomain.");
    } finally {
      setResolvingConflict(false);
    }
  }

  const subBadge =
    subdomainChecker.status === "idle"
      ? null
      : getSubdomainStatusLabel(subdomainChecker.status);

  const conflictBadge =
    conflictChecker.status === "idle"
      ? null
      : getSubdomainStatusLabel(conflictChecker.status);

  const snapScriptUrl = midtransIsProduction
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

  return (
    <div className="space-y-6 overflow-x-clip">
      {isMidtransConfigured && midtransClientKey ? (
        <Script
          src={snapScriptUrl}
          data-client-key={midtransClientKey}
          strategy="afterInteractive"
        />
      ) : null}

      <WiseScrollReveal>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8DDD0] pb-5">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3A4A41] transition-colors hover:text-[#133A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Dashboard</span>
            </Link>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight uppercase text-[#101C15] sm:text-4xl">
              {isDraftActivation
                ? "Aktivasi Undangan & Checkout"
                : "Checkout Add-on Ekosistem"}
            </h1>
            <p className="mt-1 text-sm text-[#3A4A41]">
              {isDraftActivation
                ? "Pilih Subdomain publik Anda, tambahkan Add-on opsional, lalu selesaikan pembayaran via Midtrans Snap."
                : "Buka akses Produk Digital, layanan Terima Beres, atau upgrade fitur untuk undangan aktif Anda."}
            </p>
          </div>

          <Badge variant={isMidtransConfigured ? "blush" : "sage"}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isMidtransConfigured
                ? "Midtrans Snap Aktif"
                : "Mode Demo Lokal Midtrans"}
            </span>
          </Badge>
        </div>
      </WiseScrollReveal>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#B91C1C]"
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Conflict Recovery Banner */}
      {conflictOrder ? (
        <Card
          role="alert"
          className="border-[#F59E0B] bg-[#FEF6E6] shadow-sm"
        >
          <CardHeader>
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5B13]"
                aria-hidden="true"
              />
              <div>
                <CardTitle className="text-xl uppercase text-[#101C15]">
                  Pembayaran Lunas — Pilih Subdomain Pengganti
                </CardTitle>
                <CardDescription className="text-[#3A4A41]">
                  Transaksi{" "}
                  <strong className="text-[#101C15]">
                    {conflictOrder.midtransOrderId}
                  </strong>{" "}
                  telah berhasil dibayar, namun subdomain{" "}
                  <strong className="text-[#101C15]">
                    {String(
                      conflictOrder.checkoutContext.conflict_subdomain ??
                        conflictOrder.checkoutContext.subdomain ??
                        ""
                    )}
                  </strong>{" "}
                  baru saja diklaim lebih dulu oleh pembayaran lain. Masukkan
                  subdomain pengganti untuk langsung mengaktifkan undangan tanpa
                  biaya tambahan.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <label
              htmlFor={conflictInputId}
              className="block text-xs font-bold text-[#101C15]"
            >
              Subdomain Pengganti
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#C8DDD0] bg-white px-3 focus-within:border-[#133A27] focus-within:ring-2 focus-within:ring-[#133A27]/25">
                <Input
                  id={conflictInputId}
                  value={conflictChecker.value}
                  onChange={(e) => conflictChecker.handleChange(e.target.value)}
                  placeholder="misal: budi-ani-2026"
                  className="border-0 px-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <span className="shrink-0 text-xs font-semibold text-[#3A4A41]">
                  .{rootDomain}
                </span>
              </div>
              {conflictBadge ? (
                <Badge
                  variant={
                    conflictBadge.tone === "sage"
                      ? "sage"
                      : conflictBadge.tone === "destructive"
                        ? "destructive"
                        : "default"
                  }
                >
                  {conflictBadge.label}
                </Badge>
              ) : null}
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="button"
              variant="primary"
              disabled={
                resolvingConflict || conflictChecker.status !== "available"
              }
              onClick={handleResolveSubdomainConflict}
            >
              <span>
                {resolvingConflict
                  ? "Mengaktifkan..."
                  : "Klaim Subdomain Pengganti & Aktifkan"}
              </span>
            </Button>
          </CardFooter>
        </Card>
      ) : null}

      {/* Paid / Activated Success Panel */}
      {paidOrder ? (
        <Card className="border-[#8EE8B6] bg-[#D9F5E3]">
          <CardHeader>
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-[#133A27]"
                aria-hidden="true"
              />
              <div>
                <CardTitle className="text-2xl uppercase text-[#133A27]">
                  {activatedInvitation
                    ? "Pembayaran Lunas & Undangan Berhasil Diaktifkan"
                    : "Pembayaran Lunas & Add-on Berhasil Dibuka"}
                </CardTitle>
                <CardDescription className="text-[#3A4A41]">
                  Order{" "}
                  <strong className="text-[#101C15]">
                    {paidOrder.midtransOrderId}
                  </strong>{" "}
                  sebesar{" "}
                  <strong className="tabular-nums text-[#101C15]">
                    {formatIdr(paidOrder.totalAmount)}
                  </strong>{" "}
                  telah tercatat lunas.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          {activatedInvitation && activatedInvitation.subdomain ? (
            <CardContent className="space-y-2 text-sm text-[#101C15]">
              <div className="rounded-2xl border border-[#8EE8B6] bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#133A27]">
                  Tautan Undangan Publik
                </p>
                <a
                  href={buildInvitationPublicUrl(
                    activatedInvitation.subdomain,
                    rootDomain
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 font-bold text-[#133A27] underline decoration-[#C81E56] decoration-2 underline-offset-4 hover:text-[#9D174D]"
                >
                  <span>
                    {activatedInvitation.subdomain}.{rootDomain}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <p className="mt-2 text-xs text-[#3A4A41]">
                  Masa aktif berlaku hingga{" "}
                  <strong className="text-[#101C15]">
                    {formatExpiryDate(activatedInvitation.expiresAt)}
                  </strong>
                  {activatedInvitation.features.remove_watermark
                    ? " · Watermark Platform Dihapus"
                    : ""}
                </p>
              </div>
            </CardContent>
          ) : null}

          <CardFooter className="flex-wrap">
            <Link
              href="/dashboard/addons"
              className={buttonClasses("sage", "md")}
            >
              <span>Buka Produk &amp; Add-on Saya</span>
            </Link>
            <Link
              href={
                activatedInvitation
                  ? `/dashboard/invitations/${activatedInvitation.id}`
                  : "/dashboard"
              }
              className={buttonClasses("outline", "md")}
            >
              <span>Kembali ke Dashboard</span>
            </Link>
          </CardFooter>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          {/* Case A: Target Draft Invitation & Subdomain Checker */}
          {isDraftActivation && targetInvitation ? (
            <WiseScrollReveal>
              <Card className="border-[#C8DDD0]">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="gold">Draft Siap Aktivasi</Badge>
                    <span className="text-xs font-semibold text-[#54685D]">
                      Template terkunci otomatis setelah lunas
                    </span>
                  </div>
                  <CardTitle className="mt-2 text-2xl">
                    {targetInvitation.contentData.groom.nickName} &amp;{" "}
                    {targetInvitation.contentData.bride.nickName}
                  </CardTitle>
                  <CardDescription>
                    Template:{" "}
                    <strong className="text-[#101C15]">
                      {targetTemplate?.name ?? targetInvitation.templateSlug}
                    </strong>{" "}
                    (
                    <span className="font-bold text-[#133A27] tabular-nums">
                      {formatIdr(targetTemplate?.price ?? 0)}
                    </span>{" "}
                    / 1 tahun aktif)
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 border-t border-[#C8DDD0] pt-5">
                  <label
                    htmlFor={subInputId}
                    className="flex items-center gap-2 text-xs font-bold text-[#101C15]"
                  >
                    <Globe
                      className="h-4 w-4 text-[#C81E56]"
                      aria-hidden="true"
                    />
                    <span>Pilih Subdomain Undangan</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex min-w-0 flex-1 items-center rounded-xl border border-[#C8DDD0] bg-[#EFF6F1] px-3 focus-within:border-[#133A27] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#133A27]/25">
                      <Input
                        id={subInputId}
                        value={subdomainChecker.value}
                        onChange={(e) =>
                          subdomainChecker.handleChange(e.target.value)
                        }
                        placeholder="nama-pasangan"
                        disabled={Boolean(pendingOrder || paidOrder)}
                        className="border-0 bg-transparent px-0 font-bold focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <span className="shrink-0 text-xs font-semibold text-[#3A4A41]">
                        .{rootDomain}
                      </span>
                    </div>

                    {subBadge ? (
                      <span
                        role="status"
                        aria-live="polite"
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-bold",
                          subBadge.tone === "sage" &&
                            "border-[#8EE8B6] bg-[#D9F5E3] text-[#133A27]",
                          subBadge.tone === "destructive" &&
                            "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
                          subBadge.tone === "neutral" &&
                            "border-[#C8DDD0] bg-[#E6EFE9] text-[#3A4A41]"
                        )}
                      >
                        {subBadge.label}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-[#3A4A41]">
                    Minimal 3 huruf kecil, angka, atau tanda hubung. Kata sistem
                    seperti <code className="font-bold text-[#101C15]">www</code>
                    , <code className="font-bold text-[#101C15]">admin</code>,{" "}
                    <code className="font-bold text-[#101C15]">api</code>{" "}
                    otomatis ditolak.
                  </p>
                </CardContent>
              </Card>
            </WiseScrollReveal>
          ) : null}

          {/* Add-on Selection Checkboxes */}
          <WiseScrollReveal delay={0.04}>
            <Card className="border-[#C8DDD0]">
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FCE7F0] text-[#9D174D]">
                    <Layers className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-xl uppercase sm:text-2xl">
                    {isDraftActivation
                      ? "Tambah Add-on Ekosistem (Opsional)"
                      : "Pilih Add-on untuk Dibeli"}
                  </CardTitle>
                </div>
                <CardDescription>
                  Centang fitur atau produk digital tambahan. Total biaya
                  dihitung otomatis secara real-time.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {addonProducts.map((addon) => {
                  const checked = selectedSlugs.includes(addon.slug);
                  const includedList = Array.isArray(
                    addon.metadata.included_slugs
                  )
                    ? addon.metadata.included_slugs.filter(
                        (s): s is string => typeof s === "string"
                      )
                    : [];

                  return (
                    <label
                      key={addon.id}
                      className={cn(
                        "flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 transition-all",
                        checked
                          ? "border-[#C81E56] bg-[#FDF2F6] shadow-[0_6px_16px_-12px_rgba(200,30,86,0.3)]"
                          : "border-[#C8DDD0] bg-[#EFF6F1]/75 hover:border-[#133A27]/45 hover:bg-white"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          aria-label={addon.name}
                          checked={checked}
                          disabled={Boolean(pendingOrder || paidOrder)}
                          onChange={() => toggleAddon(addon.slug)}
                          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#C81E56] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#101C15]">
                              {addon.name}
                            </span>
                            <Badge
                              variant={
                                addon.type === "bundle" ? "blush" : "default"
                              }
                              className="px-2 py-0 text-[10px]"
                            >
                              {getAddonTypeLabel(addon)}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#3A4A41]">
                            {addon.description}
                          </p>
                          {includedList.length > 0 ? (
                            <p className="mt-1.5 text-[11px] font-semibold text-[#133A27]">
                              Termasuk:{" "}
                              {includedList
                                .map((s) => productBySlug.get(s)?.name ?? s)
                                .join(" + ")}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-extrabold text-[#133A27] tabular-nums">
                        +{formatIdr(addon.price)}
                      </span>
                    </label>
                  );
                })}

                {/* Case B: Target Invitation selector when feature_upgrade is selected */}
                {needsInvitationScope ? (
                  <div className="mt-4 rounded-2xl border border-[#C8DDD0] bg-[#EFF6F1] p-4">
                    <label
                      htmlFor={targetSelectId}
                      className="block text-xs font-bold text-[#101C15]"
                    >
                      Undangan Tujuan untuk Upgrade Fitur
                    </label>

                    {eligibleInvitations.length === 0 ? (
                      <p className="mt-1.5 text-xs text-[#B91C1C]">
                        Anda belum memiliki Undangan berstatus
                        aktif/kedaluwarsa.{" "}
                        <Link href="/dashboard" className="font-bold underline">
                          Aktifkan draft undangan terlebih dahulu
                        </Link>{" "}
                        untuk membeli Hapus Watermark atau Perpanjang +1 Tahun.
                      </p>
                    ) : (
                      <select
                        id={targetSelectId}
                        value={selectedTargetInvId}
                        disabled={Boolean(pendingOrder || paidOrder)}
                        onChange={(e) => setSelectedTargetInvId(e.target.value)}
                        className="mt-2 flex h-10 w-full rounded-xl border border-[#C8DDD0] bg-white px-3 text-sm text-[#101C15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
                      >
                        {eligibleInvitations.map((inv) => (
                          <option key={inv.id} value={inv.id}>
                            {inv.contentData.groom.nickName} &amp;{" "}
                            {inv.contentData.bride.nickName} (
                            {inv.subdomain ?? inv.templateSlug})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </WiseScrollReveal>
        </div>

        {/* Order Summary & Payment Column */}
        <div className="space-y-4">
          <WiseTilt3DCard
            intensity={4}
            ambientFloat={false}
            className="sticky top-24"
            innerClassName="rounded-3xl"
          >
            <Card className="border-[#133A27] bg-[#133A27] text-white shadow-[0_28px_58px_-28px_rgba(19,58,39,0.65)]">
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FBCFE8] text-[#133A27]">
                    <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-xl uppercase text-white sm:text-2xl">
                    Ringkasan Pembayaran
                  </CardTitle>
                </div>
                <CardDescription className="text-[#E6EFE9]">
                  Akun:{" "}
                  <strong className="font-bold text-[#FBCFE8]">
                    {userFullName || userEmail}
                  </strong>
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2.5 border-b border-white/15 pb-4 text-sm">
                  {isDraftActivation && targetTemplate ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#E6EFE9]">
                        Aktivasi Template {targetTemplate.name}
                      </span>
                      <span className="font-bold text-white tabular-nums">
                        {formatIdr(targetTemplate.price)}
                      </span>
                    </div>
                  ) : null}

                  {selectedAddons.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="text-[#E6EFE9]">{addon.name}</span>
                      <span className="font-bold text-white tabular-nums">
                        {formatIdr(addon.price)}
                      </span>
                    </div>
                  ))}

                  {!isDraftActivation && selectedAddons.length === 0 ? (
                    <p className="text-xs text-[#E6EFE9]/75">
                      Belum ada Add-on yang dipilih.
                    </p>
                  ) : null}
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#8EE8B6]">
                    Total Tagihan
                  </span>
                  <span
                    data-testid="checkout-total-idr"
                    className="font-display text-3xl font-extrabold text-white tabular-nums"
                  >
                    {formatIdr(totalAmount)}
                  </span>
                </div>

                {pendingOrder && snapToken ? (
                  <div className="space-y-3 rounded-2xl border border-[#F9A8D4]/45 bg-white/10 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="gold">Menunggu Pembayaran</Badge>
                      <span className="font-mono text-[11px] text-[#E6EFE9]">
                        {pendingOrder.midtransOrderId}
                      </span>
                    </div>
                    <p className="break-all text-xs text-[#E6EFE9]">
                      Snap Token siap:{" "}
                      <code className="font-bold text-[#FBCFE8]">
                        {snapToken}
                      </code>
                    </p>

                    {isMidtransConfigured ? (
                      <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        className="w-full"
                        onClick={() => window.snap?.pay(snapToken)}
                      >
                        <span>Buka Popup Midtrans Snap</span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        className="w-full"
                        disabled={simulating}
                        onClick={handleSimulateSettlement}
                      >
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {simulating
                            ? "Memproses Webhook Settlement..."
                            : "Simulasi Pembayaran Lunas (Demo Lokal)"}
                        </span>
                      </Button>
                    )}
                  </div>
                ) : null}
              </CardContent>

              {!pendingOrder && !paidOrder && !conflictOrder ? (
                <CardFooter className="flex-col items-stretch gap-2 border-t border-white/15 pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className="w-full"
                    disabled={!canCreateOrder}
                    onClick={handleCreateCheckoutOrder}
                  >
                    <span>
                      {submitting
                        ? "Membuat Tagihan Midtrans..."
                        : "Bayar via Midtrans Snap"}
                    </span>
                  </Button>
                  <p className="text-center text-[11px] text-[#E6EFE9]/80">
                    QRIS, Virtual Account (BCA, Mandiri, BNI, BRI), &amp;
                    E-Wallet
                  </p>
                </CardFooter>
              ) : null}
            </Card>
          </WiseTilt3DCard>
        </div>
      </div>
    </div>
  );
}
