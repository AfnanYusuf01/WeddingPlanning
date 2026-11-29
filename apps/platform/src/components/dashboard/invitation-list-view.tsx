"use client";

import type { Invitation, Product } from "@adans/shared";
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  ImageIcon,
  LayoutTemplate,
  Lock,
  Plus,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import { formatIdr } from "@/lib/utils";

export interface InvitationListViewProps {
  initialInvitations: Invitation[];
  templates: Product[];
  templateError?: string;
}

function getStatusMeta(invitation: Invitation): {
  label: string;
  variant: BadgeVariant;
} {
  if (invitation.status === "active") {
    return {
      label: `Aktif · ${invitation.subdomain ?? "-"}`,
      variant: "sage",
    };
  }
  if (invitation.status === "expired") {
    return { label: "Kedaluwarsa", variant: "destructive" };
  }
  return { label: "Draft · Belum Publik", variant: "gold" };
}

function countActiveSections(invitation: Invitation): number {
  return Object.values(invitation.activeSections).filter(Boolean).length;
}

export function InvitationListView({
  initialInvitations,
  templates,
  templateError,
}: InvitationListViewProps) {
  const router = useRouter();
  const [invitations, setInvitations] =
    useState<Invitation[]>(initialInvitations);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    templates[0]?.slug ?? "modern-minimal"
  );
  const [creating, setCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    templateError ?? null
  );

  const templateMap = new Map(templates.map((item) => [item.slug, item]));

  async function handleCreateDraft() {
    if (!selectedSlug) return;
    setCreating(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateSlug: selectedSlug }),
      });
      const json = (await response.json()) as {
        invitation?: Invitation;
        error?: string;
      };
      if (!response.ok || !json.invitation) {
        setErrorMessage(json.error ?? "Gagal membuat draft Invitation.");
        return;
      }

      setInvitations((prev) => [json.invitation!, ...prev]);
      router.push(`/dashboard/invitations/${json.invitation.id}`);
      router.refresh();
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat membuat draft.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className="flex flex-col gap-4 border-b border-[#E7DFD5] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="blush">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Draft-First Multi-Invitation</span>
          </Badge>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#1C1917] sm:text-4xl">
            Daftar Undangan Anda
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
            Buat satu atau beberapa draft Invitation gratis, ubah isi mempelai
            dan acara, uji berbagai Template saat masih berstatus draft, lalu
            publikasikan saat siap.
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            Total Invitation
          </p>
          <p className="font-serif text-3xl font-bold text-[#1C1917] tabular-nums">
            {invitations.length}
          </p>
        </div>
      </section>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
        >
          {errorMessage}
        </div>
      ) : null}

      <section aria-labelledby="create-draft-heading">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <LayoutTemplate
                className="h-5 w-5 text-[#BE185D]"
                aria-hidden="true"
              />
              <CardTitle id="create-draft-heading" className="text-2xl">
                Buat Draft Undangan Baru
              </CardTitle>
            </div>
            <CardDescription>
              Pilih Template awal di bawah. Selama status masih draft, Anda
              bebas mengganti Template kapan saja tanpa kehilangan data.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {templates.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                Belum ada Template aktif yang tersedia untuk akun ini.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {templates.map((template) => {
                  const isSelected = selectedSlug === template.slug;
                  const tagline =
                    typeof template.metadata.tagline === "string"
                      ? template.metadata.tagline
                      : "Template 9:16";

                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedSlug(template.slug)}
                      aria-pressed={isSelected}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2 ${
                        isSelected
                          ? "border-[#BE185D] bg-[#FDF2F6]/65"
                          : "border-[#E7DFD5] bg-white hover:border-[#D6CBBF] hover:bg-[#FCF9F5]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-serif text-xl font-semibold text-[#1C1917]">
                            {template.name}
                          </p>
                          <p className="text-xs text-[#57534E]">{tagline}</p>
                        </div>
                        {!template.isPublic ? (
                          <Badge variant="gold">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Privat</span>
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-4 font-serif text-lg font-bold text-[#1C1917] tabular-nums">
                        {formatIdr(template.price)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>

          <CardFooter className="border-t border-[#E7DFD5] pt-4">
            <Button
              type="button"
              size="lg"
              disabled={creating || templates.length === 0}
              onClick={handleCreateDraft}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{creating ? "Membuat Draft..." : "Buat Draft Baru"}</span>
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section aria-labelledby="my-invitations-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="my-invitations-heading"
            className="font-serif text-2xl font-semibold text-[#1C1917]"
          >
            Undangan Saya
          </h2>
        </div>

        {invitations.length === 0 ? (
          <Card className="border-dashed bg-white/70 p-8 text-center">
            <p className="font-serif text-xl font-semibold text-[#1C1917]">
              Belum ada draft Invitation
            </p>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Pilih salah satu Template di atas lalu klik Buat Draft Baru untuk
              mulai menyusun undangan Anda.
            </p>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {invitations.map((invitation) => {
              const statusMeta = getStatusMeta(invitation);
              const tpl = templateMap.get(invitation.templateSlug);
              const coupleTitle = `${invitation.contentData.groom.nickName} & ${invitation.contentData.bride.nickName}`;
              const firstEventDate = invitation.contentData.events[0]?.date;

              return (
                <Card key={invitation.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={statusMeta.variant}>
                        {statusMeta.label}
                      </Badge>
                      <span className="text-xs font-medium text-[#78716C]">
                        Template:{" "}
                        <strong className="text-[#1C1917]">
                          {tpl?.name ?? invitation.templateSlug}
                        </strong>
                      </span>
                    </div>
                    <CardTitle className="mt-3 text-2xl">
                      {coupleTitle}
                    </CardTitle>
                    <CardDescription>
                      {invitation.contentData.groom.fullName} &amp;{" "}
                      {invitation.contentData.bride.fullName}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-2 text-xs text-[#57534E]">
                    <div className="flex flex-wrap items-center gap-4 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
                        <span>{firstEventDate ?? "Tanggal belum diatur"}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <ImageIcon className="h-3.5 w-3.5 text-[#78716C]" aria-hidden="true" />
                        <span>
                          {invitation.contentData.gallery.length}/12 Foto
                        </span>
                      </span>
                      <span>
                        {countActiveSections(invitation)}/7 Section Aktif
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="flex-wrap border-t border-[#E7DFD5] pt-4">
                    <Link
                      href={`/dashboard/invitations/${invitation.id}`}
                      className={buttonClasses("primary", "md", "flex-1")}
                    >
                      <span>Edit Undangan</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {invitation.status === "draft" ? (
                      <Link
                        href={`/checkout?invitationId=${invitation.id}`}
                        className={buttonClasses("outline", "md")}
                      >
                        <span>Checkout &amp; Publikasikan</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
