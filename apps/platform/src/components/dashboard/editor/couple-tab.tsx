"use client";

import type { InvitationData, InvitationParty } from "@adans/shared";
import { ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { compressImageFile } from "@/lib/image-compression";
import { FieldGroup } from "./field-group";

interface CoupleTabProps {
  invitationId: string;
  data: InvitationData;
  onChange: (next: InvitationData) => void;
}

interface PartyEditorCardProps {
  title: string;
  idPrefix: string;
  roleLabel: string;
  party: InvitationParty;
  uploading: boolean;
  onUpdate: (next: InvitationParty) => void;
  onUploadPhoto: (file: File) => Promise<void>;
}

function PartyEditorCard({
  title,
  idPrefix,
  roleLabel,
  party,
  uploading,
  onUpdate,
  onUploadPhoto,
}: PartyEditorCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FieldGroup
            htmlFor={`${idPrefix}-fullname`}
            label={`Nama Lengkap ${roleLabel}`}
          >
            <Input
              id={`${idPrefix}-fullname`}
              required
              value={party.fullName}
              onChange={(e) => onUpdate({ ...party, fullName: e.target.value })}
            />
          </FieldGroup>

          <FieldGroup
            htmlFor={`${idPrefix}-nickname`}
            label={`Nama Panggilan ${roleLabel}`}
          >
            <Input
              id={`${idPrefix}-nickname`}
              required
              value={party.nickName}
              onChange={(e) => onUpdate({ ...party, nickName: e.target.value })}
            />
          </FieldGroup>

          <FieldGroup htmlFor={`${idPrefix}-father`} label="Nama Ayah">
            <Input
              id={`${idPrefix}-father`}
              required
              value={party.fatherName}
              onChange={(e) =>
                onUpdate({ ...party, fatherName: e.target.value })
              }
            />
          </FieldGroup>

          <FieldGroup htmlFor={`${idPrefix}-mother`} label="Nama Ibu">
            <Input
              id={`${idPrefix}-mother`}
              required
              value={party.motherName}
              onChange={(e) =>
                onUpdate({ ...party, motherName: e.target.value })
              }
            />
          </FieldGroup>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FieldGroup
            htmlFor={`${idPrefix}-instagram`}
            label="Instagram (Opsional)"
            hint="Contoh: rakapratama (tanpa @)"
          >
            <Input
              id={`${idPrefix}-instagram`}
              value={party.instagram ?? ""}
              onChange={(e) =>
                onUpdate({
                  ...party,
                  instagram: e.target.value.replace(/^@/, "") || undefined,
                })
              }
              placeholder="username_instagram"
            />
          </FieldGroup>

          <FieldGroup
            htmlFor={`${idPrefix}-photo`}
            label="Foto Profil (Opsional)"
            hint="Dikompresi otomatis sebelum diunggah"
          >
            <div className="flex items-center gap-2">
              <label
                htmlFor={`${idPrefix}-photo`}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#D8DFD4] bg-white px-4 text-xs font-bold text-[#0E0F0C] transition-colors hover:border-[#163300] hover:bg-[#EDFCE4]"
              >
                <ImagePlus className="h-4 w-4 text-[#163300]" aria-hidden="true" />
                <span>{uploading ? "Mengunggah..." : "Pilih Foto"}</span>
                <input
                  id={`${idPrefix}-photo`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) await onUploadPhoto(file);
                  }}
                />
              </label>

              {party.photoUrl ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Hapus foto ${roleLabel}`}
                  onClick={() => onUpdate({ ...party, photoUrl: undefined })}
                >
                  <Trash2 className="h-4 w-4 text-[#B91C1C]" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </FieldGroup>
        </div>
      </CardContent>
    </Card>
  );
}

export function CoupleTab({ invitationId, data, onChange }: CoupleTabProps) {
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function uploadSinglePhoto(
    purpose: "groom" | "bride" | "cover",
    file: File
  ): Promise<string | null> {
    setUploadingTarget(purpose);
    setUploadError(null);
    try {
      const compressed = await compressImageFile(file);
      const formData = new FormData();
      formData.append("file", compressed.file);
      formData.append("invitationId", invitationId);
      formData.append("purpose", purpose);

      const response = await fetch("/api/uploads/gallery", {
        method: "POST",
        body: formData,
      });
      const json = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !json.url) {
        setUploadError(json.error ?? "Gagal mengunggah foto.");
        return null;
      }
      return json.url;
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Gagal memproses gambar."
      );
      return null;
    } finally {
      setUploadingTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      {uploadError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
        >
          {uploadError}
        </div>
      ) : null}

      <PartyEditorCard
        title="Data Mempelai Pria"
        idPrefix="groom"
        roleLabel="Mempelai Pria"
        party={data.groom}
        uploading={uploadingTarget === "groom"}
        onUpdate={(groom) => onChange({ ...data, groom })}
        onUploadPhoto={async (file) => {
          const url = await uploadSinglePhoto("groom", file);
          if (url) onChange({ ...data, groom: { ...data.groom, photoUrl: url } });
        }}
      />

      <PartyEditorCard
        title="Data Mempelai Wanita"
        idPrefix="bride"
        roleLabel="Mempelai Wanita"
        party={data.bride}
        uploading={uploadingTarget === "bride"}
        onUpdate={(bride) => onChange({ ...data, bride })}
        onUploadPhoto={async (file) => {
          const url = await uploadSinglePhoto("bride", file);
          if (url) onChange({ ...data, bride: { ...data.bride, photoUrl: url } });
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Foto Sampul (Cover)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="cover-image-upload"
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#D8DFD4] bg-white px-4 text-xs font-bold text-[#0E0F0C] transition-colors hover:border-[#163300] hover:bg-[#EDFCE4]"
            >
              <ImagePlus className="h-4 w-4 text-[#163300]" aria-hidden="true" />
              <span>
                {uploadingTarget === "cover"
                  ? "Mengompresi & Mengunggah..."
                  : "Unggah Foto Sampul"}
              </span>
              <input
                id="cover-image-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploadingTarget === "cover"}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  const url = await uploadSinglePhoto("cover", file);
                  if (url) onChange({ ...data, coverImageUrl: url });
                }}
              />
            </label>

            {data.coverImageUrl ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onChange({ ...data, coverImageUrl: undefined })}
              >
                Hapus Foto Sampul
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
