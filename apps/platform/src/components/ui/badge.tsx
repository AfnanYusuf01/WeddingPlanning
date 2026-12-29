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
  default: "bg-[#E6EFE9] text-[#101C15] border-[rgba(19,58,39,0.14)]",
  blush: "bg-[#FCE7F0] text-[#9D174D] border-[#F9A8D4]",
  sage: "bg-[#133A27] text-[#8EE8B6] border-[#133A27]",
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
