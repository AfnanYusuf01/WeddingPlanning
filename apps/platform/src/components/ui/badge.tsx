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
  default: "bg-[#F4EDE4] text-[#57534E] border-[#E7DFD5]",
  blush: "bg-[#FDF2F6] text-[#BE185D] border-[#FBCFE8]",
  sage: "bg-[#ECF4F0] text-[#2D5A47] border-[#C3DDD0]",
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
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}
