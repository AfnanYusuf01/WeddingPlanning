import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type SectionConfig,
} from "@adans/shared";
import {
  resolveDevPreview,
  resolvePublicPreview,
} from "@/lib/preview-resolver";
import {
  REGISTERED_TEMPLATE_SLUGS,
  loadTemplateComponent,
} from "@/templates/registry";
import ModernMinimalTemplate from "@/templates/modern-minimal";
import ClassicPaperTemplate from "@/templates/classic-paper";
import FloralGardenTemplate from "@/templates/floral-garden";
import TraditionalJavaTemplate from "@/templates/traditional-java";
import LuxuriousJavaneseTemplate from "@/templates/luxurious-javanese";
import SeriKesumaTemplate from "@/templates/seri-kesuma";
import RomanticGothicTemplate from "@/templates/romantic-gothic";
import LovelisseTemplate from "@/templates/lovelisse";

const MVP_TEMPLATES = [
  {
    slug: "modern-minimal",
    Component: ModernMinimalTemplate,
  },
  {
    slug: "classic-paper",
    Component: ClassicPaperTemplate,
  },
  {
    slug: "floral-garden",
    Component: FloralGardenTemplate,
  },
  {
    slug: "traditional-java",
    Component: TraditionalJavaTemplate,
  },
  {
    slug: "luxurious-javanese",
    Component: LuxuriousJavaneseTemplate,
  },
  {
    slug: "seri-kesuma",
    Component: SeriKesumaTemplate,
  },
  {
    slug: "romantic-gothic",
    Component: RomanticGothicTemplate,
  },
  {
    slug: "lovelisse",
    Component: LovelisseTemplate,
  },
] as const;

const SECTION_PROBES: Array<{
  key: keyof SectionConfig;
  expectedText: RegExp;
}> = [
  { key: "cover", expectedText: /The Wedding Of/i },
  { key: "quote", expectedText: /QS\. Ar-Rum: 21/i },
  { key: "couple", expectedText: /Mempelai Pria/i },
  { key: "events", expectedText: /Akad Nikah/i },
  { key: "gallery", expectedText: /Galeri Momen/i },
  { key: "gifts", expectedText: /Amplop Digital/i },
  { key: "rsvp", expectedText: /Konfirmasi Kehadiran/i },
];

