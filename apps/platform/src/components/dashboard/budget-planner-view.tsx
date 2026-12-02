"use client";

import {
  DEFAULT_BUDGET_CATEGORIES,
  type BudgetItem,
  type BudgetPaymentStatus,
} from "@adans/shared";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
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
import { formatIdr } from "@/lib/utils";

export interface BudgetPlannerViewProps {
  entitled: boolean;
  externalDeliveryUrl: string | null;
  initialItems: BudgetItem[];
  addonPrice?: number;
}

const CUSTOM_CATEGORY_VALUE = "__custom__";

const STATUS_META: Record<
  BudgetPaymentStatus,
  { label: string; variant: BadgeVariant }
> = {
  belum: { label: "Belum", variant: "default" },
  dp: { label: "DP", variant: "gold" },
  lunas: { label: "Lunas", variant: "sage" },
};

function computeSummary(items: readonly BudgetItem[]) {
  const byStatus: Record<
    BudgetPaymentStatus,
    { count: number; estimatedAmount: number; actualAmount: number }
  > = {
    belum: { count: 0, estimatedAmount: 0, actualAmount: 0 },
    dp: { count: 0, estimatedAmount: 0, actualAmount: 0 },
    lunas: { count: 0, estimatedAmount: 0, actualAmount: 0 },
  };
  let totalEstimated = 0;
  let totalActual = 0;

  for (const item of items) {
    totalEstimated += item.estimatedAmount;
    totalActual += item.actualAmount;
    byStatus[item.status].count += 1;
    byStatus[item.status].estimatedAmount += item.estimatedAmount;
    byStatus[item.status].actualAmount += item.actualAmount;
  }

  return {
    totalItems: items.length,
    totalEstimated,
    totalActual,
    remainingVariance: totalEstimated - totalActual,
    byStatus,
  };
}

