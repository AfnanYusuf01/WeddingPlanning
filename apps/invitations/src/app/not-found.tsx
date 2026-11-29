import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-zinc-50 px-6 py-12">
      <div className="w-full max-w-md border border-zinc-200 bg-white p-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
          404
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-zinc-900">
          Undangan Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600">
          Tautan undangan atau preview Template yang Anda buka tidak tersedia
          atau belum dipublikasikan.
        </p>
        <Link
          href="/preview/modern-minimal"
          className="mt-6 inline-block border border-zinc-900 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:bg-zinc-900 hover:text-white"
        >
          Lihat Contoh Undangan
        </Link>
      </div>
    </main>
  );
}
