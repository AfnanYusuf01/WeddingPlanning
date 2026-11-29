import type { ReactNode } from "react";

export interface EyebrowBadgeProps {
  icon: ReactNode;
  children: ReactNode;
}

/**
 * Renders the editorial rose-blush pill kicker shared across landing sections.
 */
export function EyebrowBadge({ icon, children }: EyebrowBadgeProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FBCFE8] bg-[#FDF2F6] px-3 py-1 text-[11px] font-bold tracking-[0.08em] text-[#BE185D] uppercase">
      {icon}
      <span>{children}</span>
    </span>
  );
}

export interface SectionHeaderProps {
  eyebrow: string;
  icon: ReactNode;
  title: string;
  subtitle?: string;
}

/**
 * Renders the consistent editorial eyebrow, serif title, and subtitle block.
 */
export function SectionHeader({
  eyebrow,
  icon,
  title,
  subtitle,
}: SectionHeaderProps) {
  return (
    <div className="max-w-[640px]">
      <EyebrowBadge icon={icon}>{eyebrow}</EyebrowBadge>
      <h2 className="mt-2.5 font-serif text-[28px] font-bold leading-[1.12] tracking-[-0.02em] text-[#1C1917] sm:text-[40px]">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#57534E]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
