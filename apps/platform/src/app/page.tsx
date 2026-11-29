import { getAdansApp } from "@adans/core";
import { ArrowUpRight, HeartHandshake, LayoutTemplate, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatIdr } from "@/lib/utils";

export const dynamic = "force-dynamic";

function resolveInvitationsOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_INVITATIONS_ORIGIN?.replace(/\/$/, "") ??
    "http://localhost:3001"
  );
}

export default async function PlatformHomePage() {
  const templates = await getAdansApp().catalog.listPublicTemplates();
  const invitationsOrigin = resolveInvitationsOrigin();

  return (
    <div className="min-h-dvh bg-[#FCF9F5] text-[#1C1917]">
      <header className="sticky top-0 z-20 border-b border-[#E7DFD5] bg-[#FCF9F5]/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#BE185D] text-white">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight">
              Adans Organizer
            </span>
          </div>
          <Badge variant="sage">Walking Skeleton Ready</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <section className="max-w-2xl">
          <Badge variant="blush">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Draft-First Invitation &amp; Add-on Ecosystem</span>
          </Badge>
          <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-[#1C1917] sm:text-5xl">
            Undangan pernikahan digital yang{" "}
            <span className="font-script font-normal text-[#BE185D]">
              elegan
            </span>{" "}
            dengan ekosistem Add-on terpadu.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#57534E]">
            Susun draft Invitation gratis, pilih Template mobile-first 9:16,
            distribusikan tautan Guest personal via WhatsApp, dan kelola Budget
            Item dalam satu platform terintegrasi.
          </p>
        </section>

        <section aria-labelledby="catalog-heading" className="mt-12">
          <div className="flex items-center justify-between gap-4 border-b border-[#E7DFD5] pb-4">
            <div className="flex items-center gap-2">
              <LayoutTemplate
                className="h-5 w-5 text-[#BE185D]"
                aria-hidden="true"
              />
              <h2
                id="catalog-heading"
                className="font-serif text-2xl font-semibold text-[#1C1917]"
              >
                Katalog Template Aktif
              </h2>
            </div>
            <span className="text-xs font-medium text-[#78716C] tabular-nums">
              {templates.length} Template tersedia
            </span>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => {
              const previewHref = `${invitationsOrigin}/preview/${template.slug}`;
              const tagline =
                typeof template.metadata.tagline === "string"
                  ? template.metadata.tagline
                  : "Template";

              return (
                <Card key={template.id} className="flex flex-col overflow-hidden">
                  {template.thumbnailUrl ? (
                    <div className="border-b border-[#E7DFD5] bg-[#F4EDE4] p-4">
                      <img
                        src={template.thumbnailUrl}
                        alt={`Thumbnail ${template.name}`}
                        className="mx-auto aspect-[3/4] max-h-64 rounded-xl border border-[#E7DFD5] bg-white object-cover"
                      />
                    </div>
                  ) : null}

                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{tagline}</Badge>
                      <span className="font-serif text-xl font-bold text-[#1C1917] tabular-nums">
                        {formatIdr(template.price)}
                      </span>
                    </div>
                    <CardTitle className="mt-3">{template.name}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1" />

                  <CardFooter className="border-t border-[#E7DFD5] pt-4">
                    <a
                      href={previewHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonClasses("primary", "md", "w-full")}
                    >
                      <span>Buka Live Preview</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
