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
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-3xl border border-[#E7DFD5] bg-white p-5 shadow-[0_2px_8px_rgba(28,25,23,0.04)] lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <Link
            href={`/dashboard/invitations/${invitation.id}`}
            className="inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-[#57534E] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Editor Undangan</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-2xl font-bold text-[#1C1917] sm:text-3xl">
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
            <p className="text-xs text-[#57534E]">
              Anda sudah dapat menyusun daftar tamu dan template WhatsApp. Link
              live akan otomatis memakai Subdomain pilihan Anda setelah Checkout
              &amp; Aktivasi.
            </p>
          ) : null}
        </div>
      </section>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#C3DDD0] bg-[#ECF4F0] text-[#2D5A47]"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <section
        aria-label="Ringkasan Analitik Kunjungan"
        className="grid gap-4 sm:grid-cols-3"
      >
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
              <BarChart3 className="h-3.5 w-3.5 text-[#BE185D]" aria-hidden="true" />
              <span>Total Kunjungan</span>
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums">
              {analytics.totalVisits}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-[#57534E]">
            Semua kunjungan halaman undangan live (termasuk tamu umum).
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
              <Users className="h-3.5 w-3.5 text-[#2D5A47]" aria-hidden="true" />
              <span>Tamu Unik Membuka</span>
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums">
              {analytics.uniqueGuestOpens} / {analytics.totalGuests}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-[#57534E]">
            Tamu terdaftar yang sudah membuka tautan personal mereka.
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="mt-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
              <Eye className="h-3.5 w-3.5 text-[#9A5B13]" aria-hidden="true" />
              <span>Persentase Terbuka</span>
            </CardDescription>
            <CardTitle className="text-3xl font-bold tabular-nums">
              {analytics.openRatePercentage}%
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs text-[#57534E]">
            Rasio tamu terdaftar yang telah membuka undangan.
          </CardContent>
        </Card>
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
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <UserPlus
                    className="h-4 w-4 text-[#BE185D]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl">Tambah Tamu Satuan</CardTitle>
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
                      className="block text-xs font-semibold text-[#1C1917]"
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
                      className="block text-xs font-semibold text-[#1C1917]"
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

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users
                    className="h-4 w-4 text-[#2D5A47]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl">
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
                      className="block text-xs font-semibold text-[#1C1917]"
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
                      className="mt-1 w-full rounded-xl border border-[#D6CBBF] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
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

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageCircle
                    className="h-4 w-4 text-[#2D5A47]"
                    aria-hidden="true"
                  />
                  <CardTitle className="text-xl">
                    Template Pesan WhatsApp
                  </CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#57534E]">
                  <span className="rounded-md bg-[#F4EDE4] px-2 py-0.5 font-mono text-[#1C1917]">
                    {"{nama_tamu}"}
                  </span>
                  <span className="rounded-md bg-[#F4EDE4] px-2 py-0.5 font-mono text-[#1C1917]">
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
              <label
                htmlFor="wa-template-editor"
                className="sr-only"
              >
                Template Pesan WhatsApp
              </label>
              <textarea
                id="wa-template-editor"
                rows={5}
                value={waTemplate}
                onChange={(e) => setWaTemplate(e.target.value)}
                className="w-full rounded-xl border border-[#D6CBBF] bg-[#FCF9F5] px-3.5 py-2.5 text-sm text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                Daftar Tamu &amp; Status Kunjungan
              </CardTitle>
              <CardDescription>
                Salin link personal (?to=) atau kirim langsung melalui WhatsApp
                tanpa biaya gateway.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.guests.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D6CBBF] bg-[#FCF9F5] p-8 text-center text-sm text-[#57534E]">
                  Belum ada tamu terdaftar. Tambahkan tamu di formulir di atas
                  untuk membuat tautan personal.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E7DFD5] text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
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
                            className="border-b border-[#E7DFD5] last:border-b-0"
                          >
                            <td className="px-3 py-3.5 align-top">
                              <p className="font-semibold text-[#1C1917]">
                                {guest.name}
                              </p>
                              {guest.phoneNumber ? (
                                <p className="mt-0.5 text-[11px] text-[#57534E] tabular-nums">
                                  {guest.phoneNumber}
                                </p>
                              ) : null}
                            </td>

                            <td className="px-3 py-3.5 align-top">
                              <div className="flex items-center gap-2">
                                <span className="max-w-[280px] truncate rounded-lg bg-[#F4EDE4] px-2.5 py-1 font-mono text-[11px] text-[#1C1917]">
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
                                        className="h-3.5 w-3.5 text-[#2D5A47]"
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
                                  <Badge variant="sage" className="tabular-nums">
                                    Sudah Dibuka ({guest.visitCount}x)
                                  </Badge>
                                  <p className="text-[11px] text-[#57534E] tabular-nums">
                                    Terakhir: {formatDateTime(guest.lastVisitedAt)}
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
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#2D5A47] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#234839] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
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
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                  Hadir
                </CardDescription>
                <CardTitle className="text-3xl font-bold text-[#2D5A47] tabular-nums">
                  {rsvpSummary.hadirCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                  Tidak Hadir
                </CardDescription>
                <CardTitle className="text-3xl font-bold text-[#B91C1C] tabular-nums">
                  {rsvpSummary.tidakHadirCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                  Ragu
                </CardDescription>
                <CardTitle className="text-3xl font-bold text-[#9A5B13] tabular-nums">
                  {rsvpSummary.raguCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="mt-0 text-xs font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                  Total Pax
                </CardDescription>
                <CardTitle className="text-3xl font-bold text-[#1C1917] tabular-nums">
                  {rsvpSummary.totalPax}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">
                Buku Tamu &amp; Moderasi Ucapan
              </CardTitle>
              <CardDescription>
                Sembunyikan ucapan spam atau yang tidak pantas agar tidak tampil
                di halaman undangan publik.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {rsvpSummary.rsvps.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D6CBBF] bg-[#FCF9F5] p-8 text-center text-sm text-[#57534E]">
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
                          : "border-[#E7DFD5] bg-[#FCF9F5]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#1C1917]">
                              {rsvp.guestName}
                            </p>
                            <Badge variant={meta.variant} className="tabular-nums">
                              {meta.label}
                              {rsvp.attendance !== "tidak_hadir"
                                ? ` (${rsvp.pax} pax)`
                                : ""}
                            </Badge>
                            {rsvp.isHidden ? (
                              <Badge variant="destructive">Disembunyikan</Badge>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-[#78716C] tabular-nums">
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
                                className="h-3.5 w-3.5 text-[#2D5A47]"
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
                        <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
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
