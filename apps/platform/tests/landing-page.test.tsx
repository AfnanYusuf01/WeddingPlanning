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

  it("renders editorial navigation, hero with WhatsApp & preview CTAs, strategic sections, and live debounced Subdomain checker", async () => {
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

    // Editorial navbar links
    const nav = screen.getByRole("navigation", { name: /Navigasi utama/i });
    expect(within(nav).getByRole("link", { name: "Katalog" })).toHaveAttribute(
      "href",
      "#katalog"
    );
    expect(within(nav).getByRole("link", { name: "Fitur" })).toHaveAttribute(
      "href",
      "#fitur"
    );
    expect(within(nav).getByRole("link", { name: "Dasbor" })).toHaveAttribute(
      "href",
      "#dasbor"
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

    // Hero headline, explore CTA, WhatsApp contact CTA, and preview link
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

    // Strategic conversion sections present
    expect(
      screen.getByRole("region", { name: /Perjalanan Kisah Cinta/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Keunggulan Adans Organizer/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Fitur dan Manfaat Undangan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Cara Kerja Pemesanan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Komitmen Kualitas dan Transparansi/i })
    ).toBeInTheDocument();

    const loveStory = screen.getByRole("region", {
      name: /Perjalanan Kisah Cinta/i,
    });
    expect(
      within(loveStory).getAllByText(/Pertemuan/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      within(loveStory).getAllByText(/Tumbuh/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      within(loveStory).getAllByText(/Janji/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      within(loveStory).getAllByText(/Selamanya/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      loveStory.querySelectorAll("svg path").length
    ).toBeGreaterThanOrEqual(4);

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

  it("queries active public Templates, supports spotlight navigation, filters categories with empty fallback, and links previews to a new tab", async () => {
    const pageElement = await PlatformHomePage();
    const { unmount } = render(pageElement);

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    expect(
      within(catalogRegion).getByRole("button", { name: "Semua (8)" })
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(catalogRegion).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Floral Garden" })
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

    // Empty-category fallback when a category has no active template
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

    // Multi-template spotlight & gallery direct preview links
    render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const spotlight = screen.getByRole("region", {
      name: /Sorotan Template Kurasi/i,
    });
    expect(
      within(spotlight).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    fireEvent.click(
      within(spotlight).getByRole("button", {
        name: /Template unggulan berikutnya/i,
      })
    );
    expect(
      within(spotlight).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();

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

  it("provides an interactive 3-tab Dashboard & Wedding Budget Planner tour with working section switches and semantic tables", async () => {
    const pageElement = await PlatformHomePage();
    render(pageElement);

    const tourRegion = screen.getByRole("region", {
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

    // Accessible FAQ accordion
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

    // Footer & zero-emoji policy check
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Adans Organizer")).toBeInTheDocument();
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

  it("switches across all 4 Indonesian 3D Wedding concepts, opens the 3D gate, and appends live RSVP wishes", async () => {
    vi.useRealTimers();
    render(
      <LandingShowcase
        templates={THREE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const stage = screen.getByRole("region", {
      name: /Pengalaman Preview 3D Indonesian Wedding/i,
    });
    expect(
      within(stage).getByRole("heading", { name: "Adat Jawa Keraton" })
    ).toBeInTheDocument();

    fireEvent.click(within(stage).getByRole("tab", { name: "Islami Elegan" }));
    expect(
      await within(stage).findByRole("heading", { name: "Islami Elegan Champagne" })
    ).toBeInTheDocument();

    fireEvent.click(within(stage).getByRole("tab", { name: "Nusantara" }));
    expect(
      await within(stage).findByRole("heading", { name: "Adat Nusantara Songket" })
    ).toBeInTheDocument();

    fireEvent.click(within(stage).getByRole("tab", { name: "Modern Luxury" }));
    expect(
      await within(stage).findByRole("heading", { name: "Modern Luxury Pendopo" })
    ).toBeInTheDocument();

    fireEvent.click(within(stage).getByRole("tab", { name: "Taman Tropis" }));
    expect(
      await within(stage).findByRole("heading", { name: "Taman Tropis Golden Hour" })
    ).toBeInTheDocument();

    // Open the 3D hinged gate
    fireEvent.click(
      within(stage).getByRole("button", { name: /Buka Undangan 3D/i })
    );
    expect(
      within(stage).getAllByRole("button", { name: /Putar Ulang Pembuka 3D/i })
        .length
    ).toBeGreaterThanOrEqual(1);

    // All 11 section jump controls available
    expect(within(stage).getAllByRole("button", { name: /^\d{2}\./ }).length).toBe(11);

    // Submit live RSVP simulation and confirm wish appears in Wedding Wishes
    fireEvent.change(within(stage).getByLabelText(/Nama tamu preview RSVP/i), {
      target: { value: "Rina Kartika" },
    });
    fireEvent.change(within(stage).getByLabelText(/Ucapan preview RSVP/i), {
      target: { value: "Barakallah, semoga langgeng selalu!" },
    });
    fireEvent.click(
      within(stage).getByRole("button", { name: /Kirim Simulasi RSVP/i })
    );
    expect(within(stage).getByText("Rina Kartika")).toBeInTheDocument();
    expect(
      within(stage).getByText("Barakallah, semoga langgeng selalu!")
    ).toBeInTheDocument();
    expect(stage.textContent ?? "").not.toMatch(
      /[\p{Emoji_Presentation}\u{1F300}-\u{1FAFF}]/u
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

    // Switch theme chip inside pinned scroll preview (desktop + mobile render buttons)
    const modernButtons = within(scrollStage).getAllByRole("button", {
      name: "Modern Luxury",
    });
    fireEvent.click(modernButtons[0]!);
    expect(modernButtons[0]).toHaveAttribute("aria-pressed", "true");

    // Jump directly to RSVP & Amplop chapter stop
    fireEvent.click(
      within(scrollStage).getByRole("button", { name: /RSVP & Amplop/i })
    );
    expect(
      within(scrollStage).getAllByText(/Kehadiran, doa restu & amplop digital/i)
        .length
    ).toBeGreaterThanOrEqual(1);

    // Jump to Penutup
    fireEvent.click(
      within(scrollStage).getByRole("button", { name: /Penutup/i })
    );
    expect(
      within(scrollStage).getAllByText(/Satu tautan untuk ratusan tamu/i).length
    ).toBeGreaterThanOrEqual(1);

    // Conversion CTAs present and zero emojis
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
});
