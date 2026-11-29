"use client";

import { ArrowRight, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface PreviewModalTemplate {
  slug: string;
  name: string;
}

export interface PreviewModalProps {
  template: PreviewModalTemplate | null;
  invitationsBaseUrl: string;
  onClose: () => void;
}

export function PreviewModal({
  template,
  invitationsBaseUrl,
  onClose,
}: PreviewModalProps) {
  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");

  const slug = template?.slug ?? "";
  const previewSrc = slug ? `${invitationsBaseUrl}/preview/${slug}` : "";
  const dashboardHref = slug ? `/dashboard?template=${slug}` : "/dashboard";
  const loginHref = slug
    ? `/login?next=${encodeURIComponent(dashboardHref)}`
    : "/login";

  return (
    <Dialog
      open={template !== null}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title={template ? `${template.name} (/preview/${template.slug})` : "Live Preview"}
      subtitle="LIVE INTERACTIVE PREVIEW"
      className="max-w-4xl"
    >
      {template ? (
        <div className="flex flex-col gap-4">
          {/* Viewport Switcher & Primary CTA Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Pilih ukuran layar preview"
              className="inline-flex rounded-full border border-[#E7DFD5] bg-[#F4EDE4] p-1"
            >
              <button
                type="button"
                aria-pressed={viewport === "mobile"}
                onClick={() => setViewport("mobile")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2",
                  viewport === "mobile"
                    ? "bg-white text-[#1C1917] shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917]"
                )}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mobile (390px)</span>
              </button>

              <button
                type="button"
                aria-pressed={viewport === "desktop"}
                onClick={() => setViewport("desktop")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2",
                  viewport === "desktop"
                    ? "bg-white text-[#1C1917] shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917]"
                )}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Desktop</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={loginHref}
                className={buttonClasses("outline", "sm")}
              >
                Masuk &amp; Buat Draft
              </Link>
              <Link
                href={dashboardHref}
                className={buttonClasses("primary", "sm")}
              >
                <span>Gunakan Template Ini</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Embedded Invitation Engine Preview Iframe */}
          <div className="flex justify-center overflow-x-auto rounded-2xl border border-[#E7DFD5] bg-[#EFE9E0] p-3 sm:p-5">
            <div
              data-testid="preview-viewport-frame"
              style={{
                width: viewport === "mobile" ? "390px" : "100%",
              }}
              className="max-w-full transition-[width] duration-200 motion-reduce:transition-none"
            >
              <iframe
                src={previewSrc}
                title={`Live Preview ${template.name}`}
                className="h-[500px] w-full rounded-2xl border border-[#D6CBBF] bg-white shadow-[0_10px_30px_rgba(28,25,23,0.12)] sm:h-[560px]"
              />
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
