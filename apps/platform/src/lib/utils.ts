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

export function resolveRootDomain(): string {
  const configured = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim();
  if (configured) {
    return configured;
  }
  return resolveInvitationsOrigin().replace(/^https?:\/\//, "");
}

export function buildInvitationPublicUrl(
  subdomain: string,
  rootDomain = resolveRootDomain()
): string {
  const cleanHost = rootDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const isLocal =
    cleanHost.startsWith("localhost") || cleanHost.startsWith("127.0.0.1");
  return `${isLocal ? "http" : "https"}://${subdomain}.${cleanHost}`;
}
