import crypto from "node:crypto";
import { getAdansApp } from "@adans/core";
import { createAdminSupabaseClient, hasSupabaseAdminEnv } from "@adans/database";
import { MAX_GALLERY_PHOTOS } from "@adans/shared";
import { NextResponse } from "next/server";
import { handleApiError, unauthorizedResponse } from "@/lib/api-errors";
import { getServerAuthSession } from "@/lib/auth-session";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_COMPRESSED_BYTES = 5 * 1024 * 1024;
const DEFAULT_GALLERY_BUCKET = "invitation-gallery";

function extensionForMime(mimeType: string): string {
  if (mimeType === "image/webp") return "webp";
  if (mimeType === "image/png") return "png";
  return "jpg";
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.size === "number" &&
    typeof value.type === "string"
  );
}

async function readBlobBytes(blob: Blob): Promise<Buffer> {
  if (typeof blob.arrayBuffer === "function") {
    return Buffer.from(await blob.arrayBuffer());
  }
  return Buffer.from(await new Response(blob).arrayBuffer());
}

export async function POST(request: Request) {
  const session = await getServerAuthSession();
  if (!session) {
    return unauthorizedResponse();
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Form upload tidak valid." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const invitationIdValue = formData.get("invitationId");
  const purposeValue = formData.get("purpose");
  const purpose = typeof purposeValue === "string" ? purposeValue : "gallery";

  if (typeof invitationIdValue !== "string" || !invitationIdValue.trim()) {
    return NextResponse.json(
      { error: "ID undangan wajib disertakan." },
      { status: 400 }
    );
  }

  if (!isUploadedFile(file)) {
    return NextResponse.json(
      { error: "File gambar wajib dipilih." },
      { status: 400 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Format gambar harus JPG, PNG, atau WebP." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_COMPRESSED_BYTES) {
    return NextResponse.json(
      { error: "Ukuran gambar terkompresi maksimal 5MB." },
      { status: 400 }
    );
  }

  try {
    const invitation = await getAdansApp().invitations.getOwnedInvitationForPreview(
      session.userId,
      invitationIdValue.trim()
    );

    if (
      purpose === "gallery" &&
      invitation.contentData.gallery.length >= MAX_GALLERY_PHOTOS
    ) {
      return NextResponse.json(
        { error: `Maksimal ${MAX_GALLERY_PHOTOS} foto galeri per Invitation.` },
        { status: 400 }
      );
    }

    const buffer = await readBlobBytes(file);

    if (hasSupabaseAdminEnv()) {
      const supabase = createAdminSupabaseClient();
      const bucket =
        process.env.SUPABASE_GALLERY_BUCKET?.trim() || DEFAULT_GALLERY_BUCKET;
      const ext = extensionForMime(file.type);
      const objectPath = `${session.userId}/${invitation.id}/${purpose}-${crypto.randomUUID()}.${ext}`;

      let uploadRes = await supabase.storage
        .from(bucket)
        .upload(objectPath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadRes.error && /bucket/i.test(uploadRes.error.message)) {
        await supabase.storage.createBucket(bucket, { public: true });
        uploadRes = await supabase.storage
          .from(bucket)
          .upload(objectPath, buffer, {
            contentType: file.type,
            upsert: false,
          });
      }

      if (uploadRes.error) {
        return NextResponse.json(
          { error: `Gagal mengunggah gambar: ${uploadRes.error.message}` },
          { status: 500 }
        );
      }

      const { data: publicData } = supabase.storage
        .from(bucket)
        .getPublicUrl(objectPath);

      return NextResponse.json({
        url: publicData.publicUrl,
        storage: "supabase",
      });
    }

    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      url: dataUrl,
      storage: "local-data-url",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