export function BudgetPlannerView({
  entitled,
  externalDeliveryUrl,
  initialItems,
  addonPrice = 49000,
}: BudgetPlannerViewProps) {
  const [items, setItems] = useState<BudgetItem[]>(initialItems);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    DEFAULT_BUDGET_CATEGORIES[0]
  );
  const [customCategory, setCustomCategory] = useState("");
  const [itemName, setItemName] = useState("");
  const [estimatedAmount, setEstimatedAmount] = useState("");
  const [actualAmount, setActualAmount] = useState("");
  const [status, setStatus] = useState<BudgetPaymentStatus>("belum");
  const [submitting, setSubmitting] = useState(false);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    category: string;
    itemName: string;
    estimatedAmount: string;
    actualAmount: string;
    status: BudgetPaymentStatus;
  } | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  const summary = useMemo(() => computeSummary(items), [items]);

  if (!entitled) {
    return (
      <div className="space-y-6 overflow-x-clip">
        <div>
          <Link
            href="/dashboard/addons"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3B4238] transition-colors hover:text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Produk &amp; Add-on</span>
          </Link>
        </div>

        <WiseScrollReveal>
          <WiseTilt3DCard
            intensity={4}
            ambientFloat={false}
            className="mx-auto max-w-3xl"
            innerClassName="rounded-3xl"
          >
            <Card className="overflow-hidden border-[#D8DFD4] bg-white">
              <CardHeader className="border-b border-[#163300] bg-[#163300] pb-6 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge
                    variant="blush"
                    className="border-[#9FE870] bg-[#9FE870] text-[#163300]"
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add-on Terkunci</span>
                  </Badge>
                  <span className="font-display text-2xl font-extrabold text-[#9FE870] tabular-nums">
                    {formatIdr(addonPrice)}
                  </span>
                </div>
                <CardTitle className="mt-4 flex items-center gap-2.5 text-3xl uppercase text-white">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#9FE870] text-[#163300]">
                    <Wallet className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>Wedding Budget Planner</span>
                </CardTitle>
                <CardDescription className="max-w-2xl text-sm text-[#E8EBE6]">
                  Kelola rencana anggaran pernikahan bersama pasangan dalam satu
                  workspace tersinkronisasi lintas ponsel dan laptop, lengkap
                  dengan perbandingan estimasi vs aktual serta ekspor CSV.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 pt-6">
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <li className="flex items-start gap-2.5 rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4 text-sm text-[#0E0F0C]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#163300]"
                      aria-hidden="true"
                    />
                    <span>
                      Catat pos vendor per kategori bawaan (Venue, Catering,
                      Decoration, Attire/MUA, Documentation, Souvenir) maupun
                      kategori kustom.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4 text-sm text-[#0E0F0C]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#163300]"
                      aria-hidden="true"
                    />
                    <span>
                      Pantau status pembayaran Belum, DP, dan Lunas serta sisa
                      anggaran secara real-time.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4 text-sm text-[#0E0F0C]">
                    <FileSpreadsheet
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#163300]"
                      aria-hidden="true"
                    />
                    <span>
                      Unduh rekap CSV siap olah untuk Excel atau Google Sheets
                      kapan saja.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4 text-sm text-[#0E0F0C]">
                    <Sparkles
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#163300]"
                      aria-hidden="true"
                    />
                    <span>
                      Sekali buka langsung aktif selamanya di akun Anda—termasuk
                      dalam Bundle Hemat Nikah.
                    </span>
                  </li>
                </ul>
              </CardContent>

              <CardFooter className="flex-wrap justify-between gap-3 border-t border-[#D8DFD4] bg-[#F2F5F0]/75 pt-5">
                <Link
                  href="/checkout?addon=wedding-budget-planner"
                  className={buttonClasses("primary", "lg")}
                >
                  <span>Buka Akses Wedding Budget Planner</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard/addons"
                  className={buttonClasses("outline", "md")}
                >
                  <span>Lihat Add-on Lainnya</span>
                </Link>
              </CardFooter>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>
      </div>
    );
  }

  async function handleCreateItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const resolvedCategory =
      selectedCategory === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim()
        : selectedCategory;

    if (!resolvedCategory) {
      setFeedback({
        type: "error",
        message: "Mohon isi nama kategori anggaran.",
      });
      return;
    }

    const parsedEstimated = Number(estimatedAmount || "0");
    const parsedActual = Number(actualAmount || "0");

    setSubmitting(true);
    try {
      const response = await fetch("/api/addons/budget-planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: resolvedCategory,
          itemName: itemName.trim(),
          estimatedAmount: Number.isFinite(parsedEstimated)
            ? Math.round(parsedEstimated)
            : Number.NaN,
          actualAmount: Number.isFinite(parsedActual)
            ? Math.round(parsedActual)
            : Number.NaN,
          status,
        }),
      });
      const json = (await response.json()) as {
        item?: BudgetItem;
        error?: string;
      };
      if (!response.ok || !json.item) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menambah item anggaran.",
        });
        return;
      }

      setItems((prev) => [...prev, json.item!]);
      setItemName("");
      setEstimatedAmount("");
      setActualAmount("");
      setStatus("belum");
      if (selectedCategory === CUSTOM_CATEGORY_VALUE) {
        setCustomCategory("");
      }
      setFeedback({
        type: "success",
        message: `Pos "${json.item.itemName}" berhasil ditambahkan.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menyimpan item anggaran.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function startEditing(item: BudgetItem) {
    setEditingId(item.id);
    setEditDraft({
      category: item.category,
      itemName: item.itemName,
      estimatedAmount: String(item.estimatedAmount),
      actualAmount: String(item.actualAmount),
      status: item.status,
    });
    setFeedback(null);
  }

  async function handleSaveEdit(itemId: string) {
    if (!editDraft) return;
    setBusyItemId(itemId);
    setFeedback(null);
    try {
      const response = await fetch(`/api/addons/budget-planner/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: editDraft.category.trim(),
          itemName: editDraft.itemName.trim(),
          estimatedAmount: Math.round(Number(editDraft.estimatedAmount || "0")),
          actualAmount: Math.round(Number(editDraft.actualAmount || "0")),
          status: editDraft.status,
        }),
      });
      const json = (await response.json()) as {
        item?: BudgetItem;
        error?: string;
      };
      if (!response.ok || !json.item) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal memperbarui pos anggaran.",
        });
        return;
      }

      setItems((prev) =>
        prev.map((row) => (row.id === itemId ? json.item! : row))
      );
      setEditingId(null);
      setEditDraft(null);
      setFeedback({
        type: "success",
        message: `Perubahan pada "${json.item.itemName}" tersimpan.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat memperbarui item.",
      });
    } finally {
      setBusyItemId(null);
    }
  }

  async function handleDelete(item: BudgetItem) {
    setBusyItemId(item.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/addons/budget-planner/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const json = (await response.json()) as { error?: string };
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menghapus item anggaran.",
        });
        return;
      }
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      if (editingId === item.id) {
        setEditingId(null);
        setEditDraft(null);
      }
      setFeedback({
        type: "success",
        message: `Pos "${item.itemName}" telah dihapus.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menghapus item.",
      });
    } finally {
      setBusyItemId(null);
    }
  }

  return (
    <div className="space-y-8 overflow-x-clip">
      <WiseScrollReveal>
        <div className="flex flex-col gap-4 border-b border-[#D8DFD4] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/dashboard/addons"
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3B4238] transition-colors hover:text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Produk &amp; Add-on</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="sage">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Entitlement Aktif</span>
              </Badge>
              <span className="text-xs font-semibold text-[#3B4238] tabular-nums">
                {summary.totalItems} pos tercatat
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight uppercase text-[#0E0F0C] sm:text-4xl">
              Wedding Budget Planner
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#3B4238]">
              Pantau estimasi vs biaya aktual pernikahan Anda di seluruh
              perangkat dengan status pembayaran terstruktur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {externalDeliveryUrl ? (
              <a
                href={externalDeliveryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline", "md")}
              >
                <FileSpreadsheet
                  className="h-4 w-4 text-[#163300]"
                  aria-hidden="true"
                />
                <span>Buka Template Eksternal (Sheets / Notion)</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}

            <a
              href="/api/addons/budget-planner/export"
              download="wedding-budget-planner.csv"
              className={buttonClasses("sage", "md")}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Unduh CSV</span>
            </a>
          </div>
        </div>
      </WiseScrollReveal>

      {/* KPI Summary Cards */}
      <section
        aria-label="Ringkasan Anggaran"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <WiseScrollReveal>
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            className="h-full"
            innerClassName="h-full rounded-3xl"
          >
            <Card className="h-full border-[#D8DFD4] bg-white">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-bold uppercase tracking-wider text-[#5D6658]">
                  Total Estimasi
                </CardDescription>
                <CardTitle className="text-2xl font-extrabold text-[#0E0F0C] tabular-nums">
                  {formatIdr(summary.totalEstimated)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#3B4238]">
                Target anggaran dari seluruh kategori
              </CardContent>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>

        <WiseScrollReveal delay={0.04}>
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            className="h-full"
            innerClassName="h-full rounded-3xl"
          >
            <Card className="h-full border-[#163300] bg-[#163300] text-white shadow-[0_18px_40px_-24px_rgba(22,51,0,0.65)]">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-bold uppercase tracking-wider text-[#9FE870]">
                  Realisasi Aktual
                </CardDescription>
                <CardTitle className="text-2xl font-extrabold text-white tabular-nums">
                  {formatIdr(summary.totalActual)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#E8EBE6]">
                Total biaya tercatat sudah keluar
              </CardContent>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>

        <WiseScrollReveal delay={0.08}>
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            className="h-full"
            innerClassName="h-full rounded-3xl"
          >
            <Card className="h-full border-[#D8DFD4] bg-white">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-bold uppercase tracking-wider text-[#5D6658]">
                  Sisa / Selisih Anggaran
                </CardDescription>
                <CardTitle
                  className={`text-2xl font-extrabold tabular-nums ${
                    summary.remainingVariance < 0
                      ? "text-[#B91C1C]"
                      : "text-[#163300]"
                  }`}
                >
                  {formatIdr(summary.remainingVariance)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#3B4238]">
                {summary.remainingVariance < 0
                  ? "Melebihi estimasi awal"
                  : "Masih dalam batas estimasi"}
              </CardContent>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>

        <WiseScrollReveal delay={0.12}>
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            className="h-full"
            innerClassName="h-full rounded-3xl"
          >
            <Card className="h-full border-[#9FE870] bg-[#EDFCE4]">
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-bold uppercase tracking-wider text-[#163300]">
                  Status Pembayaran
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-1.5 text-xs tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-[#3B4238]">
                    Belum ({summary.byStatus.belum.count})
                  </span>
                  <span className="font-bold text-[#0E0F0C]">
                    {formatIdr(summary.byStatus.belum.estimatedAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#9A5B13]">
                    DP ({summary.byStatus.dp.count})
                  </span>
                  <span className="font-bold text-[#9A5B13]">
                    {formatIdr(summary.byStatus.dp.actualAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#163300]">
                    Lunas ({summary.byStatus.lunas.count})
                  </span>
                  <span className="font-bold text-[#163300]">
                    {formatIdr(summary.byStatus.lunas.actualAmount)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>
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

      {/* Add Budget Item Form */}
      <Card className="border-[#D8DFD4]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl uppercase">
            <Plus className="h-4 w-4 text-[#163300]" aria-hidden="true" />
            <span>Tambah Pos Anggaran (Budget Item)</span>
          </CardTitle>
          <CardDescription>
            Pilih kategori standar atau buat kategori kustom sesuai kebutuhan
            acara Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCreateItem}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="budget-category"
                className="block text-xs font-bold text-[#0E0F0C]"
              >
                Kategori
              </label>
              <select
                id="budget-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-[#D8DFD4] bg-white px-3 text-sm text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
              >
                {DEFAULT_BUDGET_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
                <option value={CUSTOM_CATEGORY_VALUE}>Kategori Kustom...</option>
              </select>
            </div>

            {selectedCategory === CUSTOM_CATEGORY_VALUE ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="budget-custom-category"
                  className="block text-xs font-bold text-[#0E0F0C]"
                >
                  Nama Kategori Kustom
                </label>
                <Input
                  id="budget-custom-category"
                  required
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Misal: KUA & Seserahan"
                />
              </div>
            ) : null}

            <div className="space-y-1.5 lg:col-span-2">
              <label
                htmlFor="budget-item-name"
                className="block text-xs font-bold text-[#0E0F0C]"
              >
                Nama Pos / Vendor
              </label>
              <Input
                id="budget-item-name"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Misal: Gedung Serbaguna Harmoni"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="budget-estimated"
                className="block text-xs font-bold text-[#0E0F0C]"
              >
                Estimasi (Rp)
              </label>
              <Input
                id="budget-estimated"
                type="number"
                min={0}
                step={1000}
                required
                value={estimatedAmount}
                onChange={(e) => setEstimatedAmount(e.target.value)}
                placeholder="25000000"
                className="tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="budget-actual"
                className="block text-xs font-bold text-[#0E0F0C]"
              >
                Aktual (Rp)
              </label>
              <Input
                id="budget-actual"
                type="number"
                min={0}
                step={1000}
                required
                value={actualAmount}
                onChange={(e) => setActualAmount(e.target.value)}
                placeholder="10000000"
                className="tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="budget-status"
                className="block text-xs font-bold text-[#0E0F0C]"
              >
                Status
              </label>
              <select
                id="budget-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as BudgetPaymentStatus)
                }
                className="flex h-10 w-full rounded-xl border border-[#D8DFD4] bg-white px-3 text-sm text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
              >
                <option value="belum">Belum</option>
                <option value="dp">DP</option>
                <option value="lunas">Lunas</option>
              </select>
            </div>

            <div className="flex justify-end sm:col-span-2 lg:col-span-6">
              <Button type="submit" disabled={submitting}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? "Menyimpan..." : "Tambah Item"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Budget Items Table */}
      <Card className="border-[#D8DFD4]">
        <CardHeader>
          <CardTitle className="text-xl uppercase">
            Daftar Pos Anggaran
          </CardTitle>
          <CardDescription>
            Perbarui nominal aktual atau ubah status pembayaran langsung di
            tabel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8DFD4] bg-[#F2F5F0] px-6 py-10 text-center text-sm text-[#3B4238]">
              Belum ada pos anggaran tercatat. Mulai tambahkan kebutuhan
              pernikahan pertama Anda di formulir atas.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D8DFD4] text-xs font-bold uppercase tracking-wider text-[#5D6658]">
                    <th className="py-3 pr-4">Kategori</th>
                    <th className="py-3 pr-4">Nama Pos</th>
                    <th className="py-3 pr-4 text-right">Estimasi</th>
                    <th className="py-3 pr-4 text-right">Aktual</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8DFD4]">
                  {items.map((item) => {
                    const isEditing = editingId === item.id && editDraft !== null;
                    const isBusy = busyItemId === item.id;
                    const meta = STATUS_META[item.status];

                    return (
                      <tr
                        key={item.id}
                        className="align-middle transition-colors hover:bg-[#F2F5F0]/60"
                      >
                        <td className="py-3 pr-4 font-semibold text-[#0E0F0C]">
                          {isEditing ? (
                            <Input
                              aria-label="Edit kategori"
                              value={editDraft.category}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  category: e.target.value,
                                })
                              }
                              className="h-9 min-w-[120px]"
                            />
                          ) : (
                            item.category
                          )}
                        </td>
                        <td className="py-3 pr-4 text-[#0E0F0C]">
                          {isEditing ? (
                            <Input
                              aria-label="Edit nama pos"
                              value={editDraft.itemName}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  itemName: e.target.value,
                                })
                              }
                              className="h-9 min-w-[160px]"
                            />
                          ) : (
                            item.itemName
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-[#3B4238]">
                          {isEditing ? (
                            <Input
                              aria-label="Edit estimasi"
                              type="number"
                              min={0}
                              value={editDraft.estimatedAmount}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  estimatedAmount: e.target.value,
                                })
                              }
                              className="h-9 min-w-[120px] text-right tabular-nums"
                            />
                          ) : (
                            formatIdr(item.estimatedAmount)
                          )}
                        </td>
                        <td className="py-3 pr-4 text-right font-bold tabular-nums text-[#0E0F0C]">
                          {isEditing ? (
                            <Input
                              aria-label="Edit aktual"
                              type="number"
                              min={0}
                              value={editDraft.actualAmount}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  actualAmount: e.target.value,
                                })
                              }
                              className="h-9 min-w-[120px] text-right tabular-nums"
                            />
                          ) : (
                            formatIdr(item.actualAmount)
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          {isEditing ? (
                            <select
                              aria-label="Edit status"
                              value={editDraft.status}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  status: e.target.value as BudgetPaymentStatus,
                                })
                              }
                              className="h-9 rounded-xl border border-[#D8DFD4] bg-white px-2.5 text-xs font-bold text-[#0E0F0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300]"
                            >
                              <option value="belum">Belum</option>
                              <option value="dp">DP</option>
                              <option value="lunas">Lunas</option>
                            </select>
                          ) : (
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {isEditing ? (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="sage"
                                  disabled={isBusy}
                                  aria-label={`Simpan ${item.itemName}`}
                                  onClick={() => handleSaveEdit(item.id)}
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Simpan</span>
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  disabled={isBusy}
                                  aria-label={`Batal edit ${item.itemName}`}
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditDraft(null);
                                  }}
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={isBusy}
                                  aria-label={`Edit ${item.itemName}`}
                                  onClick={() => startEditing(item)}
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  disabled={isBusy}
                                  aria-label={`Hapus ${item.itemName}`}
                                  onClick={() => handleDelete(item)}
                                >
                                  <Trash2
                                    className="h-3.5 w-3.5 text-[#B91C1C]"
                                    aria-hidden="true"
                                  />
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}
