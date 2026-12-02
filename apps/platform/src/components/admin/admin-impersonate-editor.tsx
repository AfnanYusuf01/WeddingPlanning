"use client";

import type {
  Invitation,
  InvitationData,
  SectionConfig,
  UserRole,
} from "@adans/shared";
import { ArrowLeft, Check, Lock, Save, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CoupleTab } from "@/components/dashboard/editor/couple-tab";
import { EventsTab } from "@/components/dashboard/editor/events-tab";
import { FieldGroup, TEXTAREA_CLASSES } from "@/components/dashboard/editor/field-group";
import { GalleryTab } from "@/components/dashboard/editor/gallery-tab";
import { GiftsMusicTab } from "@/components/dashboard/editor/gifts-music-tab";
import { SectionsTab } from "@/components/dashboard/editor/sections-tab";
import { Badge } from "@/components/ui/badge";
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
import { WiseScrollReveal } from "@/components/ui/wise-3d-motion";

export interface AdminImpersonateEditorProps {
  initialInvitation: Invitation;
  owner: {
    id: string;
    email: string;
    fullName: string | null;
    role: UserRole;
  } | null;
  hasTerimaBeres: boolean;
}

export function AdminImpersonateEditor({
  initialInvitation,
  owner,
  hasTerimaBeres,
}: AdminImpersonateEditorProps) {
  const [savedInvitation, setSavedInvitation] =
    useState<Invitation>(initialInvitation);
  const [contentData, setContentData] = useState<InvitationData>(
    () => structuredClone(initialInvitation.contentData)
  );
  const [activeSections, setActiveSections] = useState<SectionConfig>(
    () => ({ ...initialInvitation.activeSections })
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  async function handleSaveImpersonation() {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/invitations/${savedInvitation.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentData, activeSections }),
      });
      const json = (await res.json()) as {
        invitation?: Invitation;
        error?: string;
      };
      if (!res.ok || !json.invitation) {
        setFeedback({
          type: "error",
          message: json.error ?? "Gagal menyimpan perubahan impersonate edit.",
        });
        return;
      }

      setSavedInvitation(json.invitation);
      setContentData(structuredClone(json.invitation.contentData));
      setActiveSections({ ...json.invitation.activeSections });
      setFeedback({
        type: "success",
        message: "Perubahan konten dan section undangan klien berhasil disimpan.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat menyimpan.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 overflow-x-clip">
      <WiseScrollReveal>
        <div className="flex flex-col gap-4 rounded-3xl border border-[#D8DFD4] bg-white p-5 shadow-[0_12px_28px_-20px_rgba(14,15,12,0.2)] lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-[#3B4238] transition-colors hover:text-[#163300] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Admin Console</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blush">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Impersonate Edit</span>
              </Badge>
              {hasTerimaBeres ? (
                <Badge variant="sage">Layanan Terima Beres</Badge>
              ) : null}
              <Badge variant="default">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Template: {savedInvitation.templateSlug}</span>
              </Badge>
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#0E0F0C] sm:text-3xl">
              Bantu Edit: {contentData.groom.nickName} &amp;{" "}
              {contentData.bride.nickName}
            </h1>
            <p className="text-xs text-[#3B4238]">
              Pemilik: <strong className="text-[#0E0F0C]">{owner?.fullName || owner?.email || savedInvitation.userId}</strong>{" "}
              &middot; Subdomain: <strong className="text-[#0E0F0C]">{savedInvitation.subdomain ?? "Draft"}</strong>
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={saving}
            onClick={handleSaveImpersonation}
          >
            {saving ? (
              <span>Menyimpan...</span>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Bantu Edit</span>
              </>
            )}
          </Button>
        </div>
      </WiseScrollReveal>

      {feedback ? (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#9FE870] bg-[#EDFCE4] text-[#163300]"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      <Tabs defaultValue="mempelai">
        <TabsList className="w-full justify-start overflow-x-auto rounded-2xl p-1.5">
          <TabsTrigger value="mempelai">Mempelai</TabsTrigger>
          <TabsTrigger value="kutipan">Kutipan</TabsTrigger>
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

        <TabsContent value="kutipan">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Kutipan &amp; Ayat</CardTitle>
              <CardDescription>
                Template terkunci pada{" "}
                <strong>{savedInvitation.templateSlug}</strong> agar sesuai
                pembelian klien.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FieldGroup htmlFor="admin-quote-text" label="Teks Kutipan">
                <textarea
                  id="admin-quote-text"
                  className={TEXTAREA_CLASSES}
                  value={contentData.quote?.text ?? ""}
                  onChange={(e) =>
                    setContentData({
                      ...contentData,
                      quote: {
                        text: e.target.value,
                        source: contentData.quote?.source,
                      },
                    })
                  }
                />
              </FieldGroup>
              <FieldGroup
                htmlFor="admin-quote-source"
                label="Sumber Kutipan (Opsional)"
              >
                <Input
                  id="admin-quote-source"
                  value={contentData.quote?.source ?? ""}
                  onChange={(e) =>
                    setContentData({
                      ...contentData,
                      quote: {
                        text: contentData.quote?.text ?? "",
                        source: e.target.value,
                      },
                    })
                  }
                />
              </FieldGroup>
            </CardContent>
          </Card>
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
    </div>
  );
}
