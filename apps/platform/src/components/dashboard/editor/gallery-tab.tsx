"use client";

import { MAX_GALLERY_PHOTOS, type InvitationData } from "@adans/shared";
import { ImagePlus, Trash2 } from "lucide-react";
import { useState, type ChangeEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { compressImageFile } from "@/lib/image-compression";

interface GalleryTabProps {
  invitationId: string;
  data: InvitationData;
  onChange: (next: InvitationData) => void;
}

export function GalleryTab({
  invitationId,
  data,
  onChange,
}: GalleryTabProps) {
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const count = data.gallery.length;
  const remaining = Math.max(0, MAX_GALLERY_PHOTOS - count);
  const isAtLimit = count >= MAX_GALLERY_PHOTOS;

  async function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selectedFiles.length === 0) return;

    setErrorMessage(null);

    if (remaining === 0) {
      setErrorMessage(
        `Galeri sudah mencapai batas maksimal ${MAX_GALLERY_PHOTOS} foto.`
      );
      return;
    }

    let filesToProcess = selectedFiles;
    if (selectedFiles.length > remaining) {
      setErrorMessage(
        `Maksimal ${MAX_GALLERY_PHOTOS} foto galeri per Invitation. Hanya ${remaining} foto pertama yang dapat ditambahkan.`
      );
      filesToProcess = selectedFiles.slice(0, remaining);
    }

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of filesToProcess) {
        const compressed = await compressImageFile(file);
        const formData = new FormData();
        formData.append("file", compressed.file);
        formData.append("invitationId", invitationId);
        formData.append("purpose", "gallery");

        const response = await fetch("/api/uploads/gallery", {
          method: "POST",
          body: formData,
        });
        const json = (await response.json()) as {
          url?: string;
          error?: string;
        };

        if (!response.ok || !json.url) {
          throw new Error(json.error ?? "Gagal mengunggah foto galeri.");
        }
        uploadedUrls.push(json.url);
      }

      if (uploadedUrls.length > 0) {
        onChange({
          ...data,
          gallery: [...data.gallery, ...uploadedUrls].slice(
            0,
            MAX_GALLERY_PHOTOS
          ),
        });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memproses foto."
      );
    } finally {
      setUploading(false);
    }
  }

  function removePhoto(index: number) {
    onChange({
      ...data,
      gallery: data.gallery.filter((_, idx) => idx !== index),
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-xl">Galeri Foto Prewedding</CardTitle>
          <CardDescription>
            Semua foto dikompresi otomatis di browser (WebP/JPEG) sebelum
            diunggah agar undangan ringan dibuka di jaringan seluler.
          </CardDescription>
        </div>

        <Badge variant={isAtLimit ? "gold" : "sage"} className="tabular-nums">
          {count}/{MAX_GALLERY_PHOTOS} Foto
        </Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-[#D8DFD4] bg-[#F2F5F0] p-5">
          <label
            htmlFor="gallery-upload-input"
            className={`inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs font-bold transition-all ${
              isAtLimit || uploading
                ? "cursor-not-allowed bg-[#E8EBE6] text-[#5D6658]"
                : "cursor-pointer border border-[#163300]/15 bg-[#9FE870] text-[#163300] hover:bg-[#8ADD5C]"
            }`}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>
              {uploading
                ? "Mengompresi & Mengunggah..."
                : isAtLimit
                  ? "Batas 12 Foto Tercapai"
                  : "Tambah Foto Galeri"}
            </span>
            <input
              id="gallery-upload-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={isAtLimit || uploading}
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>
          <p className="text-xs text-[#3B4238]">
            Format JPG, PNG, atau WebP &middot; Sisa slot:{" "}
            <strong className="font-bold text-[#0E0F0C] tabular-nums">
              {remaining}
            </strong>
          </p>
        </div>

        {data.gallery.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#5D6658]">
            Belum ada foto galeri. Tambahkan foto atau matikan section Galeri
            di Pengaturan Section.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.gallery.map((photoUrl, index) => (
              <figure
                key={`${photoUrl.slice(0, 48)}-${index}`}
                className="group relative overflow-hidden rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0]"
              >
                <img
                  src={photoUrl}
                  alt={`Foto galeri ${index + 1}`}
                  className="aspect-[4/5] w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-[#D8DFD4] bg-white px-2.5 py-2">
                  <span className="text-[11px] font-semibold text-[#3B4238] tabular-nums">
                    Foto #{index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Hapus foto ${index + 1}`}
                    onClick={() => removePhoto(index)}
                  >
                    <Trash2
                      className="h-3.5 w-3.5 text-[#B91C1C]"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </figure>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
