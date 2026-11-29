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

function normalizeDomainHost(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .toLowerCase();
}

export function resolveInvitationsRootDomain(): string {
  const explicit =
    process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN?.trim() ||
    process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim();
  if (explicit) {
    const cleaned = normalizeDomainHost(explicit);
    if (cleaned) {
      return cleaned;
    }
  }
  const origin = resolveInvitationsOrigin();
  try {
    return new URL(origin).host.toLowerCase();
  } catch {
    return normalizeDomainHost(origin) || "adansorganizer.id";
  }
}

export function resolveRootDomain(): string {
  return resolveInvitationsRootDomain();
}

export function buildInvitationPublicUrl(
  subdomain: string,
  rootDomain = resolveRootDomain()
): string {
  const cleanSubdomain = subdomain.trim().toLowerCase();
  const cleanHost = normalizeDomainHost(rootDomain);
  const isLocal =
    cleanHost.startsWith("localhost") ||
    cleanHost.startsWith("lvh.me") ||
    cleanHost.startsWith("127.0.0.1");
  return `${isLocal ? "http" : "https"}://${cleanSubdomain}.${cleanHost}`;
}
