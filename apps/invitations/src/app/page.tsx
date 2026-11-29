import Link from "next/link";

export default function InvitationsHomePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-zinc-50 px-6 py-12">
      <div className="w-full max-w-md border border-zinc-200 bg-white p-8 text-center shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
          Adans Organizer
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Invitation Engine
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600">
          Layanan rendering undangan digital mobile-first 9:16 untuk wildcard
          Subdomain dan live preview katalog.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/preview/modern-minimal?to=Keluarga%20Bpk.%20Hendra"
            className="border border-zinc-900 bg-zinc-900 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-zinc-800"
          >
            Preview Modern Minimal
          </Link>
          <Link
            href="/dev/preview/modern-minimal"
            className="border border-zinc-300 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-zinc-900"
          >
            Developer Dummy Preview
          </Link>
        </div>
      </div>
    </main>
  );
}
