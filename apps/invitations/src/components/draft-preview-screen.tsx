import { Lock, ShieldAlert } from "lucide-react";
import { InvitationPreviewRenderer } from "@/components/invitation-preview-renderer";
import type { DraftPreviewResolution } from "@/lib/preview-resolver";

interface DraftPreviewScreenProps {
  resolution: DraftPreviewResolution;
  platformOrigin?: string;
}

export function DraftPreviewScreen({
  resolution,
  platformOrigin = "http://localhost:3000",
}: DraftPreviewScreenProps) {
  if (!resolution.ok) {
    const loginHref = `${platformOrigin.replace(/\/$/, "")}/login`;
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#FCF9F5] px-6 py-12 text-[#1C1917]">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-[#E7DFD5] bg-white p-8 text-center shadow-sm"
        >
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#FDF2F6] text-[#BE185D]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#78716C] tabular-nums">
            HTTP {resolution.status} &middot; Akses Preview Privat
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
            Preview Draft Tidak Dapat Dibuka
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            {resolution.message}
          </p>
          <a
            href={loginHref}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#BE185D] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9D174D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BE185D] focus-visible:ring-offset-2"
          >
            Kembali ke Core Platform
          </a>
        </div>
      </main>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-center gap-2 border-b border-zinc-200 bg-zinc-900 px-4 py-2 text-center text-[11px] font-medium tracking-wide text-zinc-100">
        <Lock className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
        <span>Preview Draft Privat</span>
        <span aria-hidden="true">&middot;</span>
        <span>
          Template: <strong className="font-semibold">{resolution.templateName}</strong>
        </span>
        <span aria-hidden="true">&middot;</span>
        <span className="text-zinc-300">Belum Dipublikasikan</span>
      </div>
      <InvitationPreviewRenderer
        slug={resolution.slug}
        templateProps={resolution.props}
      />
    </div>
  );
}
