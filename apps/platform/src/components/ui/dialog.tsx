"use client";

import { X } from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  subtitle,
  className,
  children,
}: DialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E7DFD5] bg-[#FCF9F5] shadow-2xl",
          className
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E7DFD5] bg-white px-6 py-4">
          <div>
            {subtitle ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                {subtitle}
              </p>
            ) : null}
            <h2
              id={titleId}
              className="font-serif text-xl font-semibold text-[#1C1917]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D6CBBF] bg-white text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#FAF6F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">{children}</div>
      </div>
    </div>
  );
}
