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

describe("Seam 2: Editorial Landing Page & Interactive Showcase", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renders sticky navigation, editorial hero, trust strip, and interactive 3-pillar switcher with debounced live Subdomain checker", async () => {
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

    // Sticky floating pill navbar links
    const nav = screen.getByRole("navigation", { name: /Navigasi utama/i });
    expect(within(nav).getByRole("link", { name: "Katalog" })).toHaveAttribute(
      "href",
      "#katalog"
    );
    expect(within(nav).getByRole("link", { name: "Dasbor" })).toHaveAttribute(
      "href",
      "#dasbor"
    );
    expect(within(nav).getByRole("link", { name: /Harga/i })).toHaveAttribute(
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
      within(nav).getByRole("link", { name: "Buat Undangan" })
    ).toHaveAttribute("href", "/dashboard");

    // Hero headline with single-word Great Vibes highlight & trust strip
    expect(
      screen.getByRole("heading", { level: 1, name: /Undangan elegan/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Aktif Instan via Midtrans/i)
    ).toBeInTheDocument();

    // 3-pillar Ecosystem Switcher updates Interactive Stage
    const pillarTabs = screen.getByRole("tablist", { name: /Pilar Ekosistem/i });
    const budgetTab = within(pillarTabs).getByRole("tab", {
      name: /Wedding Budget Planner Interaktif/i,
    });
    fireEvent.click(budgetTab);
    expect(budgetTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/Rp74\.000\.000/)).toBeInTheDocument();

    const waTab = within(pillarTabs).getByRole("tab", {
      name: /Share WhatsApp & Analitik Tamu/i,
    });
    fireEvent.click(waTab);
    expect(waTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/\{nama_tamu\}/)).toBeInTheDocument();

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

    // Hero CTA "Coba Live Preview" opens the default preview modal
    fireEvent.click(screen.getByRole("button", { name: /Coba Live Preview/i }));
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("queries active public Templates, supports empty-category fallback, filters styles, and opens an accessible Mobile/Desktop iframe preview modal", async () => {
    const pageElement = await PlatformHomePage();
    const { unmount } = render(pageElement);

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    expect(
      within(catalogRegion).getByRole("button", { name: "Semua (3)" })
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
      within(catalogRegion).getByRole("button", { name: "Vintage" })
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
      within(singleCatalog).getByRole("button", { name: "Vintage" })
    );
    expect(
      within(singleCatalog).queryByRole("heading", { name: "Modern Minimal" })
    ).not.toBeInTheDocument();
    const resetBtn = within(singleCatalog).getByRole("button", {
      name: /Tampilkan Semua Template/i,
    });
    fireEvent.click(resetBtn);
    expect(
      within(singleCatalog).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    emptyFallback.unmount();

    // Multi-template catalog & Live Preview Modal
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
    expect(
      within(multiCatalog).getByRole("button", { name: "Semua (3)" })
    ).toBeInTheDocument();

    fireEvent.click(
      within(multiCatalog).getByRole("button", { name: "Vintage" })
    );
    expect(
      within(multiCatalog).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();
    expect(
      within(multiCatalog).queryByRole("heading", { name: "Modern Minimal" })
    ).not.toBeInTheDocument();

    fireEvent.click(
      within(multiCatalog).getByRole("button", { name: "Botanical" })
    );
    expect(
      within(multiCatalog).getByRole("heading", { name: "Floral Garden" })
    ).toBeInTheDocument();

    fireEvent.click(
      within(multiCatalog).getByRole("button", { name: "Semua (3)" })
    );

    const classicCard = within(multiCatalog)
      .getByRole("heading", { name: "Classic Paper" })
      .closest("article");
    expect(classicCard).not.toBeNull();
    fireEvent.click(
      within(classicCard!).getByRole("button", { name: /Live Preview/i })
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");

    const iframe = within(dialog).getByTitle(/Live Preview Classic Paper/i);
    expect(iframe).toHaveAttribute(
      "src",
      "https://undangan.test/preview/classic-paper"
    );

    const mobileBtn = within(dialog).getByRole("button", {
      name: /Mobile \(390px\)/i,
    });
    const desktopBtn = within(dialog).getByRole("button", {
      name: /Desktop/i,
    });
    expect(mobileBtn).toHaveAttribute("aria-pressed", "true");
    expect(desktopBtn).toHaveAttribute("aria-pressed", "false");
    expect(within(dialog).getByTestId("preview-viewport-frame")).toHaveStyle({
      width: "390px",
    });

    fireEvent.click(desktopBtn);
    expect(desktopBtn).toHaveAttribute("aria-pressed", "true");
    expect(mobileBtn).toHaveAttribute("aria-pressed", "false");
    expect(within(dialog).getByTestId("preview-viewport-frame")).toHaveStyle({
      width: "100%",
    });

    const useTemplateLink = within(dialog).getByRole("link", {
      name: /Gunakan Template Ini/i,
    });
    expect(useTemplateLink).toHaveAttribute(
      "href",
      "/dashboard?template=classic-paper"
    );

    const loginRedirectLink = within(dialog).getByRole("link", {
      name: /Masuk/i,
    });
    expect(loginRedirectLink).toHaveAttribute(
      "href",
      "/login?next=%2Fdashboard%3Ftemplate%3Dclassic-paper"
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("provides an interactive 3-tab Dashboard & Wedding Budget Planner tour with working section switches and semantic tables", async () => {
    const pageElement = await PlatformHomePage();
    render(pageElement);

    const tourRegion = screen.getByRole("region", {
      name: /Tur Dasbor Pengguna/i,
    });

    // Tab 1: Section Toggles with working role="switch" controls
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

    // Tab 2: Manajemen Tamu & WA semantic table
    fireEvent.click(
      within(tourRegion).getByRole("tab", { name: /Manajemen Tamu & WA/i })
    );
    const guestTable = within(tourRegion).getByRole("table");
    expect(within(guestTable).getByText("Keluarga Bpk. Hendra")).toBeInTheDocument();
    expect(
      within(guestTable).getByText(/budi-ani\.adansorganizer\.id\/\?to=keluarga-bpk-hendra/)
    ).toBeInTheDocument();

    // Tab 3: Add-on: Budget Planner semantic table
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

    // Switch base template via calculator button
    fireEvent.click(
      within(pricingRegion).getByRole("button", { name: /Classic Paper/i })
    );
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp129.000"
    );

    // Toggle all three Add-on checkboxes
    const budgetBox = within(pricingRegion).getByRole("checkbox", {
      name: /Wedding Budget Planner/i,
    });
    const watermarkBox = within(pricingRegion).getByRole("checkbox", {
      name: /Hapus Watermark/i,
    });
    const conciergeBox = within(pricingRegion).getByRole("checkbox", {
      name: /Jasa Terima Beres/i,
    });

    fireEvent.click(budgetBox);
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp178.000"
    );

    fireEvent.click(watermarkBox);
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp213.000"
    );

    fireEvent.click(conciergeBox);
    expect(within(pricingRegion).getByTestId("total-idr-price")).toHaveTextContent(
      "Rp312.000"
    );

    // Midtrans clarity & CTA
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
      "/dashboard?template=classic-paper&addons=wedding-budget-planner,remove_watermark,jasa-terima-beres"
    );

    // Selecting a Template from the catalog updates calculator base price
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
});
