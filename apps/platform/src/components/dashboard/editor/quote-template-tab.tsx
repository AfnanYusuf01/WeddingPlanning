"use client";

import type { InvitationData, InvitationStatus, Product } from "@adans/shared";
import { CheckCircle2, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatIdr } from "@/lib/utils";
import { FieldGroup, TEXTAREA_CLASSES } from "./field-group";

interface QuoteTemplateTabProps {
  data: InvitationData;
  currentTemplateSlug: string;
  status: InvitationStatus;
  availableTemplates: Product[];
  switchingTemplate: boolean;
  onDataChange: (next: InvitationData) => void;
  onSwitchTemplate: (slug: string) => Promise<void>;
}

export function QuoteTemplateTab({
  data,
  currentTemplateSlug,
  status,
  availableTemplates,
  switchingTemplate,
  onDataChange,
  onSwitchTemplate,
}: QuoteTemplateTabProps) {
  const isLocked = status !== "draft";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Kutipan &amp; Ayat Pembuka</CardTitle>
          <CardDescription>
            Teks kutipan tampil pada section Kutipan sesuai desain Template
            pilihan Anda.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FieldGroup htmlFor="quote-text" label="Teks Kutipan">
            <textarea
              id="quote-text"
              className={TEXTAREA_CLASSES}
              value={data.quote?.text ?? ""}
              onChange={(e) =>
                onDataChange({
                  ...data,
                  quote: {
                    text: e.target.value,
                    source: data.quote?.source,
                  },
                })
              }
              placeholder="Tuliskan doa, ayat, atau kutipan pernikahan..."
            />
          </FieldGroup>

          <FieldGroup htmlFor="quote-source" label="Sumber Kutipan (Opsional)">
            <Input
              id="quote-source"
              value={data.quote?.source ?? ""}
              onChange={(e) =>
                onDataChange({
                  ...data,
                  quote: {
                    text: data.quote?.text ?? "",
                    source: e.target.value,
                  },
                })
              }
              placeholder="Contoh: QS. Ar-Rum: 21"
            />
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl">Pilih Template Undangan</CardTitle>
              <CardDescription>
                Tipografi dan tata letak tiap Template terkunci agar selalu
                rapi di layar ponsel tamu.
              </CardDescription>
            </div>
            {isLocked ? (
              <Badge variant="gold">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Template Terkunci</span>
              </Badge>
            ) : (
              <Badge variant="sage">Bebas Ganti Saat Draft</Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLocked ? (
            <div className="rounded-xl border border-[#F6DFB0] bg-[#FEF6E6] px-4 py-3 text-xs text-[#9A5B13]">
              Template Terkunci karena status undangan sudah{" "}
              <strong className="font-semibold">{status}</strong>. Template hanya
              dapat diganti saat undangan berstatus draft.
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableTemplates.map((template) => {
              const isCurrent = template.slug === currentTemplateSlug;
              const tagline =
                typeof template.metadata.tagline === "string"
                  ? template.metadata.tagline
                  : "Template";

              return (
                <div
                  key={template.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? "border-[#163300] bg-[#EDFCE4]"
                      : "border-[#D8DFD4] bg-white"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-lg font-extrabold tracking-tight text-[#0E0F0C]">
                          {template.name}
                        </p>
                        <p className="text-xs text-[#3B4238]">{tagline}</p>
                      </div>
                      {!template.isPublic ? (
                        <Badge variant="gold">Privat</Badge>
                      ) : null}
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#3B4238]">
                      {template.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#D8DFD4] pt-3">
                    <span className="font-display text-base font-extrabold text-[#163300] tabular-nums">
                      {formatIdr(template.price)}
                    </span>

                    <Button
                      type="button"
                      size="sm"
                      variant={isCurrent ? "sage" : "outline"}
                      disabled={isLocked || isCurrent || switchingTemplate}
                      aria-label={`Pilih ${template.name}`}
                      onClick={() => onSwitchTemplate(template.slug)}
                    >
                      {isCurrent ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Aktif</span>
                        </>
                      ) : (
                        <span>Pilih {template.name}</span>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
