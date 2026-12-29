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
import {
  WiseScrollReveal,
  WiseTilt3DCard,
} from "@/components/ui/wise-3d-motion";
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
    <div className="space-y-10 overflow-x-clip">
      <WiseScrollReveal>
        <section className="flex flex-col gap-4 border-b border-[#C8DDD0] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="blush">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Draft-First Multi-Invitation</span>
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight uppercase text-[#101C15] sm:text-4xl">
              Daftar Undangan Anda
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#3A4A41]">
              Buat satu atau beberapa draft Invitation gratis, ubah isi mempelai
              dan acara, uji berbagai Template saat masih berstatus draft, lalu
              publikasikan saat siap.
            </p>
          </div>

          <WiseTilt3DCard
            intensity={5}
            ambientFloat={false}
            innerClassName="rounded-2xl border border-[#133A27] bg-[#133A27] px-5 py-3.5 text-left text-white shadow-[0_14px_30px_-16px_rgba(19,58,39,0.55)] sm:text-right"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FBCFE8]">
              Total Invitation
            </p>
            <p className="mt-0.5 font-display text-3xl font-extrabold text-white tabular-nums">
              {invitations.length}
            </p>
          </WiseTilt3DCard>
        </section>
      </WiseScrollReveal>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
        >
          {errorMessage}
        </div>
      ) : null}

      <WiseScrollReveal delay={0.04}>
        <section aria-labelledby="create-draft-heading">
          <Card className="border-[#C8DDD0]">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#FCE7F0] text-[#9D174D]">
                  <LayoutTemplate className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <CardTitle
                  id="create-draft-heading"
                  className="font-display text-xl font-extrabold tracking-tight uppercase sm:text-2xl"
                >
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
                <p className="text-sm text-[#3A4A41]">
                  Belum ada Template aktif yang tersedia untuk akun ini.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
                        className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2 ${
                          isSelected
                            ? "border-[#C81E56] bg-[#FDF2F6] shadow-[0_8px_20px_-14px_rgba(200,30,86,0.35)]"
                            : "border-[#C8DDD0] bg-white hover:border-[#133A27]/45 hover:bg-[#EFF6F1]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-lg font-extrabold tracking-tight text-[#101C15]">
                              {template.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#3A4A41]">
                              {tagline}
                            </p>
                          </div>
                          {!template.isPublic ? (
                            <Badge variant="gold">
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>Privat</span>
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-4 font-display text-lg font-extrabold text-[#133A27] tabular-nums">
                          {formatIdr(template.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>

            <CardFooter className="border-t border-[#C8DDD0] pt-4">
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
      </WiseScrollReveal>

      <section aria-labelledby="my-invitations-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="my-invitations-heading"
            className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#101C15]"
          >
            Undangan Saya
          </h2>
        </div>

        {invitations.length === 0 ? (
          <Card className="border-dashed border-[#C8DDD0] bg-white/80 p-8 text-center">
            <p className="font-display text-xl font-extrabold tracking-tight text-[#101C15]">
              Belum ada draft Invitation
            </p>
            <p className="mt-1.5 text-sm text-[#3A4A41]">
              Pilih salah satu Template di atas lalu klik Buat Draft Baru untuk
              mulai menyusun undangan Anda.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {invitations.map((invitation, index) => {
              const statusMeta = getStatusMeta(invitation);
              const tpl = templateMap.get(invitation.templateSlug);
              const coupleTitle = `${invitation.contentData.groom.nickName} & ${invitation.contentData.bride.nickName}`;
              const firstEventDate = invitation.contentData.events[0]?.date;

              return (
                <WiseScrollReveal
                  key={invitation.id}
                  delay={Math.min(index * 0.04, 0.2)}
                >
                  <WiseTilt3DCard
                    intensity={4}
                    ambientFloat={false}
                    className="h-full"
                    innerClassName="h-full rounded-3xl"
                  >
                    <Card className="flex h-full flex-col border-[#C8DDD0] transition-colors hover:border-[#C81E56]/45">
                      <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant={statusMeta.variant}>
                            {statusMeta.label}
                          </Badge>
                          <span className="text-xs font-medium text-[#54685D]">
                            Template:{" "}
                            <strong className="font-bold text-[#101C15]">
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

                      <CardContent className="flex-1 space-y-2 text-xs text-[#3A4A41]">
                        <div className="flex flex-wrap items-center gap-4 tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 text-[#C81E56]"
                              aria-hidden="true"
                            />
                            <span>
                              {firstEventDate ?? "Tanggal belum diatur"}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <ImageIcon
                              className="h-3.5 w-3.5 text-[#133A27]"
                              aria-hidden="true"
                            />
                            <span>
                              {invitation.contentData.gallery.length}/12 Foto
                            </span>
                          </span>
                          <span>
                            {countActiveSections(invitation)}/7 Section Aktif
                          </span>
                        </div>
                      </CardContent>

                      <CardFooter className="flex-wrap border-t border-[#C8DDD0] pt-4">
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
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </CardFooter>
                    </Card>
                  </WiseTilt3DCard>
                </WiseScrollReveal>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
