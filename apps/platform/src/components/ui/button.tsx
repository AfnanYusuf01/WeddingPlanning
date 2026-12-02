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
    "bg-[#9FE870] text-[#163300] border border-[#163300]/15 shadow-[0_8px_20px_-8px_rgba(159,232,112,0.7)] hover:bg-[#8ADD5C] hover:scale-[1.03] active:scale-[0.98]",
  outline:
    "bg-white text-[#0E0F0C] border border-[rgba(14,15,12,0.2)] hover:border-[#163300] hover:bg-[#F2F5F0] hover:scale-[1.02] active:scale-[0.99]",
  ghost:
    "bg-transparent text-[#0E0F0C] border border-transparent hover:bg-[#E8EBE6]",
  sage:
    "bg-[#163300] text-[#9FE870] border border-[#163300] hover:bg-[#1F4700] hover:scale-[1.03] active:scale-[0.98]",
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
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-bold tracking-tight transition-[transform,background-color,border-color,box-shadow] duration-200 whitespace-nowrap [&_svg]:shrink-0 motion-reduce:hover:scale-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2",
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
