"use client";

import {
  CURATED_MUSIC_TRACKS,
  type InvitationData,
  type InvitationGiftAccount,
} from "@adans/shared";
import { CheckCircle2, Music2, Plus, Trash2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FieldGroup } from "./field-group";

interface GiftsMusicTabProps {
  data: InvitationData;
  onChange: (next: InvitationData) => void;
}

export function GiftsMusicTab({ data, onChange }: GiftsMusicTabProps) {
  function updateGift(index: number, patch: Partial<InvitationGiftAccount>) {
    const nextGifts = data.gifts.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...data, gifts: nextGifts });
  }

  function addGift() {
    onChange({
      ...data,
      gifts: [
        ...data.gifts,
        {
          bankName: "",
          accountNumber: "",
          accountHolder: "",
        },
      ],
    });
  }

  function removeGift(index: number) {
    onChange({
      ...data,
      gifts: data.gifts.filter((_, idx) => idx !== index),
    });
  }

  const currentMusicUrl = data.musicUrl?.trim() || null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-xl">Rekening Amplop Digital</CardTitle>
            <CardDescription>
              Tamu dapat menyalin nomor rekening atau dompet digital dengan
              satu klik.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addGift}>
            <Plus className="h-4 w-4 text-[#163300]" aria-hidden="true" />
            <span>Tambah Rekening</span>
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {data.gifts.length === 0 ? (
            <p className="py-4 text-center text-sm text-[#5D6658]">
              Belum ada rekening amplop digital. Klik Tambah Rekening atau
              matikan section Amplop Digital.
            </p>
          ) : (
            data.gifts.map((gift, index) => (
              <div
                key={`gift-${index}`}
                className="space-y-3 rounded-2xl border border-[#D8DFD4] bg-[#F2F5F0] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#3B4238]">
                    Rekening #{index + 1}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Hapus rekening ${index + 1}`}
                    onClick={() => removeGift(index)}
                  >
                    <Trash2
                      className="h-3.5 w-3.5 text-[#B91C1C]"
                      aria-hidden="true"
                    />
                    <span>Hapus</span>
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <FieldGroup
                    htmlFor={`gift-bank-${index}`}
                    label="Nama Bank / E-Wallet"
                  >
                    <Input
                      id={`gift-bank-${index}`}
                      required
                      value={gift.bankName}
                      onChange={(e) =>
                        updateGift(index, { bankName: e.target.value })
                      }
                      placeholder="BCA / Mandiri / GoPay"
                    />
                  </FieldGroup>

                  <FieldGroup
                    htmlFor={`gift-number-${index}`}
                    label="Nomor Rekening"
                  >
                    <Input
                      id={`gift-number-${index}`}
                      required
                      value={gift.accountNumber}
                      onChange={(e) =>
                        updateGift(index, { accountNumber: e.target.value })
                      }
                      placeholder="5420819273"
                    />
                  </FieldGroup>

                  <FieldGroup
                    htmlFor={`gift-holder-${index}`}
                    label="Atas Nama"
                  >
                    <Input
                      id={`gift-holder-${index}`}
                      required
                      value={gift.accountHolder}
                      onChange={(e) =>
                        updateGift(index, { accountHolder: e.target.value })
                      }
                      placeholder="Nama pemilik rekening"
                    />
                  </FieldGroup>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Musik Latar Terkurasi</CardTitle>
          <CardDescription>
            Pilih musik latar bawaan platform yang ringan diputar atau pilih
            Tanpa Musik Latar.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-3 sm:grid-cols-2">
          {CURATED_MUSIC_TRACKS.map((track) => {
            const isSelected = currentMusicUrl === track.url;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onChange({
                    ...data,
                    musicUrl: track.url ?? undefined,
                  })
                }
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#163300] focus-visible:ring-offset-2 ${
                  isSelected
                    ? "border-[#163300] bg-[#EDFCE4]"
                    : "border-[#D8DFD4] bg-white hover:border-[#163300]/50 hover:bg-[#F2F5F0]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                      isSelected
                        ? "bg-[#163300] text-[#9FE870]"
                        : "bg-[#E8EBE6] text-[#3B4238]"
                    }`}
                  >
                    {track.url === null ? (
                      <VolumeX className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Music2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0E0F0C]">
                      {track.title}
                    </p>
                    <p className="text-xs text-[#3B4238]">
                      {track.artist} &middot; {track.mood}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#5D6658] tabular-nums">
                    {track.durationLabel}
                  </span>
                  {isSelected ? (
                    <CheckCircle2
                      className="h-4 w-4 text-[#163300]"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
