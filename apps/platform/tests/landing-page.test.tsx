import { DEFAULT_SECTIONS, type Product } from "@adans/shared";
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PlatformHomePage from "@/app/page";
import { LandingShowcase } from "@/components/landing/landing-showcase";

const THREE_TEMPLATES: Product[] = [
  {
    id: "t-1",
    slug: "modern-minimal",
    type: "template",
    name: "Modern Minimal",
    description: "Latar putih bersih, garis tipis simetris.",
    price: 99000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      category: "minimalist",
      tagline: "Minimalist Editorial",
      default_sections: DEFAULT_SECTIONS,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "t-2",
    slug: "classic-paper",
    type: "template",
    name: "Classic Paper",
    description: "Kertas ivory bertekstur hangat dan segel lilin.",
    price: 129000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      category: "vintage",
      tagline: "Vintage Wax-Seal",
      default_sections: DEFAULT_SECTIONS,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "t-3",
    slug: "floral-garden",
    type: "template",
    name: "Floral Garden",
    description: "Palet sage green dan ornamen dedaunan organik.",
    price: 119000,
    thumbnailUrl: null,
    isPublic: true,
    isActive: true,
    metadata: {
      category: "botanical",
      tagline: "Romantic Botanical",
      default_sections: DEFAULT_SECTIONS,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

describe("Editorial Wedding Invitation Landing Page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders focused marketing navigation, hero CTAs, 7 streamlined sections, and live debounced Subdomain checker", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();
      const parsed = new URL(url, "http://localhost:3000");
      const sub = (parsed.searchParams.get("subdomain") ?? "").trim().toLowerCase();

      if (sub.length < 3) {
        return new Response(
          JSON.stringify({ normalized: sub, available: false, reason: "too_short" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (/[^a-z0-9-]/.test(sub) || sub.startsWith("-") || sub.endsWith("-")) {
        return new Response(
          JSON.stringify({ normalized: sub, available: false, reason: "invalid_format" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (sub === "admin") {
        return new Response(
          JSON.stringify({ normalized: sub, available: false, reason: "reserved" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (sub === "raka-nadia") {
        return new Response(
          JSON.stringify({ normalized: sub, available: false, reason: "taken" }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(
        JSON.stringify({ normalized: sub, available: true, reason: "available" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const pageElement = await PlatformHomePage();
    render(pageElement);

    const nav = screen.getByRole("navigation", { name: /Navigasi utama/i });
    expect(within(nav).getByRole("link", { name: "Demo 3D" })).toHaveAttribute(
      "href",
      "#video-preview"
    );
    expect(within(nav).getByRole("link", { name: "Katalog" })).toHaveAttribute(
      "href",
      "/katalog"
    );
    expect(within(nav).getByRole("link", { name: "Fitur" })).toHaveAttribute(
      "href",
      "#fitur"
    );
    expect(within(nav).getByRole("link", { name: "Cara Kerja" })).toHaveAttribute(
      "href",
      "#cara-kerja"
    );
    expect(within(nav).getByRole("link", { name: "Harga" })).toHaveAttribute(
      "href",
      "#harga"
    );
    expect(within(nav).getByRole("link", { name: "FAQ" })).toHaveAttribute(
      "href",
      "#faq"
    );
    expect(within(nav).getByRole("link", { name: "Masuk" })).toHaveAttribute(
      "href",
      "/login"
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /Beri tamu alasan untuk/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Jelajahi Koleksi Desain/i })
    ).toHaveAttribute("href", "#katalog");

    const waLinks = screen.getAllByRole("link", { name: /Hubungi via WhatsApp/i });
    expect(waLinks.length).toBeGreaterThanOrEqual(2);
    expect(waLinks[0]).toHaveAttribute("href", expect.stringContaining("https://wa.me/"));

    const heroPreviewLink = screen.getByRole("link", {
      name: /Coba Live Preview/i,
    });
    expect(heroPreviewLink).toHaveAttribute("href", "/preview/modern-minimal");
    expect(heroPreviewLink).toHaveAttribute("target", "_blank");

    // Focused core marketing sections present; bloated/off-topic sections removed
    expect(
      screen.getByRole("region", { name: /Pratinjau Scroll Undangan 3D/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Katalog Template Kurasi/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Fitur dan Manfaat Undangan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Cara Kerja Pemesanan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Harga Transparan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Pertanyaan Umum/i })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("region", { name: /Perjalanan Kisah Cinta/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: /Sorotan Template Kurasi/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: /Pengalaman Preview 3D Indonesian Wedding/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: /Galeri Visual Koleksi Undangan/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: /Keunggulan Adans Organizer/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: /Komitmen Kualitas dan Transparansi/i })
    ).not.toBeInTheDocument();

    // Live debounced Subdomain checker queries /api/subdomains/check
    const subInput = screen.getByRole("textbox", {
      name: /Cek ketersediaan subdomain/i,
    });

    fireEvent.change(subInput, { target: { value: "ab" } });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/subdomains/check?subdomain=ab",
      expect.anything()
    );
    expect(screen.getByText(/Min\. 3 karakter/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "admin" } });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByText(/Direservasi/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "raka-nadia" } });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByText(/Sudah dipakai/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "-bad-" } });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByText(/Format tidak valid/i)).toBeInTheDocument();

    fireEvent.change(subInput, { target: { value: "ilham-aulia" } });
    await act(async () => {
      vi.advanceTimersByTime(350);
    });
    expect(screen.getByText("Tersedia")).toBeInTheDocument();
  });

  it("queries active public Templates, filters categories with empty fallback, and links previews to a new tab", async () => {
    const pageElement = await PlatformHomePage();
    const { unmount } = render(pageElement);

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    expect(
      within(catalogRegion).getByRole("button", { name: "Semua (8)" })
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(catalogRegion).getByRole("link", {
        name: /Lihat Semua Katalog \(8\)/i,
      })
    ).toHaveAttribute("href", "/katalog");
    expect(
      within(catalogRegion).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Floral Garden" })
    ).toBeInTheDocument();

    // Elegan Malam filters Romantic Gothic out of Minimalis
    fireEvent.click(
      within(catalogRegion).getByRole("button", { name: "Minimalis" })
    );
    expect(
      within(catalogRegion).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).queryByRole("heading", { name: "Romantic Gothic" })
    ).not.toBeInTheDocument();

    fireEvent.click(
      within(catalogRegion).getByRole("button", { name: "Elegan Malam" })
    );
    expect(
      within(catalogRegion).getByRole("heading", { name: "Romantic Gothic" })
    ).toBeInTheDocument();

    fireEvent.click(
      within(catalogRegion).getByRole("button", { name: "Adat & Klasik" })
    );
    expect(
      within(catalogRegion).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).queryByRole("heading", { name: "Modern Minimal" })
    ).not.toBeInTheDocument();
    unmount();

    const emptyFallback = render(
      <LandingShowcase
        templates={[THREE_TEMPLATES[0]!]}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );
    const singleCatalog = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    fireEvent.click(
      within(singleCatalog).getByRole("button", { name: "Adat & Klasik" })
    );
    expect(
      within(singleCatalog).queryByRole("heading", { name: "Modern Minimal" })
    ).not.toBeInTheDocument();
    fireEvent.click(
      within(singleCatalog).getByRole("button", {
        name: /Tampilkan Semua Template/i,
      })
    );
    expect(
      within(singleCatalog).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    emptyFallback.unmount();

    render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const multiCatalog = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    const classicCard = within(multiCatalog)
      .getByRole("heading", { name: "Classic Paper" })
      .closest("article");
    expect(classicCard).not.toBeNull();
    const previewLink = within(classicCard!).getByRole("link", {
      name: /Live Preview/i,
    });
    expect(previewLink).toHaveAttribute("href", "/preview/classic-paper");
    expect(previewLink).toHaveAttribute("target", "_blank");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("embeds the interactive 3-tab Dashboard & Wedding Budget Planner tour inside Features with working switches and semantic tables", async () => {
    const pageElement = await PlatformHomePage();
    render(pageElement);

    const featuresRegion = screen.getByRole("region", {
      name: /Fitur dan Manfaat Undangan/i,
    });
    const tourRegion = within(featuresRegion).getByRole("region", {
      name: /Tur Dasbor Pengguna/i,
    });

    const digitalGiftSwitch = within(tourRegion).getByRole("switch", {
      name: /Toggle Amplop Digital/i,
    });
    expect(digitalGiftSwitch).toHaveAttribute("aria-checked", "false");
    expect(
      within(tourRegion).getByText(/3 dari 4 section aktif/i)
    ).toBeInTheDocument();

    fireEvent.click(digitalGiftSwitch);
    expect(digitalGiftSwitch).toHaveAttribute("aria-checked", "true");
    expect(
      within(tourRegion).getByText(/4 dari 4 section aktif/i)
    ).toBeInTheDocument();

    fireEvent.click(
      within(tourRegion).getByRole("tab", { name: /Manajemen Tamu & WA/i })
    );
    const guestTable = within(tourRegion).getByRole("table");
    expect(within(guestTable).getByText("Keluarga Bpk. Hendra")).toBeInTheDocument();
    expect(
      within(guestTable).getByText(/budi-ani\.adansorganizer\.id\/\?to=keluarga-bpk-hendra/)
    ).toBeInTheDocument();

    fireEvent.click(
      within(tourRegion).getByRole("tab", { name: /Add-on: Budget Planner/i })
    );
    const budgetTable = within(tourRegion).getByRole("table");
    expect(within(budgetTable).getByText("Venue & Gedung")).toBeInTheDocument();
    expect(within(budgetTable).getByText("Rp25.000.000")).toBeInTheDocument();
    expect(within(budgetTable).getByText("DP 43%")).toBeInTheDocument();
  });

  it("calculates modular Template + Add-on pricing dynamically, displays Midtrans clarity, toggles accessible FAQ items, and renders zero emojis", async () => {
    const { container } = render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="http://localhost:3001"
      />
    );

    const pricingRegion = screen.getByRole("region", {
      name: /Harga Transparan/i,
    });
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp99.000"
    );

    fireEvent.click(
      within(pricingRegion).getByRole("button", { name: /Classic Paper/i })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp129.000"
    );

    fireEvent.click(
      within(pricingRegion).getByRole("checkbox", {
        name: /Wedding Budget Planner/i,
      })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp178.000"
    );

    fireEvent.click(
      within(pricingRegion).getByRole("checkbox", {
        name: /Hapus Watermark/i,
      })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp213.000"
    );

    fireEvent.click(
      within(pricingRegion).getByRole("checkbox", {
        name: /Jasa Terima Beres/i,
      })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp312.000"
    );

    expect(within(pricingRegion).getByText("QRIS")).toBeInTheDocument();
    expect(
      within(pricingRegion).getByText("Virtual Account")
    ).toBeInTheDocument();
    expect(within(pricingRegion).getByText("E-Wallet")).toBeInTheDocument();
    expect(
      within(pricingRegion).getByRole("link", {
        name: /Lanjut Checkout Midtrans/i,
      })
    ).toHaveAttribute(
      "href",
      "/dashboard?template=classic-paper&addons=wedding-budget-planner,remove-watermark,jasa-terima-beres"
    );

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    const floralCard = within(catalogRegion)
      .getByRole("heading", { name: "Floral Garden" })
      .closest("article");
    fireEvent.click(
      within(floralCard!).getByRole("link", { name: /^Gunakan$/i })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp302.000"
    );

    const faqRegion = screen.getByRole("region", {
      name: /Pertanyaan Umum/i,
    });
    const firstFaq = within(faqRegion).getByRole("button", {
      name: /Berapa lama masa aktif undangan/i,
    });
    const secondFaq = within(faqRegion).getByRole("button", {
      name: /tanpa foto prewedding/i,
    });
    expect(firstFaq).toHaveAttribute("aria-expanded", "true");
    expect(secondFaq).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(secondFaq);
    expect(secondFaq).toHaveAttribute("aria-expanded", "true");
    expect(
      within(faqRegion).getByText(/mematikan tab Galeri/i)
    ).toBeVisible();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Adans Organizer")).toBeInTheDocument();
    expect(within(footer).queryByRole("link", { name: /Kisah Cinta/i })).not.toBeInTheDocument();
    expect(container.textContent ?? "").not.toMatch(
      /[\p{Emoji_Presentation}\u{1F300}-\u{1FAFF}]/u
    );
  });

  it("prevents double-charging by auto-unchecking and disabling overlapping add-ons when Bundle Hemat Nikah is selected", async () => {
    const pageElement = await PlatformHomePage();
    render(pageElement);

    const pricingRegion = screen.getByRole("region", {
      name: /Harga Transparan/i,
    });

    const plannerBox = within(pricingRegion).getByRole("checkbox", {
      name: /^Wedding Budget Planner/i,
    });
    const watermarkBox = within(pricingRegion).getByRole("checkbox", {
      name: /^Hapus Watermark/i,
    });
    const bundleBox = within(pricingRegion).getByRole("checkbox", {
      name: /^Bundle Hemat Nikah/i,
    });

    fireEvent.click(plannerBox);
    fireEvent.click(watermarkBox);
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp183.000"
    );

    fireEvent.click(bundleBox);
    expect(plannerBox).not.toBeChecked();
    expect(plannerBox).toBeDisabled();
    expect(watermarkBox).not.toBeChecked();
    expect(watermarkBox).toBeDisabled();
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp218.000"
    );
    expect(
      within(pricingRegion).getByRole("link", {
        name: /Lanjut Checkout Midtrans/i,
      })
    ).toHaveAttribute(
      "href",
      "/dashboard?template=modern-minimal&addons=bundle-hemat-nikah"
    );
  });

  it("renders the scroll-locked pinned 3D invitation walkthrough with chapter jumps, theme switcher, and WhatsApp CTA", () => {
    render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const scrollStage = screen.getByRole("region", {
      name: /Pratinjau Scroll Undangan 3D/i,
    });
    expect(
      within(scrollStage).getByRole("heading", {
        name: /Jelajahi isi undangan 3D cukup dengan/i,
      })
    ).toBeInTheDocument();

    const modernButtons = within(scrollStage).getAllByRole("button", {
      name: "Modern Luxury",
    });
    fireEvent.click(modernButtons[0]!);
    expect(modernButtons[0]).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(
      within(scrollStage).getByRole("button", { name: /RSVP & Amplop/i })
    );
    expect(
      within(scrollStage).getAllByText(/Kehadiran, doa restu & amplop digital/i)
        .length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(
      within(scrollStage).getByRole("button", { name: /Penutup/i })
    );
    expect(
      within(scrollStage).getAllByText(/Satu tautan untuk ratusan tamu/i).length
    ).toBeGreaterThanOrEqual(1);

    expect(
      within(scrollStage).getByRole("link", { name: /Coba Demo Penuh/i })
    ).toHaveAttribute("href", "/preview/luxurious-javanese");
    expect(
      within(scrollStage).getByRole("link", { name: /Tanya Admin via WA/i })
    ).toHaveAttribute("href", expect.stringContaining("https://wa.me/"));
    expect(scrollStage.textContent ?? "").not.toMatch(
      /[\p{Emoji_Presentation}\u{1F300}-\u{1FAFF}]/u
    );
  });

  it("drives the interactive 4-stage How It Works journey with SVG path, live design selection, and stage transitions", () => {
    render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const howRegion = screen.getByRole("region", {
      name: /Cara Kerja Pemesanan/i,
    });
    expect(howRegion.querySelectorAll("svg path").length).toBeGreaterThanOrEqual(4);

    // Switch design inside Stage 01 (desktop + mobile both render option buttons)
    const tropisOption = within(howRegion).getAllByRole("button", {
      name: "Taman Tropis",
    })[0]!;
    fireEvent.click(tropisOption);
    expect(tropisOption).toHaveAttribute("aria-pressed", "true");

    // Step across Stages 02 -> 03 -> 04 via milestone buttons
    fireEvent.click(
      within(howRegion).getByRole("button", {
        name: /Lengkapi nama, foto, dan detail acara/i,
      })
    );
    expect(
      within(howRegion).getAllByText(/Ilham & Aulia/i).length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(
      within(howRegion).getByRole("button", {
        name: /Uji tampilan asli di layar ponsel/i,
      })
    );
    expect(
      within(howRegion).getAllByText(/Konfirmasi Hadir/i).length
    ).toBeGreaterThanOrEqual(1);

    fireEvent.click(
      within(howRegion).getByRole("button", {
        name: /Bagikan tautan khusus ke setiap tamu/i,
      })
    );
    expect(
      within(howRegion).getAllByText(/ilham-aulia\.adansorganizer\.id/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(howRegion.textContent ?? "").not.toMatch(
      /[\p{Emoji_Presentation}\u{1F300}-\u{1FAFF}]/u
    );
  });
});
