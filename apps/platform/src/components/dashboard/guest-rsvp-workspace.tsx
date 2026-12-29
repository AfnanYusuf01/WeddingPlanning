"use client";

import {
  DEFAULT_WHATSAPP_TEMPLATE,
  buildGuestInvitationUrl,
  buildShareMessage,
  computeRsvpSummary,
  type AnalyticsSummary,
  type GuestAnalyticsRow,
  type Invitation,
  type Rsvp,
  type RsvpAttendance,
  type RsvpSummary,
} from "@adans/shared";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Copy,
  Eye,
  EyeOff,
  MessageCircle,
  Send,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export interface GuestRsvpWorkspaceProps {
  invitation: Invitation;
  initialAnalytics: AnalyticsSummary;
  initialRsvpSummary: RsvpSummary;
  invitationsRootDomain: string;
}

const ATTENDANCE_META: Record<
  RsvpAttendance,
  { label: string; variant: BadgeVariant }
> = {
  hadir: { label: "Hadir", variant: "sage" },
  tidak_hadir: { label: "Tidak Hadir", variant: "destructive" },
  ragu: { label: "Ragu", variant: "gold" },
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "-";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function GuestRsvpWorkspace({
  invitation,
  initialAnalytics,
  initialRsvpSummary,
  invitationsRootDomain,
}: GuestRsvpWorkspaceProps) {
  const [analytics, setAnalytics] =
    useState<AnalyticsSummary>(initialAnalytics);
  const [rsvpSummary, setRsvpSummary] =
    useState<RsvpSummary>(initialRsvpSummary);
  const [singleName, setSingleName] = useState("");
  const [singlePhone, setSinglePhone] = useState("");
  const [bulkNamesText, setBulkNamesText] = useState("");
  const [waTemplate, setWaTemplate] = useState(DEFAULT_WHATSAPP_TEMPLATE);
  const [submittingGuests, setSubmittingGuests] = useState(false);
  const [deletingGuestId, setDeletingGuestId] = useState<string | null>(null);
  const [moderatingRsvpId, setModeratingRsvpId] = useState<string | null>(null);
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const coupleTitle = `${invitation.contentData.groom.nickName || "Mempelai Pria"} & ${invitation.contentData.bride.nickName || "Mempelai Wanita"}`;
  const effectiveSubdomain = invitation.subdomain ?? "undangan-anda";

  async function refreshAnalytics() {
    const response = await fetch(
      `/api/invitations/${invitation.id}/analytics`,
      { cache: "no-store" }
    );
    if (!response.ok) return;
    const json = (await response.json()) as { analytics?: AnalyticsSummary };
    if (json.analytics) {
      setAnalytics(json.analytics);
    }
  }

  async function handleAddSingleGuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!singleName.trim()) {
      setFeedback({ type: "error", message: "Nama tamu wajib diisi." });
      return;
    }

    setSubmittingGuests(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: singleName.trim(),
          phoneNumber: singlePhone.trim() || undefined,
        }),
      });
      const json = (await response.json()) as {
        created?: GuestAnalyticsRow[];
        skippedCount?: number;
        error?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menambahkan tamu.",
        });
        return;
      }

      setSingleName("");
      setSinglePhone("");
      await refreshAnalytics();
      setFeedback({
        type: "success",
        message:
          (json.created?.length ?? 0) > 0
            ? "Tamu berhasil ditambahkan."
            : "Nama tamu sudah terdaftar di daftar undangan.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menambahkan tamu.",
      });
    } finally {
      setSubmittingGuests(false);
    }
  }

  async function handleBulkImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bulkNamesText.trim()) {
      setFeedback({
        type: "error",
        message: "Masukkan minimal satu nama tamu untuk import massal.",
      });
      return;
    }

    setSubmittingGuests(true);
    setFeedback(null);
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/guests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ namesText: bulkNamesText }),
      });
      const json = (await response.json()) as {
        created?: GuestAnalyticsRow[];
        skippedCount?: number;
        error?: string;
      };
      if (!response.ok) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal melakukan import massal tamu.",
        });
        return;
      }

      setBulkNamesText("");
      await refreshAnalytics();
      const createdCount = json.created?.length ?? 0;
      const skippedCount = json.skippedCount ?? 0;
      setFeedback({
        type: "success",
        message:
          skippedCount > 0
            ? `${createdCount} tamu ditambahkan (${skippedCount} duplikat dilewati).`
            : `${createdCount} tamu berhasil diimport.`,
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat mengimport daftar tamu.",
      });
    } finally {
      setSubmittingGuests(false);
    }
  }

  async function handleDeleteGuest(guestId: string) {
    setDeletingGuestId(guestId);
    setFeedback(null);
    try {
      const response = await fetch(
        `/api/invitations/${invitation.id}/guests?guestId=${encodeURIComponent(guestId)}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        const json = (await response.json()) as { error?: string };
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menghapus data tamu.",
        });
        return;
      }
      await refreshAnalytics();
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menghapus tamu.",
      });
    } finally {
      setDeletingGuestId(null);
    }
  }

  async function handleCopyGuestLink(guestId: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedGuestId(guestId);
      setTimeout(() => {
        setCopiedGuestId((curr) => (curr === guestId ? null : curr));
      }, 2000);
    } catch {
      setFeedback({
        type: "error",
        message: "Gagal menyalin tautan ke clipboard.",
      });
    }
  }

  async function handleToggleRsvpHidden(rsvp: Rsvp) {
    setModeratingRsvpId(rsvp.id);
    setFeedback(null);
    try {
      const response = await fetch(`/api/invitations/${invitation.id}/rsvps`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rsvpId: rsvp.id,
          isHidden: !rsvp.isHidden,
        }),
      });
      const json = (await response.json()) as { rsvp?: Rsvp; error?: string };
      if (!response.ok || !json.rsvp) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal memperbarui status moderasi ucapan.",
        });
        return;
      }

      const updatedRsvps = rsvpSummary.rsvps.map((item) =>
        item.id === json.rsvp!.id ? json.rsvp! : item
      );
      setRsvpSummary(computeRsvpSummary(updatedRsvps));
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat memoderasi ucapan.",
      });
    } finally {
      setModeratingRsvpId(null);
    }
  }

  return (
    <div className="space-y-6 overflow-x-clip">
      <WiseScrollReveal>
        <section className="flex flex-col gap-4 rounded-3xl border border-[#C8DDD0] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(19,58,39,0.14)] lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Link
              href={`/dashboard/invitations/${invitation.id}`}
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3A4A41] transition-colors hover:text-[#133A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Editor Undangan</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#101C15] sm:text-3xl">
                {coupleTitle} · Tamu, WA &amp; RSVP
              </h1>
              <Badge
                variant={
                  invitation.status === "active"
                    ? "sage"
                    : invitation.status === "expired"
                      ? "destructive"
                      : "gold"
                }
              >
                {invitation.status === "active"
                  ? `Aktif · ${invitation.subdomain}`
                  : invitation.status === "expired"
                    ? "Kedaluwarsa"
                    : "Draft · Subdomain Belum Diklaim"}
              </Badge>
            </div>

            {invitation.status === "draft" ? (
              <p className="text-xs text-[#3A4A41]">
                Anda sudah dapat menyusun daftar tamu dan template WhatsApp.
                Link live akan otomatis memakai Subdomain pilihan Anda setelah
                Checkout &amp; Aktivasi.
              </p>
            ) : null}
          </div>
        </section>
      </WiseScrollReveal>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#8EE8B6] bg-[#D9F5E3] text-[#133A27]"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <section
        aria-label="Ringkasan Analitik Kunjungan"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <WiseScrollReveal>
          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            className="h-full"
            innerClassName="h-full rounded-3xl"
          >
            <Card className="h-full border-[#133A27] bg-[#133A27] text-white shadow-[0_18px_40px_-24px_rgba(19,58,39,0.65)]">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#8EE8B6]">
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Total Kunjungan</span>
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-white tabular-nums">
                  {analytics.totalVisits}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-[#E6EFE9]">
                Semua kunjungan halaman undangan live (termasuk tamu umum).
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
            <Card className="h-full border-[#C8DDD0]">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#54685D]">
                  <Users
                    className="h-3.5 w-3.5 text-[#133A27]"
                    aria-hidden="true"
                  />
                  <span>Tamu Unik Membuka</span>
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-[#101C15] tabular-nums">
                  {analytics.uniqueGuestOpens} / {analytics.totalGuests}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-[#3A4A41]">
                Tamu terdaftar yang sudah membuka tautan personal mereka.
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
            <Card className="h-full border-[#F9A8D4] bg-[#FDF2F6]">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#9D174D]">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Persentase Terbuka</span>
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-[#9D174D] tabular-nums">
                  {analytics.openRatePercentage}%
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 text-xs text-[#3A4A41]">
                Rasio tamu terdaftar yang telah membuka undangan.
              </CardContent>
            </Card>
          </WiseTilt3DCard>
        </WiseScrollReveal>
      </section>

      <Tabs defaultValue="guests">
        <TabsList className="w-full justify-start overflow-x-auto rounded-2xl p-1.5">
          <TabsTrigger value="guests">
            Tamu &amp; Share WA ({analytics.totalGuests})
          </TabsTrigger>
          <TabsTrigger value="rsvp">
            RSVP &amp; Moderasi ({rsvpSummary.totalSubmissions})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guests" className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card className="border-[#C8DDD0]">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <UserPlus
                    className="h-4 w-4 text-[#C81E56]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl uppercase">
                    Tambah Tamu Satuan
                  </CardTitle>
                </div>
                <CardDescription>
                  Tambahkan satu tamu beserta nomor WhatsApp (opsional) untuk
                  tautan personal langsung.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddSingleGuest} className="space-y-3">
                  <div>
                    <label
                      htmlFor="single-guest-name"
                      className="block text-xs font-bold text-[#101C15]"
                    >
                      Nama Tamu
                    </label>
                    <Input
                      id="single-guest-name"
                      value={singleName}
                      onChange={(e) => setSingleName(e.target.value)}
                      placeholder="Contoh: Keluarga Bpk. Hendra"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="single-guest-phone"
                      className="block text-xs font-bold text-[#101C15]"
                    >
                      Nomor WhatsApp (Opsional)
                    </label>
                    <Input
                      id="single-guest-phone"
                      value={singlePhone}
                      onChange={(e) => setSinglePhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="mt-1"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={submittingGuests}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah Tamu</span>
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border-[#C8DDD0]">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users
                    className="h-4 w-4 text-[#133A27]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl uppercase">
                    Import Massal Daftar Tamu
                  </CardTitle>
                </div>
                <CardDescription>
                  Tempel daftar nama tamu (satu nama per baris). Duplikat nama
                  akan dilewati otomatis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleBulkImport} className="space-y-3">
                  <div>
                    <label
                      htmlFor="bulk-guests-textarea"
                      className="block text-xs font-bold text-[#101C15]"
                    >
                      Import Massal (Satu Nama per Baris)
                    </label>
                    <textarea
                      id="bulk-guests-textarea"
                      rows={4}
                      value={bulkNamesText}
                      onChange={(e) => setBulkNamesText(e.target.value)}
                      placeholder={
                        "Keluarga Bpk. Hendra\nSiti Rahmawati\nRekan Divisi Produk"
                      }
                      className="mt-1 w-full rounded-xl border border-[#C8DDD0] bg-white px-3.5 py-2.5 text-sm text-[#101C15] placeholder:text-[#54685D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="sage"
                    size="md"
                    disabled={submittingGuests}
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span>Import Daftar Tamu</span>
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card className="border-[#C8DDD0]">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageCircle
                    className="h-4 w-4 text-[#133A27]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl uppercase">
                    Template Pesan WhatsApp
                  </CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#133A27]">
                  <span className="rounded-full border border-[#8EE8B6] bg-[#D9F5E3] px-2.5 py-0.5 font-mono text-[#133A27]">
                    {"{nama_tamu}"}
                  </span>
                  <span className="rounded-full border border-[#8EE8B6] bg-[#D9F5E3] px-2.5 py-0.5 font-mono text-[#133A27]">
                    {"{link_undangan}"}
                  </span>
                </div>
              </div>
              <CardDescription>
                Sesuaikan teks pengantar sebelum klik Kirim via WhatsApp untuk
                setiap tamu.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <label htmlFor="wa-template-editor" className="sr-only">
                Template Pesan WhatsApp
              </label>
              <textarea
                id="wa-template-editor"
                rows={5}
                value={waTemplate}
                onChange={(e) => setWaTemplate(e.target.value)}
                className="w-full rounded-xl border border-[#C8DDD0] bg-[#EFF6F1] px-3.5 py-2.5 text-sm text-[#101C15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
              />
            </CardContent>
          </Card>

          <Card className="border-[#C8DDD0]">
            <CardHeader>
              <CardTitle className="text-xl uppercase">
                Daftar Tamu &amp; Status Kunjungan
              </CardTitle>
              <CardDescription>
                Salin link personal (?to=) atau kirim langsung melalui WhatsApp
                tanpa biaya gateway.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.guests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C8DDD0] bg-[#EFF6F1] p-8 text-center text-sm text-[#3A4A41]">
                  Belum ada tamu terdaftar. Tambahkan tamu di formulir di atas
                  untuk membuat tautan personal.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#C8DDD0] text-[11px] font-bold uppercase tracking-wider text-[#54685D]">
                        <th className="px-3 py-3 whitespace-nowrap">
                          Nama Tamu
                        </th>
                        <th className="px-3 py-3 whitespace-nowrap">
                          Link Personal (?to=)
                        </th>
                        <th className="px-3 py-3 whitespace-nowrap">
                          Status Kunjungan
                        </th>
                        <th className="px-3 py-3 whitespace-nowrap text-right">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.guests.map((guest) => {
                        const personalUrl = buildGuestInvitationUrl({
                          subdomain: effectiveSubdomain,
                          guestSlug: guest.slugName,
                          rootDomain: invitationsRootDomain,
                        });
                        const share = buildShareMessage({
                          templateText: waTemplate,
                          guestName: guest.name,
                          invitationUrl: personalUrl,
                          phoneNumber: guest.phoneNumber,
                        });
                        const isCopied = copiedGuestId === guest.id;

                        return (
                          <tr
                            key={guest.id}
                            className="border-b border-[#C8DDD0] transition-colors last:border-b-0 hover:bg-[#EFF6F1]/60"
                          >
                            <td className="px-3 py-3.5 align-top">
                              <p className="font-bold text-[#101C15]">
                                {guest.name}
                              </p>
                              {guest.phoneNumber ? (
                                <p className="mt-0.5 text-[11px] text-[#3A4A41] tabular-nums">
                                  {guest.phoneNumber}
                                </p>
                              ) : null}
                            </td>

                            <td className="px-3 py-3.5 align-top">
                              <div className="flex items-center gap-2">
                                <span className="max-w-[280px] truncate rounded-lg border border-[#C8DDD0] bg-[#EFF6F1] px-2.5 py-1 font-mono text-[11px] text-[#101C15]">
                                  {personalUrl}
                                </span>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleCopyGuestLink(guest.id, personalUrl)
                                  }
                                >
                                  {isCopied ? (
                                    <>
                                      <Check
                                        className="h-3.5 w-3.5 text-[#133A27]"
                                        aria-hidden="true"
                                      />
                                      <span>Tersalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>Salin Link</span>
                                    </>
                                  )}
                                </Button>
                              </div>
                            </td>

                            <td className="px-3 py-3.5 align-top whitespace-nowrap">
                              {guest.opened ? (
                                <div className="space-y-1">
                                  <Badge
                                    variant="sage"
                                    className="tabular-nums"
                                  >
                                    Sudah Dibuka ({guest.visitCount}x)
                                  </Badge>
                                  <p className="text-[11px] text-[#54685D] tabular-nums">
                                    Terakhir:{" "}
                                    {formatDateTime(guest.lastVisitedAt)}
                                  </p>
                                </div>
                              ) : (
                                <Badge variant="gold">Belum Dibuka</Badge>
                              )}
                            </td>

                            <td className="px-3 py-3.5 align-top text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <a
                                  href={share.whatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#133A27] px-3.5 py-1.5 text-xs font-bold text-[#8EE8B6] transition-all hover:scale-[1.02] hover:bg-[#1B4D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
                                >
                                  <Send
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Kirim via WhatsApp</span>
                                </a>

                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  disabled={deletingGuestId === guest.id}
                                  aria-label={`Hapus ${guest.name}`}
                                  onClick={() => handleDeleteGuest(guest.id)}
                                >
                                  <Trash2
                                    className="h-4 w-4 text-[#B91C1C]"
                                    aria-hidden="true"
                                  />
                                </Button>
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
        </TabsContent>

        <TabsContent value="rsvp" className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="border-[#8EE8B6] bg-[#D9F5E3]">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-bold uppercase tracking-[0.12em] text-[#133A27]">
                  Hadir
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-[#133A27] tabular-nums">
                  {rsvpSummary.hadirCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="border-[#FECACA] bg-[#FEF2F2]/70">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-bold uppercase tracking-[0.12em] text-[#B91C1C]">
                  Tidak Hadir
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-[#B91C1C] tabular-nums">
                  {rsvpSummary.tidakHadirCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="border-[#F6DFB0] bg-[#FEF6E6]/70">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-bold uppercase tracking-[0.12em] text-[#9A5B13]">
                  Ragu
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-[#9A5B13] tabular-nums">
                  {rsvpSummary.raguCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="border-[#133A27] bg-[#133A27] text-white">
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-bold uppercase tracking-[0.12em] text-[#FBCFE8]">
                  Total Pax
                </CardDescription>
                <CardTitle className="text-3xl font-extrabold text-white tabular-nums">
                  {rsvpSummary.totalPax}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card className="border-[#C8DDD0]">
            <CardHeader>
              <CardTitle className="text-xl uppercase">
                Buku Tamu &amp; Moderasi Ucapan
              </CardTitle>
              <CardDescription>
                Sembunyikan ucapan spam atau yang tidak pantas agar tidak tampil
                di halaman undangan publik.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {rsvpSummary.rsvps.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C8DDD0] bg-[#EFF6F1] p-8 text-center text-sm text-[#3A4A41]">
                  Belum ada konfirmasi RSVP maupun ucapan dari tamu.
                </div>
              ) : (
                rsvpSummary.rsvps.map((rsvp) => {
                  const meta = ATTENDANCE_META[rsvp.attendance];
                  return (
                    <article
                      key={rsvp.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        rsvp.isHidden
                          ? "border-[#FECACA] bg-[#FEF2F2]/60"
                          : "border-[#C8DDD0] bg-[#EFF6F1]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#101C15]">
                              {rsvp.guestName}
                            </p>
                            <Badge
                              variant={meta.variant}
                              className="tabular-nums"
                            >
                              {meta.label}
                              {rsvp.attendance !== "tidak_hadir"
                                ? ` (${rsvp.pax} pax)`
                                : ""}
                            </Badge>
                            {rsvp.isHidden ? (
                              <Badge variant="destructive">Disembunyikan</Badge>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-[#54685D] tabular-nums">
                            {formatDateTime(rsvp.createdAt)}
                          </p>
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={moderatingRsvpId === rsvp.id}
                          onClick={() => handleToggleRsvpHidden(rsvp)}
                        >
                          {rsvp.isHidden ? (
                            <>
                              <Eye
                                className="h-3.5 w-3.5 text-[#133A27]"
                                aria-hidden="true"
                              />
                              <span>Tampilkan</span>
                            </>
                          ) : (
                            <>
                              <EyeOff
                                className="h-3.5 w-3.5 text-[#B91C1C]"
                                aria-hidden="true"
                              />
                              <span>Sembunyikan</span>
                            </>
                          )}
                        </Button>
                      </div>

                      {rsvp.message ? (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#3A4A41]">
                          {rsvp.message}
                        </p>
                      ) : null}
                    </article>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
