export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  preferredMimeType?: "image/webp" | "image/jpeg";
}

export interface CompressedImageResult {
  file: File;
  width: number;
  height: number;
  mimeType: string;
}

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function computeTargetDimensions(
  width: number,
  height: number,
  maxDimension: number
): { width: number; height: number } {
  if (width <= maxDimension && height <= maxDimension) {
    return { width: Math.max(1, width), height: Math.max(1, height) };
  }
  const scale = maxDimension / Math.max(width, height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal membaca file gambar."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses and downscales an image file on the client using an offscreen <canvas>
 * before sending it to object storage or local data URL encoding.
 */
export async function compressImageFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<CompressedImageResult> {
  if (!ACCEPTED_TYPES.has(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }

  const maxDimension = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.82;
  const preferredMimeType = options.preferredMimeType ?? "image/webp";

  const image = await loadHtmlImage(file);
  const target = computeTargetDimensions(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height,
    maxDimension
  );

  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context tidak tersedia di browser.");
  }

  ctx.drawImage(image, 0, 0, target.width, target.height);

  let blob = await canvasToBlob(canvas, preferredMimeType, quality);
  let outputMime: string = preferredMimeType;

  if (!blob) {
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
    outputMime = "image/jpeg";
  }

  if (!blob) {
    throw new Error("Gagal mengompresi gambar di browser.");
  }

  const extension = outputMime === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "gallery-photo";
  const compressedFile = new File([blob], `${baseName}.${extension}`, {
    type: outputMime,
  });

  return {
    file: compressedFile,
    width: target.width,
    height: target.height,
    mimeType: outputMime,
  };
}
