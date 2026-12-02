import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "blush"
  | "sage"
  | "gold"
  | "destructive";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-[#E8EBE6] text-[#0E0F0C] border-[rgba(14,15,12,0.12)]",
  blush: "bg-[#EDFCE4] text-[#163300] border-[#9FE870]",
  sage: "bg-[#163300] text-[#9FE870] border-[#163300]",
  gold: "bg-[#FEF6E6] text-[#9A5B13] border-[#F6DFB0]",
  destructive: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};

export function Badge({
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
