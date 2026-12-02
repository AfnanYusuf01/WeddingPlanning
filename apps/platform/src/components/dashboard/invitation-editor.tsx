"use client";

import type {
  Invitation,
  InvitationData,
  Product,
  SectionConfig,
} from "@adans/shared";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Eye,
  Monitor,
  Rocket,
  Save,
  Smartphone,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WiseScrollReveal } from "@/components/ui/wise-3d-motion";
import { CoupleTab } from "./editor/couple-tab";
import { EventsTab } from "./editor/events-tab";
import { GalleryTab } from "./editor/gallery-tab";
import { GiftsMusicTab } from "./editor/gifts-music-tab";
import { QuoteTemplateTab } from "./editor/quote-template-tab";
import { SectionsTab } from "./editor/sections-tab";

export interface InvitationEditorProps {
  initialInvitation: Invitation;
  availableTemplates: Product[];
  invitationsOrigin: string;
}

export function InvitationEditor({
  initialInvitation,
  availableTemplates,
  invitationsOrigin,
}: InvitationEditorProps) {
  const [savedInvitation, setSavedInvitation] =
    useState<Invitation>(initialInvitation);
  const [contentData, setContentData] = useState<InvitationData>(
    () => structuredClone(initialInvitation.contentData)
  );
  const [activeSections, setActiveSections] = useState<SectionConfig>(
    () => ({ ...initialInvitation.activeSections })
  );
  const [saving, setSaving] = useState(false);
  const [switchingTemplate, setSwitchingTemplate] = useState(false);
  const [openingPreview, setOpeningPreview] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewViewport, setPreviewViewport] = useState<"mobile" | "desktop">(
    "mobile"
  );
  const [statusFeedback, setStatusFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const isDirty = useMemo(() => {
    return (
      JSON.stringify(contentData) !==
        JSON.stringify(savedInvitation.contentData) ||
      JSON.stringify(activeSections) !==
        JSON.stringify(savedInvitation.activeSections)
    );
  }, [contentData, activeSections, savedInvitation]);

  const currentTemplate = availableTemplates.find(
    (item) => item.slug === savedInvitation.templateSlug
  );

  async function saveChanges(overrideTemplateSlug?: string): Promise<boolean> {
    setSaving(true);
    setStatusFeedback(null);

    try {
      const response = await fetch(`/api/invitations/${savedInvitation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(overrideTemplateSlug
            ? { templateSlug: overrideTemplateSlug }
            : {}),
          contentData,
          activeSections,
        }),
      });
      const json = (await response.json()) as {
        invitation?: Invitation;
        error?: string;
      };

      if (!response.ok || !json.invitation) {
        setStatusFeedback({
          type: "error",
          message: json.error ?? "Gagal menyimpan perubahan undangan.",
        });
        return false;
      }

      setSavedInvitation(json.invitation);
      setContentData(structuredClone(json.invitation.contentData));
      setActiveSections({ ...json.invitation.activeSections });
      setStatusFeedback({
        type: "success",
        message: overrideTemplateSlug
          ? `Template diganti ke ${overrideTemplateSlug} dan perubahan tersimpan.`
          : "Semua perubahan draft berhasil disimpan.",
      });
      return true;
    } catch {
      setStatusFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menyimpan.",
      });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSwitchTemplate(nextSlug: string) {
    setSwitchingTemplate(true);
    try {
      await saveChanges(nextSlug);
    } finally {
      setSwitchingTemplate(false);
    }
  }

  async function handleOpenPrivatePreview() {
    setOpeningPreview(true);
    setStatusFeedback(null);

    try {
      if (isDirty) {
        const savedOk = await saveChanges();
        if (!savedOk) {
          return;
        }
      }

      const response = await fetch(
        `/api/invitations/${savedInvitation.id}/preview-token`,
        { method: "POST" }
      );
      const json = (await response.json()) as {
        previewUrl?: string;
        token?: string;
        error?: string;
      };

      if (!response.ok || !json.previewUrl) {
        setStatusFeedback({
          type: "error",
          message: json.error ?? "Gagal membuat tautan preview privat.",
        });
        return;
      }

      const resolvedUrl =
        json.previewUrl ||
        `${invitationsOrigin.replace(/\/$/, "")}/preview/draft/${savedInvitation.id}?token=${encodeURIComponent(json.token ?? "")}`;

      setPreviewUrl(resolvedUrl);
      setPreviewOpen(true);
    } catch {
      setStatusFeedback({
        type: "error",
        message: "Gagal membuka preview draft privat.",
      });
    } finally {
      setOpeningPreview(false);
    }
  }

  const coupleTitle = `${contentData.groom.nickName || "Mempelai Pria"} & ${contentData.bride.nickName || "Mempelai Wanita"}`;

  return (
    <div className="space-y-6 overflow-x-clip">
      <WiseScrollReveal>
        <div className="flex flex-col gap-4 rounded-3xl border border-[#D8DFD4] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(14,15,12,0.12)] lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3B4238] transition-colors hover:text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Daftar Undangan</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#0E0F0C] sm:text-3xl">
                {coupleTitle}
              </h1>
              <Badge
                variant={
                  savedInvitation.status === "active"
                    ? "sage"
                    : savedInvitation.status === "expired"
                      ? "destructive"
                      : "gold"
                }
              >
                {savedInvitation.status === "active"
                  ? `Aktif · ${savedInvitation.subdomain}`
                  : savedInvitation.status === "expired"
                    ? "Kedaluwarsa"
                    : "Draft · Belum Publik"}
              </Badge>
              <Badge variant="default">
                Template: {currentTemplate?.name ?? savedInvitation.templateSlug}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/dashboard/invitations/${savedInvitation.id}/guests`}
              className={buttonClasses("outline", "md")}
            >
              <Users className="h-4 w-4 text-[#163300]" aria-hidden="true" />
              <span>Tamu, WA &amp; RSVP</span>
            </Link>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={openingPreview || saving}
              onClick={handleOpenPrivatePreview}
            >
              <Eye className="h-4 w-4 text-[#163300]" aria-hidden="true" />
              <span>
                {openingPreview
                  ? "Menyiapkan Preview..."
                  : "Preview Draft Privat"}
              </span>
            </Button>

            <Button
              type="button"
              variant="sage"
              size="md"
              disabled={saving || switchingTemplate}
              onClick={() => saveChanges()}
            >
              {saving ? (
                <span>Menyimpan...</span>
              ) : isDirty ? (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Perubahan</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Tersimpan</span>
                </>
              )}
            </Button>

            {savedInvitation.status === "draft" ? (
              <Link
                href={`/checkout?invitationId=${savedInvitation.id}`}
                className={buttonClasses("primary", "md")}
              >
                <Rocket className="h-4 w-4" aria-hidden="true" />
                <span>Checkout &amp; Pilih Subdomain</span>
              </Link>
            ) : null}
          </div>
        </div>
      </WiseScrollReveal>

      {statusFeedback ? (
        <div
          role={statusFeedback.type === "error" ? "alert" : "status"}
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            statusFeedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#9FE870] bg-[#EDFCE4] text-[#163300]"
          }`}
        >
          {statusFeedback.message}
        </div>
      ) : null}

      <Tabs defaultValue="mempelai">
        <TabsList className="w-full justify-start overflow-x-auto rounded-2xl p-1.5">
          <TabsTrigger value="mempelai">Mempelai</TabsTrigger>
          <TabsTrigger value="kutipan-tema">Kutipan &amp; Template</TabsTrigger>
          <TabsTrigger value="acara">Acara &amp; Maps</TabsTrigger>
          <TabsTrigger value="galeri">Galeri Foto</TabsTrigger>
          <TabsTrigger value="amplop-musik">Amplop &amp; Musik</TabsTrigger>
          <TabsTrigger value="section">Pengaturan Section</TabsTrigger>
        </TabsList>

        <TabsContent value="mempelai">
          <CoupleTab
            invitationId={savedInvitation.id}
            data={contentData}
            onChange={setContentData}
          />
        </TabsContent>

        <TabsContent value="kutipan-tema">
          <QuoteTemplateTab
            data={contentData}
            currentTemplateSlug={savedInvitation.templateSlug}
            status={savedInvitation.status}
            availableTemplates={availableTemplates}
            switchingTemplate={switchingTemplate}
            onDataChange={setContentData}
            onSwitchTemplate={handleSwitchTemplate}
          />
        </TabsContent>

        <TabsContent value="acara">
          <EventsTab data={contentData} onChange={setContentData} />
        </TabsContent>

        <TabsContent value="galeri">
          <GalleryTab
            invitationId={savedInvitation.id}
            data={contentData}
            onChange={setContentData}
          />
        </TabsContent>

        <TabsContent value="amplop-musik">
          <GiftsMusicTab data={contentData} onChange={setContentData} />
        </TabsContent>

        <TabsContent value="section">
          <SectionsTab
            activeSections={activeSections}
            onChange={setActiveSections}
          />
        </TabsContent>
      </Tabs>

      <Dialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title="Preview Draft Privat"
        subtitle={`${coupleTitle} · ${currentTemplate?.name ?? savedInvitation.templateSlug}`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-[#D8DFD4] bg-[#E8EBE6] p-1">
              <button
                type="button"
                aria-pressed={previewViewport === "mobile"}
                onClick={() => setPreviewViewport("mobile")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-1 ${
                  previewViewport === "mobile"
                    ? "bg-[#163300] text-[#9FE870] shadow-sm"
                    : "text-[#3B4238] hover:text-[#0E0F0C]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mobile 390px</span>
              </button>
              <button
                type="button"
                aria-pressed={previewViewport === "desktop"}
                onClick={() => setPreviewViewport("desktop")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-1 ${
                  previewViewport === "desktop"
                    ? "bg-[#163300] text-[#9FE870] shadow-sm"
                    : "text-[#3B4238] hover:text-[#0E0F0C]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Desktop</span>
              </button>
            </div>

            {previewUrl ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline", "sm")}
              >
                <span>Buka di Tab Baru</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>

          {previewUrl ? (
            <div className="flex justify-center overflow-x-auto rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4">
              <iframe
                title="Preview Draft Privat Undangan"
                src={previewUrl}
                className={`h-[640px] max-w-full rounded-2xl border border-[#D8DFD4] bg-white shadow-lg transition-all ${
                  previewViewport === "mobile" ? "w-[390px]" : "w-full"
                }`}
              />
            </div>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
