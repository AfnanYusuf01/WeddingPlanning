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
        className="block text-xs font-bold text-[#0E0F0C]"
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] text-[#5D6658]">{hint}</p> : null}
    </div>
  );
}

export const TEXTAREA_CLASSES =
  "flex min-h-[96px] w-full rounded-xl border border-[#D8DFD4] bg-white px-3.5 py-2.5 text-sm text-[#0E0F0C] placeholder:text-[#5D6658] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2";
