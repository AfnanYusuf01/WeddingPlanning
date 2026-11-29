export interface SecurityHeader {
  key: string;
  value: string;
}

export function getPreviewSecurityHeaders(): SecurityHeader[] {
  const configuredPlatformOrigin = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN?.trim();
  const ancestors = new Set<string>([
    "'self'",
    "http://localhost:3000",
    "https://*.vercel.app",
  ]);

  if (configuredPlatformOrigin) {
    ancestors.add(configuredPlatformOrigin);
  }

  return [
    {
      key: "Content-Security-Policy",
      value: `frame-ancestors ${Array.from(ancestors).join(" ")}`,
    },
  ];
}
