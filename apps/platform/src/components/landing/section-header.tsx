import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EyebrowBadgeProps {
  icon: ReactNode;
  children: ReactNode;
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Renders the Wise-styled pill kicker badge across landing sections.
 */
export function EyebrowBadge({
  icon,
  children,
  variant = "light",
  className,
}: EyebrowBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-extrabold tracking-[0.09em] uppercase",
        variant === "dark"
          ? "border-[#9FE870]/40 bg-[#9FE870]/15 text-[#9FE870]"
          : "border-[#163300]/15 bg-[#9FE870] text-[#163300]",
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

export interface SectionHeaderProps {
  eyebrow: string;
  icon: ReactNode;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Renders bold Wise-inspired display headlines paired with crisp subtitles.
 */
export function SectionHeader({
  eyebrow,
  icon,
  title,
  subtitle,
  align = "left",
  variant = "light",
  className,
}: SectionHeaderProps) {
  const isCentered = align === "center";
  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        isCentered ? "mx-auto max-w-[700px] text-center" : "max-w-[660px]",
        className
      )}
    >
      <EyebrowBadge icon={icon} variant={variant}>
        {eyebrow}
      </EyebrowBadge>
      <h2
        className={cn(
          "mt-3.5 font-display text-[32px] font-extrabold leading-[0.94] tracking-[-0.04em] sm:text-[46px]",
          isDark ? "text-white" : "text-[#0E0F0C]"
        )}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={cn(
            "mt-3 text-[15px] leading-relaxed",
            isDark ? "text-[#E8EBE6]/90" : "text-[#3B4238]",
            isCentered ? "mx-auto max-w-[580px]" : ""
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
