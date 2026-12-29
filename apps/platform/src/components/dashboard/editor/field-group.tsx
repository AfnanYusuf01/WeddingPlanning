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
        className="block text-xs font-bold text-[#101C15]"
      >
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] text-[#54685D]">{hint}</p> : null}
    </div>
  );
}

export const TEXTAREA_CLASSES =
  "flex min-h-[96px] w-full rounded-xl border border-[#C8DDD0] bg-white px-3.5 py-2.5 text-sm text-[#101C15] placeholder:text-[#54685D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#133A27] focus-visible:ring-offset-2";
