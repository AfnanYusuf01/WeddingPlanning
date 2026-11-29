"use client";

import type { SectionConfig } from "@adans/shared";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

interface SectionsTabProps {
  activeSections: SectionConfig;
  onChange: (next: SectionConfig) => void;
}

const SECTION_ITEMS: Array<{
  key: Exclude<keyof SectionConfig, "cover">;
  label: string;
  description: string;
}> = [
  {
    key: "quote",
    label: "Kutipan Pernikahan",
    description: "Menampilkan ayat, doa, atau kutipan pembuka di bawah sampul.",
  },
  {
    key: "couple",
    label: "Profil Mempelai",
    description: "Menampilkan nama lengkap, orang tua, dan Instagram mempelai.",
  },
  {
    key: "events",
    label: "Rangkaian Acara & Hitung Mundur",
    description: "Menampilkan countdown, tanggal, jam, lokasi, dan Google Maps.",
  },
  {
    key: "gallery",
    label: "Galeri Momen",
    description:
      "Menampilkan foto prewedding Anda. Cocok dimatikan untuk konsep tanpa foto.",
  },
  {
    key: "gifts",
    label: "Amplop Digital",
    description: "Menampilkan daftar rekening & tombol salin nomor rekening.",
  },
  {
    key: "rsvp",
    label: "Buku Tamu & RSVP",
    description: "Menampilkan form konfirmasi kehadiran dan ucapan tamu.",
  },
];

export function SectionsTab({ activeSections, onChange }: SectionsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Pengaturan Section Undangan</CardTitle>
        <CardDescription>
          Aktifkan atau sembunyikan bagian undangan secara instan tanpa
          mengubah estetika Template.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E7DFD5] bg-[#F4EDE4]/60 px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-[#1C1917]">
              Sampul Undangan (Cover)
            </p>
            <p className="text-xs text-[#57534E]">
              Halaman pembuka dengan nama mempelai dan sapaan tamu ?to=.
            </p>
          </div>
          <Badge variant="sage">Selalu Aktif</Badge>
        </div>

        {SECTION_ITEMS.map((item) => {
          const isEnabled = activeSections[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#E7DFD5] bg-white px-4 py-3.5"
            >
              <div>
                <p className="text-sm font-semibold text-[#1C1917]">
                  {item.label}
                </p>
                <p className="text-xs text-[#57534E]">{item.description}</p>
              </div>

              <Switch
                checked={isEnabled}
                aria-label={item.label}
                onCheckedChange={(checked) =>
                  onChange({
                    ...activeSections,
                    [item.key]: checked,
                  })
                }
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
