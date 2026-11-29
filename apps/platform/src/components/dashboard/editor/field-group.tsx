import type { ReactNode } from "react";

interface FieldGroupProps {
  htmlFor: string;
  label: string;
  hint?: string;
  children: ReactNode;
}

export function FieldGroup({
  htmlFor,
  label,
  hint,
  children,
}: FieldGroupProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-[#1C1917]"
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] text-[#78716C]">{hint}</p> : null}
    </div>
  );
}

export const TEXTAREA_CLASSES =
  "flex min-h-[96px] w-full rounded-xl border border-[#D6CBBF] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2";