describe("Seam 2: All MVP Templates Contract (modern-minimal, classic-paper, floral-garden)", () => {
  it("registers and resolves public and developer previews for all registered templates", async () => {
    const expectedCatalogMeta = [
      { slug: "modern-minimal", price: 99000, category: "minimalist" },
      { slug: "classic-paper", price: 129000, category: "vintage" },
      { slug: "floral-garden", price: 119000, category: "botanical" },
      { slug: "traditional-java", price: 139000, category: "vintage" },
      { slug: "luxurious-javanese", price: 159000, category: "vintage" },
      { slug: "seri-kesuma", price: 149000, category: "vintage" },
      { slug: "romantic-gothic", price: 149000, category: "minimalist" },
      { slug: "lovelisse", price: 139000, category: "botanical" },
    ] as const;

    for (const expected of expectedCatalogMeta) {
      expect(REGISTERED_TEMPLATE_SLUGS).toContain(expected.slug);

      const publicPreview = await resolvePublicPreview(expected.slug, {
        guestParam: "Keluarga Bpk. Hendra",
      });
      expect(publicPreview).not.toBeNull();
      expect(publicPreview?.slug).toBe(expected.slug);
      expect(publicPreview?.product?.price).toBe(expected.price);
      expect(publicPreview?.product?.metadata.category).toBe(expected.category);
      expect(publicPreview?.props.guestName).toBe("Keluarga Bpk. Hendra");
      expect(publicPreview?.props.features.remove_watermark).toBe(false);

      const devPreview = resolveDevPreview(expected.slug, {
        guestParam: "Siti Rahmawati",
      });
      expect(devPreview).not.toBeNull();
      expect(devPreview?.slug).toBe(expected.slug);
      expect(devPreview?.props.guestName).toBe("Siti Rahmawati");

      const loaded = await loadTemplateComponent(expected.slug);
      expect(loaded).toBeTypeOf("function");
    }
  });

  describe.each(MVP_TEMPLATES)("$slug rendering contract", ({ Component }) => {
    it("renders personalized ?to= Guest greeting on Cover with polite fallback when absent", () => {
      const { rerender } = render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          guestName="Keluarga Bapak Hendra"
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      expect(screen.getByText("Keluarga Bapak Hendra")).toBeInTheDocument();

      rerender(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      expect(screen.getByText(/Bapak\/Ibu\/Saudara\/i/i)).toBeInTheDocument();
    });

    it("honors every SectionConfig toggle independently without hiding sibling sections", () => {
      for (const probe of SECTION_PROBES) {
        const toggledOff: SectionConfig = {
          ...DEFAULT_SECTIONS,
          [probe.key]: false,
        };
        const { unmount } = render(
          <Component
            data={DUMMY_INVITATION_DATA}
            activeSections={toggledOff}
            features={DEFAULT_FEATURES}
            isPreview
          />
        );

        expect(screen.queryByText(probe.expectedText)).not.toBeInTheDocument();

        for (const other of SECTION_PROBES) {
          if (other.key !== probe.key) {
            expect(screen.getByText(other.expectedText)).toBeInTheDocument();
          }
        }
        unmount();
      }
    });

    it("copies digital gift account number with confirmation feedback", async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
      });

      render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      const copyButtons = screen.getAllByRole("button", {
        name: /Salin Rekening/i,
      });
      expect(copyButtons.length).toBeGreaterThan(0);

      fireEvent.click(copyButtons[0]!);
      expect(writeText).toHaveBeenCalledWith(
        DUMMY_INVITATION_DATA.gifts[0]!.accountNumber
      );
      expect(await screen.findByText(/Tersalin/i)).toBeInTheDocument();
    });

    it("toggles background music playback state and hides control when musicUrl is absent", async () => {
      const { rerender } = render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      const audioButton = screen.getByRole("button", {
        name: /musik latar/i,
      });
      expect(audioButton).toHaveAttribute("aria-pressed", "false");

      fireEvent.click(audioButton);
      await waitFor(() => {
        expect(audioButton).toHaveAttribute("aria-pressed", "true");
      });

      fireEvent.click(audioButton);
      await waitFor(() => {
        expect(audioButton).toHaveAttribute("aria-pressed", "false");
      });

      rerender(
        <Component
          data={{ ...DUMMY_INVITATION_DATA, musicUrl: undefined }}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      expect(
        screen.queryByRole("button", { name: /musik latar/i })
      ).not.toBeInTheDocument();
    });

    it("enforces the Watermark footer guard based on features.remove_watermark", () => {
      const { rerender } = render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={{ remove_watermark: false }}
          isPreview
        />
      );

      expect(screen.getByText(/Adans Organizer/i)).toBeInTheDocument();

      rerender(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={{ remove_watermark: true }}
          isPreview
        />
      );

      expect(screen.queryByText(/Adans Organizer/i)).not.toBeInTheDocument();
    });

    it("renders 3D perspective stage containers (.perspective-1200 and .preserve-3d) without structural emojis", () => {
      const { container } = render(
        <Component
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      expect(container.querySelectorAll(".perspective-1200").length).toBeGreaterThan(0);
      expect(container.querySelectorAll(".preserve-3d").length).toBeGreaterThan(0);
      expect(container.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    });
  });

  it("opens the classic-paper wax-seal envelope interactively and honors prefers-reduced-motion", () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });

    try {
      render(
        <ClassicPaperTemplate
          data={DUMMY_INVITATION_DATA}
          activeSections={DEFAULT_SECTIONS}
          guestName="Tamu Undangan"
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      const waxSealButton = screen.getByRole("button", {
        name: /Buka Undangan/i,
      });
      expect(waxSealButton).toHaveAttribute("aria-expanded", "false");

      fireEvent.click(waxSealButton);

      expect(waxSealButton).toHaveAttribute("aria-expanded", "true");
      expect(
        screen.getByRole("link", { name: /Jelajahi Undangan/i })
      ).toBeInTheDocument();
    } finally {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: originalMatchMedia,
      });
    }
  });

  it("renders couple initials monogram on floral-garden cover without structural emojis", () => {
    const { container } = render(
      <FloralGardenTemplate
        data={DUMMY_INVITATION_DATA}
        activeSections={DEFAULT_SECTIONS}
        features={DEFAULT_FEATURES}
        isPreview
      />
    );

    expect(screen.getByText("R & N")).toBeInTheDocument();
    // Ensure no Unicode pictographic/emoji glyphs are used as structural UI
    expect(container.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });
});
