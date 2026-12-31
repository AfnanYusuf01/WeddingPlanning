import { DEFAULT_SECTIONS, type Product } from "@adans/shared";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LandingShowcase } from "@/components/landing/landing-showcase";
import { TemplatePreviewStudio } from "@/components/preview/template-preview-studio";

const pushMock = vi.fn();
const notFoundError = new Error("NEXT_NOT_FOUND");
const notFoundMock = vi.fn(() => {
  throw notFoundError;
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: vi.fn(),
  }),
  notFound: () => notFoundMock(),
}));

const SAMPLE_TEMPLATES: Product[] = [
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
];

describe("Direct New-Tab Preview Studio & Unified Top Navbar Device Bar", () => {
  it("routes landing previews directly to /preview/[slug] in a new tab with zero modal dialog", () => {
    render(
      <LandingShowcase
        templates={SAMPLE_TEMPLATES}
        addons={[]}
        invitationsBaseUrl="https://undangan.test"
      />
    );

    const heroLink = screen.getByRole("link", { name: /Coba Live Preview/i });
    expect(heroLink).toHaveAttribute("href", "/preview/modern-minimal");
    expect(heroLink).toHaveAttribute("target", "_blank");

    const scrollDemoLink = screen.getByRole("link", {
      name: /Coba Demo Penuh/i,
    });
    expect(scrollDemoLink).toHaveAttribute("href", "/preview/floral-garden");
    expect(scrollDemoLink).toHaveAttribute("target", "_blank");

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template/i,
    });
    const allLiveLinks = within(catalogRegion).getAllByRole("link", {
      name: /Live Preview/i,
    });
    expect(allLiveLinks[0]).toHaveAttribute("href", "/preview/modern-minimal");
    expect(allLiveLinks[0]).toHaveAttribute("target", "_blank");
    expect(allLiveLinks[1]).toHaveAttribute("href", "/preview/classic-paper");
    expect(allLiveLinks[1]).toHaveAttribute("target", "_blank");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders a single sticky top navbar with Choose Device presets (Mobile, Tablet, Desktop), Resize Slider, template picker, guest ?to= sim, and notFound guard", async () => {
    pushMock.mockReset();

    const { default: PreviewStudioPage } = await import(
      "@/app/preview/[slug]/page"
    );

    const pageElement = await PreviewStudioPage({
      params: Promise.resolve({ slug: "classic-paper" }),
      searchParams: Promise.resolve({ to: "Bapak Hendra" }),
    });
    render(pageElement);

    const headerBanner = screen.getByRole("banner");
    const frame = screen.getByTestId("preview-viewport-frame");
    expect(frame).toHaveStyle({ width: "390px" });

    // Choose Tablet preset inside the top navbar banner
    const tabletBtn = within(headerBanner).getByRole("button", {
      name: /Tablet \(768px\)/i,
    });
    fireEvent.click(tabletBtn);
    expect(tabletBtn).toHaveAttribute("aria-pressed", "true");
    expect(frame).toHaveStyle({ width: "768px" });
    expect(
      within(headerBanner).getByTestId("preview-width-readout")
    ).toHaveTextContent("768px");

    // Choose Desktop preset -> 100% width
    const desktopBtn = within(headerBanner).getByRole("button", {
      name: /Desktop/i,
    });
    fireEvent.click(desktopBtn);
    expect(desktopBtn).toHaveAttribute("aria-pressed", "true");
    expect(frame).toHaveStyle({ width: "100%" });
    expect(
      within(headerBanner).getByTestId("preview-width-readout")
    ).toHaveTextContent("Full");

    // Choose Laptop preset from dropdown inside the top navbar banner
    fireEvent.change(
      within(headerBanner).getByRole("combobox", {
        name: /Pilih preset perangkat/i,
      }),
      { target: { value: "laptop" } }
    );
    expect(frame).toHaveStyle({ width: "1024px" });

    // Resize via slider inside the top navbar banner
    fireEvent.change(
      within(headerBanner).getByRole("slider", {
        name: /Resize lebar preview/i,
      }),
      { target: { value: "540" } }
    );
    expect(frame).toHaveStyle({ width: "540px" });
    expect(
      within(headerBanner).getByTestId("preview-width-readout")
    ).toHaveTextContent("540px");

    const iframe = screen.getByTitle(/Live Preview Classic Paper/i);
    expect(iframe).toHaveAttribute(
      "src",
      "http://localhost:3001/preview/classic-paper?to=Bapak%20Hendra"
    );

    // Guest simulation input updates raw iframe query
    fireEvent.change(
      within(headerBanner).getByLabelText(/Simulasi nama tamu/i),
      { target: { value: "Ibu Rina" } }
    );
    expect(screen.getByTitle(/Live Preview Classic Paper/i)).toHaveAttribute(
      "src",
      "http://localhost:3001/preview/classic-paper?to=Ibu%20Rina"
    );

    // Switching template navigates to the next template studio route
    fireEvent.change(
      within(headerBanner).getByLabelText(/Pilih Template preview/i),
      { target: { value: "modern-minimal" } }
    );
    expect(pushMock).toHaveBeenCalledWith(
      "/preview/modern-minimal?to=Ibu%20Rina"
    );

    expect(
      within(headerBanner).getByRole("link", { name: /Layar Penuh/i })
    ).toHaveAttribute("target", "_blank");
    expect(
      within(headerBanner).getByRole("link", { name: /Gunakan Template/i })
    ).toHaveAttribute("href", "/dashboard?template=classic-paper");

    // Standalone client usage with custom origin
    render(
      <TemplatePreviewStudio
        template={SAMPLE_TEMPLATES[0]!}
        allTemplates={SAMPLE_TEMPLATES}
        invitationsOrigin="https://undangan.test"
      />
    );
    expect(screen.getByTitle(/Live Preview Modern Minimal/i)).toHaveAttribute(
      "src",
      "https://undangan.test/preview/modern-minimal"
    );

    // Unknown slug calls notFound()
    await expect(
      PreviewStudioPage({
        params: Promise.resolve({ slug: "does-not-exist" }),
        searchParams: Promise.resolve({}),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("renders a scrollable category pill navbar with left/right arrow controls and filters pure thumbnails without duplicate prices", () => {
    pushMock.mockReset();

    const mixedTemplates: Product[] = [
      SAMPLE_TEMPLATES[0]!,
      SAMPLE_TEMPLATES[1]!,
      {
        ...SAMPLE_TEMPLATES[0]!,
        id: "t-3",
        slug: "floral-garden",
        name: "Floral Garden",
        metadata: { category: "botanical", tagline: "Botanical" },
      },
      {
        ...SAMPLE_TEMPLATES[0]!,
        id: "t-4",
        slug: "romantic-gothic",
        name: "Romantic Gothic",
        metadata: { category: "minimalist", tagline: "Velvet" },
      },
      {
        ...SAMPLE_TEMPLATES[0]!,
        id: "t-5",
        slug: "traditional-java",
        name: "Traditional Java",
        metadata: { category: "vintage", tagline: "Jawa" },
      },
    ];

    render(
      <TemplatePreviewStudio
        template={mixedTemplates[0]!}
        allTemplates={mixedTemplates}
        invitationsOrigin="https://undangan.test"
      />
    );

    const pillBar = screen.getByRole("group", {
      name: /Filter kategori tema cepat/i,
    });
    expect(
      screen.getByRole("button", { name: "Geser kategori ke kiri" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Geser kategori ke kanan" })
    ).toBeInTheDocument();

    const quickGroup = screen.getByRole("group", { name: /Daftar tema cepat/i });
    expect(within(quickGroup).getAllByRole("button").length).toBe(4);
    expect(quickGroup.textContent ?? "").not.toMatch(/Rp/);
    expect(screen.getByTestId("theme-nav-page-readout")).toHaveTextContent(
      "1/2"
    );

    // Filter to Minimalis -> only Modern Minimal (Romantic Gothic sits in Elegan Malam)
    fireEvent.click(within(pillBar).getByRole("button", { name: "Minimalis" }));
    expect(within(quickGroup).getAllByRole("button").length).toBe(1);
    expect(
      within(quickGroup).getByRole("button", {
        name: /Lihat tema Modern Minimal/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Lihat semua \(5\)/i })
    ).toHaveAttribute("href", "/katalog?kategori=minimalist");

    // Filter to Adat & Klasik -> Classic Paper & Traditional Java
    fireEvent.click(
      within(pillBar).getByRole("button", { name: "Adat & Klasik" })
    );
    expect(within(quickGroup).getAllByRole("button").length).toBe(2);
    expect(
      within(quickGroup).getByRole("button", {
        name: /Lihat tema Traditional Java/i,
      })
    ).toBeInTheDocument();
  });
});
