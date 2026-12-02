"use client";

import type {
  CheckoutContext,
  Invitation,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductMetadata,
  ProductType,
  Profile,
  UserRole,
} from "@adans/shared";
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  PackagePlus,
  Pencil,
  Receipt,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  WiseScrollReveal,
  WiseTilt3DCard,
} from "@/components/ui/wise-3d-motion";
import { formatIdr } from "@/lib/utils";

export interface AdminTransactionItem {
  order: Order;
  orderItems: OrderItem[];
  checkoutContext: CheckoutContext;
  user: {
    id: string;
    email: string;
    fullName: string | null;
  } | null;
}

export interface AdminOverviewData {
  totalRevenuePaid: number;
  activeUsersCount: number;
  activeInvitationsCount: number;
  totalOrdersCount: number;
  recentOrders: AdminTransactionItem[];
}

export interface AdminCustomerItem {
  profile: Profile;
  invitations: Invitation[];
  paidTotal: number;
  ordersCount: number;
  hasTerimaBeres: boolean;
}

export interface AdminClientInvitationItem {
  invitation: Invitation;
  owner: {
    id: string;
    email: string;
    fullName: string | null;
    role: UserRole;
  } | null;
  hasTerimaBeres: boolean;
}

export interface AdminConsoleViewProps {
  initialOverview: AdminOverviewData;
  initialTransactions: AdminTransactionItem[];
  initialProducts: Product[];
  customers: AdminCustomerItem[];
  clientInvitations: AdminClientInvitationItem[];
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; variant: BadgeVariant }
> = {
  paid: { label: "Paid", variant: "sage" },
  pending: { label: "Pending", variant: "gold" },
  failed: { label: "Failed", variant: "destructive" },
  expired: { label: "Expired", variant: "default" },
  refunded: { label: "Refunded", variant: "default" },
};

const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  template: "Template",
  digital_product: "Produk Digital",
  feature_upgrade: "Upgrade Fitur",
  service: "Jasa",
  bundle: "Bundle",
};

