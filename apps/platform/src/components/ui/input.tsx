import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-xl border border-[#D6CBBF] bg-white px-3.5 py-2 text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors disabled:cursor-not-allowed disabled:bg-[#F4EDE4] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2 aria-[invalid=true]:border-[#B91C1C]",
        className
      )}
      {...props}
    />
  );
}
