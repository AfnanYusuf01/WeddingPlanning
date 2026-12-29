import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  DM_Sans,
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

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
  title: "Adans Organizer — Studio Undangan Pernikahan Digital",
  description:
    "Undangan pernikahan digital berkarakter editorial yang personal, elegan, dan mudah dibagikan lewat WhatsApp. Coba draft gratis sebelum bayar, lengkap dengan subdomain pribadi, RSVP, galeri foto, amplop digital, dan Wedding Budget Planner.",
  openGraph: {
    title: "Adans Organizer — Studio Undangan Pernikahan Digital",
    description:
      "Koleksi undangan pernikahan digital kurasi dengan live preview, tautan tamu personal, RSVP, dan aktivasi instan via Midtrans.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${syne.variable} ${dmSans.variable} ${cormorant.variable} ${pinyonScript.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-dvh bg-[#F6F1E9] text-[#292421] selection:bg-[#743C49] selection:text-[#F6F1E9]">
        {children}
      </body>
    </html>
  );
}