export function AdminConsoleView({
  initialOverview,
  initialTransactions,
  initialProducts,
  customers,
  clientInvitations,
}: AdminConsoleViewProps) {
  const [transactions, setTransactions] =
    useState<AdminTransactionItem[]>(initialTransactions);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [loadingTx, setLoadingTx] = useState(false);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [newSlug, setNewSlug] = useState("");
  const [newType, setNewType] = useState<ProductType>("template");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("150000");
  const [newDescription, setNewDescription] = useState("");
  const [newThumbnailUrl, setNewThumbnailUrl] = useState("");
  const [newDeliveryUrl, setNewDeliveryUrl] = useState("");
  const [newIsPublic, setNewIsPublic] = useState(true);
  const [creatingProduct, setCreatingProduct] = useState(false);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDeliveryUrl, setEditDeliveryUrl] = useState("");
  const [busyProductId, setBusyProductId] = useState<string | null>(null);

  const [assignTemplateId, setAssignTemplateId] = useState<string>(
    () =>
      initialProducts.find((p) => p.type === "template" && !p.isPublic)?.id ??
      initialProducts.find((p) => p.type === "template")?.id ??
      ""
  );
  const [assignUserId, setAssignUserId] = useState<string>(
    () => customers[0]?.profile.id ?? ""
  );
  const [assigning, setAssigning] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const customerMap = new Map(customers.map((c) => [c.profile.id, c.profile]));

  async function handleFilterOrders(nextFilter: OrderStatus | "all") {
    setStatusFilter(nextFilter);
    setLoadingTx(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/orders?status=${encodeURIComponent(nextFilter)}`
      );
      const json = (await res.json()) as {
        transactions?: AdminTransactionItem[];
        error?: string;
      };
      if (!res.ok || !json.transactions) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal memuat daftar transaksi.",
        });
        return;
      }
      setTransactions(json.transactions);
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat memfilter transaksi.",
      });
    } finally {
      setLoadingTx(false);
    }
  }

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingProduct(true);
    setFeedback(null);

    try {
      const metadata: ProductMetadata = {};
      if (newDeliveryUrl.trim()) {
        metadata.delivery_url = newDeliveryUrl.trim();
      }

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: newSlug.trim(),
          type: newType,
          name: newName.trim(),
          description: newDescription.trim() || null,
          price: Math.round(Number(newPrice || "0")),
          thumbnailUrl: newThumbnailUrl.trim() || null,
          isPublic: newIsPublic,
          isActive: true,
          metadata,
        }),
      });
      const json = (await res.json()) as {
        product?: Product;
        error?: string;
      };
      if (!res.ok || !json.product) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menambahkan produk katalog.",
        });
        return;
      }

      setProducts((prev) => [...prev, json.product!]);
      if (json.product.type === "template") {
        setAssignTemplateId(json.product.id);
      }
      setNewSlug("");
      setNewName("");
      setNewDescription("");
      setNewThumbnailUrl("");
      setNewDeliveryUrl("");
      setFeedback({
        type: "success",
        message: `Produk "${json.product.name}" berhasil ditambahkan ke katalog.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menambah produk.",
      });
    } finally {
      setCreatingProduct(false);
    }
  }

  async function patchProduct(
    productId: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyProductId(productId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !json.product) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal memperbarui produk.",
        });
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? json.product! : p))
      );
      setEditingProductId(null);
      setFeedback({ type: "success", message: successMsg });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat memperbarui produk.",
      });
    } finally {
      setBusyProductId(null);
    }
  }

  async function handleAssignPrivateTemplate(event: FormEvent) {
    event.preventDefault();
    if (!assignTemplateId || !assignUserId) return;
    setAssigning(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/products/${assignTemplateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignToUserId: assignUserId }),
      });
      const json = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !json.product) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menetapkan Template privat.",
        });
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === assignTemplateId ? json.product! : p))
      );
      const client = customerMap.get(assignUserId);
      setFeedback({
        type: "success",
        message: `Template "${json.product.name}" berhasil ditetapkan secara privat untuk ${client?.email ?? assignUserId}.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat assign Template privat.",
      });
    } finally {
      setAssigning(false);
    }
  }

  const templateProducts = products.filter((p) => p.type === "template");

  return (
    <div className="space-y-8 overflow-x-clip">
      <WiseScrollReveal>
        <section className="flex flex-col gap-3 border-b border-[#D8DFD4] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="blush">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Administrator Console</span>
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight uppercase text-[#0E0F0C] sm:text-4xl">
              Panel Kendali Adans Organizer
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#3B4238]">
              Pantau omzet lunas, kelola katalog publik maupun Template privat,
              serta bantu edit undangan klien untuk layanan Terima Beres.
            </p>
          </div>
        </section>
      </WiseScrollReveal>

      {/* KPI Cards */}
      <section
        aria-label="Ringkasan Bisnis"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <WiseTilt3DCard intensity={4} ambientFloat={false} innerClassName="rounded-3xl">
          <Card className="border-[#163300] bg-[#163300] text-white">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9FE870]">
                <TrendingUp className="h-3.5 w-3.5 text-[#9FE870]" aria-hidden="true" />
                <span>Total Omzet Lunas</span>
              </CardDescription>
              <CardTitle className="font-display text-2xl font-extrabold text-white tabular-nums">
                {formatIdr(initialOverview.totalRevenuePaid)}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#E8EBE6]">
              Akumulasi order berstatus paid
            </CardContent>
          </Card>
        </WiseTilt3DCard>

        <WiseTilt3DCard intensity={4} ambientFloat={false} innerClassName="rounded-3xl">
          <Card className="border-[#D8DFD4] bg-white">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3B4238]">
                <Users className="h-3.5 w-3.5 text-[#163300]" aria-hidden="true" />
                <span>User Aktif</span>
              </CardDescription>
              <CardTitle className="font-display text-2xl font-extrabold text-[#0E0F0C] tabular-nums">
                {initialOverview.activeUsersCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#3B4238]">
              Akun pasangan terdaftar
            </CardContent>
          </Card>
        </WiseTilt3DCard>

        <WiseTilt3DCard intensity={4} ambientFloat={false} innerClassName="rounded-3xl">
          <Card className="border-[#D8DFD4] bg-white">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#3B4238]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#163300]" aria-hidden="true" />
                <span>Undangan Aktif</span>
              </CardDescription>
              <CardTitle className="font-display text-2xl font-extrabold text-[#0E0F0C] tabular-nums">
                {initialOverview.activeInvitationsCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#3B4238]">
              Subdomain publik aktif
            </CardContent>
          </Card>
        </WiseTilt3DCard>

        <WiseTilt3DCard intensity={4} ambientFloat={false} innerClassName="rounded-3xl">
          <Card className="border-[#D8DFD4] bg-[#EDFCE4]">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#163300]">
                <Receipt className="h-3.5 w-3.5 text-[#163300]" aria-hidden="true" />
                <span>Total Transaksi</span>
              </CardDescription>
              <CardTitle className="font-display text-2xl font-extrabold text-[#163300] tabular-nums">
                {initialOverview.totalOrdersCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#3B4238]">
              Semua status checkout Midtrans
            </CardContent>
          </Card>
        </WiseTilt3DCard>
      </section>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#9FE870] bg-[#EDFCE4] text-[#163300]"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <Tabs defaultValue="transaksi">
        <TabsList className="w-full justify-start overflow-x-auto rounded-2xl p-1.5">
          <TabsTrigger value="transaksi">Transaksi</TabsTrigger>
          <TabsTrigger value="katalog">
            Katalog Produk &amp; Private Template
          </TabsTrigger>
          <TabsTrigger value="klien">
            User &amp; Bantu Edit (Terima Beres)
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Transactions */}
        <TabsContent value="transaksi">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-xl">Manajemen Transaksi</CardTitle>
                <CardDescription>
                  Daftar seluruh pesanan dan snapshot item pembayaran Midtrans.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status transaksi">
                {(["all", "paid", "pending", "expired", "failed"] as const).map(
                  (filterValue) => (
                    <Button
                      key={filterValue}
                      type="button"
                      size="sm"
                      variant={
                        statusFilter === filterValue ? "primary" : "outline"
                      }
                      disabled={loadingTx}
                      onClick={() => handleFilterOrders(filterValue)}
                    >
                      {filterValue === "all"
                        ? "Semua"
                        : ORDER_STATUS_META[filterValue].label}
                    </Button>
                  )
                )}
              </div>
            </CardHeader>

            <CardContent>
              {transactions.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#3B4238]">
                  Belum ada transaksi untuk filter ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#D8DFD4] text-xs font-bold uppercase tracking-wider text-[#3B4238]">
                        <th className="py-3 pr-4">Order ID</th>
                        <th className="py-3 pr-4">Pengguna</th>
                        <th className="py-3 pr-4">Item &amp; Subdomain</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8DFD4]">
                      {transactions.map((tx) => {
                        const meta = ORDER_STATUS_META[tx.order.status];
                        return (
                          <tr key={tx.order.id} className="align-top">
                            <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0E0F0C]">
                              {tx.order.midtransOrderId}
                            </td>
                            <td className="py-3 pr-4">
                              <p className="font-semibold text-[#0E0F0C]">
                                {tx.user?.fullName || "Pengguna"}
                              </p>
                              <p className="text-xs text-[#3B4238]">
                                {tx.user?.email ?? tx.order.userId}
                              </p>
                            </td>
                            <td className="py-3 pr-4 text-xs text-[#3B4238]">
                              <div className="flex flex-wrap gap-1.5">
                                {tx.orderItems.map((item) => (
                                  <Badge key={item.id} variant="default">
                                    {String(
                                      item.productSnapshot?.name ??
                                        item.productSnapshot?.slug ??
                                        item.productId
                                    )}
                                  </Badge>
                                ))}
                              </div>
                              {tx.checkoutContext.subdomain ? (
                                <p className="mt-1.5 text-[11px] font-semibold text-[#163300]">
                                  Subdomain: {tx.checkoutContext.subdomain}
                                </p>
                              ) : null}
                            </td>
                            <td className="py-3 pr-4">
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </td>
                            <td className="py-3 text-right font-bold tabular-nums text-[#0E0F0C]">
                              {formatIdr(tx.order.totalAmount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Catalog & Private Template Assignment */}
        <TabsContent value="katalog" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Create Product */}
            <Card className="border-[#D8DFD4]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display text-xl uppercase">
                  <PackagePlus
                    className="h-4 w-4 text-[#163300]"
                    aria-hidden="true"
                  />
                  <span>Tambah Produk Katalog</span>
                </CardTitle>
                <CardDescription>
                  Tambahkan Template (publik/privat), produk digital, upgrade
                  fitur, atau jasa ke satu tabel katalog terpadu.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateProduct} className="space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="prod-slug"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Slug Produk
                      </label>
                      <Input
                        id="prod-slug"
                        required
                        value={newSlug}
                        onChange={(e) => setNewSlug(e.target.value)}
                        placeholder="royal-javanese"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="prod-type"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Tipe Produk
                      </label>
                      <select
                        id="prod-type"
                        value={newType}
                        onChange={(e) =>
                          setNewType(e.target.value as ProductType)
                        }
                        className="flex h-10 w-full rounded-xl border border-[#D8DFD4] bg-[#F2F5F0] px-3 text-sm text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300]"
                      >
                        <option value="template">Template</option>
                        <option value="digital_product">Produk Digital</option>
                        <option value="feature_upgrade">Upgrade Fitur</option>
                        <option value="service">Jasa</option>
                        <option value="bundle">Bundle</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="prod-name"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Nama Produk
                      </label>
                      <Input
                        id="prod-name"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Royal Javanese VIP"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="prod-price"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Harga (Rp)
                      </label>
                      <Input
                        id="prod-price"
                        type="number"
                        min={0}
                        required
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        className="tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-desc"
                      className="block text-xs font-bold text-[#0E0F0C]"
                    >
                      Deskripsi Singkat
                    </label>
                    <Input
                      id="prod-desc"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Deskripsi produk atau template..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-thumbnail-url"
                      className="block text-xs font-bold text-[#0E0F0C]"
                    >
                      Thumbnail URL (Opsional)
                    </label>
                    <Input
                      id="prod-thumbnail-url"
                      value={newThumbnailUrl}
                      onChange={(e) => setNewThumbnailUrl(e.target.value)}
                      placeholder="https://cdn.example.com/template-thumb.webp"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prod-delivery-url"
                      className="block text-xs font-bold text-[#0E0F0C]"
                    >
                      Delivery URL Eksternal (Opsional, mis. Google Sheets/Notion)
                    </label>
                    <Input
                      id="prod-delivery-url"
                      value={newDeliveryUrl}
                      onChange={(e) => setNewDeliveryUrl(e.target.value)}
                      placeholder="https://notion.so/..."
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0E0F0C]">
                    <input
                      type="checkbox"
                      checked={newIsPublic}
                      onChange={(e) => setNewIsPublic(e.target.checked)}
                      className="h-4 w-4 accent-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-1"
                    />
                    <span>Tampilkan di katalog publik (is_public)</span>
                  </label>

                  <Button type="submit" disabled={creatingProduct}>
                    <PackagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {creatingProduct ? "Menyimpan..." : "Simpan Produk"}
                    </span>
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Assign Private Template */}
            <Card className="border-[#D8DFD4]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-display text-xl uppercase">
                  <KeyRound
                    className="h-4 w-4 text-[#163300]"
                    aria-hidden="true"
                  />
                  <span>Assign Template Private ke Klien</span>
                </CardTitle>
                <CardDescription>
                  Tetapkan Template khusus (`is_public = false`) ke akun klien
                  tertentu agar hanya akun tersebut yang dapat memilihnya.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {templateProducts.length === 0 || customers.length === 0 ? (
                  <p className="text-sm text-[#3B4238]">
                    Pastikan tersedia minimal 1 Template dan 1 akun pelanggan
                    terdaftar.
                  </p>
                ) : (
                  <form
                    onSubmit={handleAssignPrivateTemplate}
                    className="space-y-4"
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="assign-template-select"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Pilih Template
                      </label>
                      <select
                        id="assign-template-select"
                        value={assignTemplateId}
                        onChange={(e) => setAssignTemplateId(e.target.value)}
                        className="flex h-10 w-full rounded-xl border border-[#D8DFD4] bg-[#F2F5F0] px-3 text-sm text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300]"
                      >
                        {templateProducts.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            {tpl.name} ({tpl.slug}){" "}
                            {tpl.isPublic ? "[Publik]" : "[Privat]"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="assign-user-select"
                        className="block text-xs font-bold text-[#0E0F0C]"
                      >
                        Pilih Akun Pelanggan
                      </label>
                      <select
                        id="assign-user-select"
                        value={assignUserId}
                        onChange={(e) => setAssignUserId(e.target.value)}
                        className="flex h-10 w-full rounded-xl border border-[#D8DFD4] bg-[#F2F5F0] px-3 text-sm text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300]"
                      >
                        {customers.map((c) => (
                          <option key={c.profile.id} value={c.profile.id}>
                            {c.profile.fullName || c.profile.email} (
                            {c.profile.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <Button type="submit" variant="sage" disabled={assigning}>
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {assigning
                          ? "Memproses..."
                          : "Assign Template Private"}
                      </span>
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Product Catalog Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Daftar Semua Produk</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#D8DFD4] text-xs font-bold uppercase tracking-wider text-[#3B4238]">
                      <th className="py-3 pr-4">Produk</th>
                      <th className="py-3 pr-4">Tipe</th>
                      <th className="py-3 pr-4">Harga</th>
                      <th className="py-3 pr-4">Visibilitas &amp; Status</th>
                      <th className="py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8DFD4]">
                    {products.map((product) => {
                      const isEditing = editingProductId === product.id;
                      const isBusy = busyProductId === product.id;
                      const assignedCount = Array.isArray(
                        product.metadata?.assigned_user_ids
                      )
                        ? product.metadata.assigned_user_ids.length
                        : 0;

                      return (
                        <tr key={product.id} className="align-top">
                          <td className="py-3 pr-4">
                            <p className="font-bold text-[#0E0F0C]">
                              {product.name}
                            </p>
                            <p className="font-mono text-xs text-[#3B4238]">
                              {product.slug}
                            </p>
                            {product.metadata?.delivery_url ? (
                              <p className="mt-1 text-[11px] text-[#163300]">
                                External URL: {product.metadata.delivery_url}
                              </p>
                            ) : null}
                            {assignedCount > 0 ? (
                              <p className="mt-1 text-[11px] text-[#9A5B13]">
                                Di-assign ke {assignedCount} klien
                              </p>
                            ) : null}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant="default">
                              {PRODUCT_TYPE_LABELS[product.type]}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 tabular-nums">
                            {isEditing ? (
                              <div className="space-y-2">
                                <Input
                                  aria-label={`Edit harga ${product.slug}`}
                                  type="number"
                                  min={0}
                                  value={editPrice}
                                  onChange={(e) => setEditPrice(e.target.value)}
                                  className="h-9 w-36 tabular-nums"
                                />
                                <Input
                                  aria-label={`Edit delivery url ${product.slug}`}
                                  value={editDeliveryUrl}
                                  onChange={(e) =>
                                    setEditDeliveryUrl(e.target.value)
                                  }
                                  placeholder="Delivery URL (opsional)"
                                  className="h-9 w-56 text-xs"
                                />
                              </div>
                            ) : (
                              <span className="font-semibold">
                                {formatIdr(product.price)}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              <Badge
                                variant={product.isPublic ? "sage" : "gold"}
                              >
                                {product.isPublic ? (
                                  <span>Publik</span>
                                ) : (
                                  <span className="inline-flex items-center gap-1">
                                    <Lock
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Privat
                                  </span>
                                )}
                              </Badge>
                              <Badge
                                variant={
                                  product.isActive ? "sage" : "destructive"
                                }
                              >
                                {product.isActive ? "Aktif" : "Nonaktif"}
                              </Badge>
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {isEditing ? (
                                <>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="sage"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchProduct(
                                        product.id,
                                        {
                                          price: Math.round(
                                            Number(editPrice || "0")
                                          ),
                                          metadata: {
                                            delivery_url:
                                              editDeliveryUrl.trim() || null,
                                          },
                                        },
                                        `Produk "${product.name}" diperbarui.`
                                      )
                                    }
                                  >
                                    Simpan
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setEditingProductId(null)}
                                  >
                                    Batal
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setEditingProductId(product.id);
                                      setEditPrice(String(product.price));
                                      setEditDeliveryUrl(
                                        product.metadata?.delivery_url ?? ""
                                      );
                                    }}
                                  >
                                    <Pencil
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>Edit</span>
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchProduct(
                                        product.id,
                                        { isPublic: !product.isPublic },
                                        `Visibilitas "${product.name}" diubah ke ${!product.isPublic ? "Publik" : "Privat"}.`
                                      )
                                    }
                                  >
                                    {product.isPublic
                                      ? "Set Privat"
                                      : "Set Publik"}
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    disabled={isBusy}
                                    onClick={() =>
                                      patchProduct(
                                        product.id,
                                        { isActive: !product.isActive },
                                        `Status "${product.name}" ${!product.isActive ? "diaktifkan" : "dinonaktifkan"}.`
                                      )
                                    }
                                  >
                                    {product.isActive
                                      ? "Nonaktifkan"
                                      : "Aktifkan"}
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Client Invitations & Impersonate Edit */}
        <TabsContent value="klien">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                Daftar Undangan Klien &amp; Impersonate Edit
              </CardTitle>
              <CardDescription>
                Buka editor admin untuk membantu mengisi konten dan section
                undangan klien, khususnya pembeli layanan Jasa Terima Beres.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {clientInvitations.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#3B4238]">
                  Belum ada Invitation milik pengguna terdaftar.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#D8DFD4] text-xs font-bold uppercase tracking-wider text-[#3B4238]">
                        <th className="py-3 pr-4">Pemilik Akun</th>
                        <th className="py-3 pr-4">Template &amp; Subdomain</th>
                        <th className="py-3 pr-4">Status &amp; Layanan</th>
                        <th className="py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D8DFD4]">
                      {clientInvitations.map((row) => (
                        <tr key={row.invitation.id} className="align-middle">
                          <td className="py-3 pr-4">
                            <p className="font-bold text-[#0E0F0C]">
                              {row.owner?.fullName || "Pelanggan"}
                            </p>
                            <p className="text-xs text-[#3B4238]">
                              {row.owner?.email ?? row.invitation.userId}
                            </p>
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#0E0F0C]">
                              {row.invitation.templateSlug}
                            </p>
                            <p className="text-xs text-[#3B4238]">
                              Subdomain: {row.invitation.subdomain ?? "Belum diklaim (Draft)"}
                            </p>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap gap-1.5">
                              <Badge
                                variant={
                                  row.invitation.status === "active"
                                    ? "sage"
                                    : row.invitation.status === "expired"
                                      ? "destructive"
                                      : "gold"
                                }
                              >
                                {row.invitation.status}
                              </Badge>
                              {row.hasTerimaBeres ? (
                                <Badge variant="blush">Terima Beres</Badge>
                              ) : null}
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <Link
                              href={`/admin/invitations/${row.invitation.id}`}
                              className={buttonClasses("primary", "sm")}
                            >
                              <span>Bantu Edit Undangan</span>
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
