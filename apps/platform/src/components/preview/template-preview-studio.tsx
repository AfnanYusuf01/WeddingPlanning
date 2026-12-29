"use client";

import type { Product } from "@adans/shared";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  HeartHandshake,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { formatIdr } from "@/lib/utils";
import {
  DeviceViewportControls,
  ResizableIframeCanvas,
  useResponsiveViewport,
} from "./responsive-preview-stage";

export interface TemplatePreviewStudioProps {
  template: Product;
  allTemplates: Product[];
  invitationsOrigin: string;
  initialGuestName?: string;
}

export function TemplatePreviewStudio({
  template,
  allTemplates,
  invitationsOrigin,
  initialGuestName = "",
}: TemplatePreviewStudioProps) {
  const router = useRouter();
  const templateSelectId = useId();
  const guestInputId = useId();
  const viewportController = useResponsiveViewport();

  const [guestName, setGuestName] = useState(initialGuestName);
  const [copied, setCopied] = useState(false);

  const normalizedOrigin = invitationsOrigin.replace(/\/$/, "");
  const trimmedGuest = guestName.trim();
  const queryString = trimmedGuest
    ? `?to=${encodeURIComponent(trimmedGuest)}`
    : "";
  const rawPreviewUrl = `${normalizedOrigin}/preview/${encodeURIComponent(template.slug)}${queryString}`;
  const dashboardHref = `/dashboard?template=${encodeURIComponent(template.slug)}`;

  async function handleCopyShareLink() {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/preview/${encodeURIComponent(template.slug)}${queryString}`
        : `/preview/${encodeURIComponent(template.slug)}${queryString}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored silently if clipboard permission is unavailable
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#133A27] text-[#101C15]">
      {/* Unified Single Sticky Preview Navbar */}
      <header className="sticky top-0 z-30 border-b border-[rgba(19,58,39,0.14)] bg-white/95 px-3 py-2 shadow-xs backdrop-blur-md sm:px-4">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 xl:flex-nowrap">
          {/* Left: Back & Template Selector */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/#katalog"
              aria-label="Kembali ke Katalog"
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(19,58,39,0.16)] bg-[#EFF6F1] px-2.5 py-1 text-xs font-bold text-[#133A27] transition-colors hover:border-[#133A27] hover:bg-[#D9F5E3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Kembali</span>
            </Link>

            <Link
              href="/"
              aria-label="Beranda Adans Organizer"
              className="hidden items-center rounded-full text-sm font-extrabold text-[#133A27] lg:inline-flex"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#133A27] to-[#1B4D35] text-[#FBCFE8]">
                <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {allTemplates.length > 0 ? (
              <div className="inline-flex items-center rounded-full border border-[rgba(19,58,39,0.16)] bg-white px-2.5 py-1">
                <label htmlFor={templateSelectId} className="sr-only">
                  Pilih Template preview
                </label>
                <select
                  id={templateSelectId}
                  aria-label="Pilih Template preview"
                  value={template.slug}
                  onChange={(event) => {
                    router.push(
                      `/preview/${encodeURIComponent(event.target.value)}${queryString}`
                    );
                  }}
                  className="max-w-[175px] cursor-pointer truncate bg-transparent text-xs font-extrabold text-[#101C15] focus-visible:outline-none"
                >
                  {allTemplates.map((item) => (
                    <option key={item.id} value={item.slug}>
                      {item.name} ({formatIdr(item.price)})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="rounded-full bg-[#FCE7F0] px-2.5 py-1 text-xs font-extrabold text-[#9D174D]">
                {template.name}
              </span>
            )}
          </div>

          {/* Center: Inline Navbar Device Choose & Resize Controls */}
          <DeviceViewportControls controller={viewportController} />

          {/* Right: Guest Sim, Copy, Raw Fullscreen, & CTA */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center gap-1 rounded-full border border-[rgba(19,58,39,0.14)] bg-[#EFF6F1] px-2.5 py-1 2xl:inline-flex">
              <UserRound
                className="h-3.5 w-3.5 text-[#133A27]"
                aria-hidden="true"
              />
              <label htmlFor={guestInputId} className="sr-only">
                Simulasi nama tamu (?to=)
              </label>
              <input
                id={guestInputId}
                type="text"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                placeholder="Tamu (?to=)"
                className="w-24 bg-transparent text-xs font-semibold text-[#101C15] placeholder:text-[#54685D] focus-visible:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label="Salin link preview"
              title="Salin link preview"
              className={buttonClasses("outline", "sm", "h-8 px-2.5")}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#133A27]" aria-hidden="true" />
                  <span className="hidden md:inline">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Salin</span>
                </>
              )}
            </button>

            <a
              href={rawPreviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Layar Penuh"
              title="Buka preview penuh tanpa toolbar"
              className={buttonClasses("outline", "sm", "h-8 w-8 px-0")}
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <Link
              href={dashboardHref}
              className={buttonClasses("primary", "sm", "h-8 px-3")}
            >
              <span>Gunakan Template</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Direct Preview Canvas */}
      <main className="flex flex-1 flex-col">
        <ResizableIframeCanvas
          src={rawPreviewUrl}
          title={`Live Preview ${template.name}`}
          controller={viewportController}
          variant="studio"
        />
      </main>
    </div>
  );
}
