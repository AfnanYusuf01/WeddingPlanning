import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatIdr(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export function resolveInvitationsOrigin(): string {
  const configured =
    process.env.NEXT_PUBLIC_INVITATIONS_ORIGIN?.trim() ||
    process.env.NEXT_PUBLIC_INVITATIONS_URL?.trim() ||
    "http://localhost:3001";
  return configured.replace(/\/$/, "");
}

export function resolveInvitationsRootDomain(): string {
  const explicit = process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN?.trim();
  if (explicit) {
    return explicit
      .replace(/^https?:\/\//i, "")
      .replace(/\/.*$/, "")
      .toLowerCase();
  }
  const origin = resolveInvitationsOrigin();
  try {
    return new URL(origin).host;
  } catch {
    return "adansorganizer.id";
  }
}
