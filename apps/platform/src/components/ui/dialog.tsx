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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101C15]/70 p-4 backdrop-blur-xs"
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
          "relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[rgba(19,58,39,0.16)] bg-[#EFF6F1] shadow-2xl",
          className
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[rgba(19,58,39,0.12)] bg-white px-6 py-4">
          <div>
            {subtitle ? (
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C81E56]">
                {subtitle}
              </p>
            ) : null}
            <h2
              id={titleId}
              className="font-display text-xl font-extrabold text-[#101C15]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Tutup dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[rgba(19,58,39,0.2)] bg-white text-[#101C15] transition-all hover:scale-105 hover:border-[#C81E56] hover:bg-[#FCE7F0] hover:text-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">{children}</div>
      </div>
    </div>
  );
}
