import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "outline"
  | "ghost"
  | "sage"
  | "destructive";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#C81E56] text-white border border-[#AD1648]/30 shadow-[0_10px_24px_-10px_rgba(200,30,86,0.55)] hover:bg-[#AD1648] hover:scale-[1.03] active:scale-[0.98]",
  outline:
    "bg-white text-[#133A27] border border-[rgba(19,58,39,0.22)] hover:border-[#133A27] hover:bg-[#EFF6F1] hover:scale-[1.02] active:scale-[0.99]",
  ghost:
    "bg-transparent text-[#101C15] border border-transparent hover:bg-[#E6EFE9]",
  sage:
    "bg-[#133A27] text-white border border-[#133A27] shadow-[0_10px_24px_-12px_rgba(19,58,39,0.45)] hover:bg-[#1B4D35] hover:scale-[1.03] active:scale-[0.98]",
  destructive:
    "bg-[#B91C1C] text-white border border-transparent hover:bg-[#991B1B]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-sm",
  icon: "h-9 w-9 p-0",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string
): string {
  return cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold tracking-tight transition-[transform,background-color,border-color,box-shadow] duration-200 whitespace-nowrap [&_svg]:shrink-0 motion-reduce:hover:scale-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}
