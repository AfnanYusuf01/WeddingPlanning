import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Pinyon_Script,
  Plus_Jakarta_Sans,
  Syne,
} from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Adans Organizer — Undangan Pernikahan Digital & Wedding Planner",
  description:
    "Platform undangan pernikahan digital draft-first, wildcard Subdomain, RSVP tamu, dan Wedding Budget Planner.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${syne.variable} ${cormorant.variable} ${pinyonScript.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-dvh bg-white text-[#0E0F0C]">{children}</body>
    </html>
  );
}
