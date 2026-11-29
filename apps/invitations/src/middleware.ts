import { RESERVED_SUBDOMAINS } from "@adans/shared";
import { NextResponse, type NextRequest } from "next/server";

const RESERVED_SET = new Set<string>(RESERVED_SUBDOMAINS);
const SUBDOMAIN_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const IPV4_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/;

const BYPASS_PREFIXES = [
  "/preview",
  "/dev",
  "/api",
  "/_next",
  "/images",
  "/audio",
] as const;

const BYPASS_EXACT_PATHS = new Set<string>([
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
]);

function normalizeHostname(raw: string): string {
  const first = raw.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) return "";
  if (first.startsWith("[")) {
    return first.replace(/:\d+$/, "");
  }
  return first.replace(/:\d+$/, "");
}

function normalizeRootDomain(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .replace(/^\.+/, "")
    .toLowerCase();
  return cleaned || null;
}

function resolvePlatformHostname(): string | null {
  const raw =
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN ?? process.env.CORE_PLATFORM_URL;
  return normalizeRootDomain(raw);
}

/**
 * Extracts a single-level wedding Subdomain from a Host header against the configured root domain
 * (plus local development hosts `.localhost` and `.lvh.me`), ignoring bare/reserved/platform hosts.
 */
export function extractSubdomainFromHost(
  hostHeader: string | null | undefined,
  rootDomain?: string | null
): string | null {
  if (!hostHeader) return null;
  const hostname = normalizeHostname(hostHeader);
  if (
    !hostname ||
    hostname.startsWith("[") ||
    hostname.includes(":") ||
    IPV4_PATTERN.test(hostname)
  ) {
    return null;
  }

  const platformHost = resolvePlatformHostname();
  if (platformHost && hostname === platformHost) {
    return null;
  }

  const configuredRoot = normalizeRootDomain(
    rootDomain !== undefined
      ? rootDomain
      : (process.env.NEXT_PUBLIC_INVITATIONS_ROOT_DOMAIN?.trim() ||
          process.env.INVITATIONS_ROOT_DOMAIN?.trim() ||
          process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim() ||
          process.env.ROOT_DOMAIN?.trim() ||
          "adansorganizer.id")
  );

  if (
    hostname.endsWith(".vercel.app") &&
    (!configuredRoot || !configuredRoot.endsWith(".vercel.app"))
  ) {
    return null;
  }

  const candidateRoots = new Set<string>(["localhost", "lvh.me"]);
  if (configuredRoot) {
    candidateRoots.add(configuredRoot);
  }

  for (const root of candidateRoots) {
    if (hostname === root) {
      return null;
    }
    const suffix = `.${root}`;
    if (hostname.endsWith(suffix)) {
      const prefix = hostname.slice(0, -suffix.length);
      if (!prefix || prefix.includes(".")) {
        return null;
      }
      if (RESERVED_SET.has(prefix)) {
        return null;
      }
      if (!SUBDOMAIN_LABEL_PATTERN.test(prefix)) {
        return null;
      }
      return prefix;
    }
  }

  return null;
}

export function shouldBypassSubdomainRewrite(pathname: string): boolean {
  if (BYPASS_EXACT_PATHS.has(pathname)) {
    return true;
  }
  return BYPASS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (shouldBypassSubdomainRewrite(pathname)) {
    return NextResponse.next();
  }

  const hostHeader =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const subdomain = extractSubdomainFromHost(hostHeader);
  if (!subdomain) {
    return NextResponse.next();
  }

  if (pathname === `/${subdomain}` || pathname.startsWith(`/${subdomain}/`)) {
    return NextResponse.next();
  }

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname =
    pathname === "/" ? `/${subdomain}` : `/${subdomain}${pathname}`;

  return NextResponse.rewrite(rewriteUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|audio/).*)",
  ],
};
