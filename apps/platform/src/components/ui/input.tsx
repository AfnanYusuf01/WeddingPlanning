import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[rgba(14,15,12,0.2)] bg-white px-3.5 py-2 text-sm text-[#0E0F0C] placeholder:text-[#5D6658] transition-colors disabled:cursor-not-allowed disabled:bg-[#E8EBE6] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2 aria-[invalid=true]:border-[#B91C1C]",
        className
      )}
      {...props}
    />
  );
}
