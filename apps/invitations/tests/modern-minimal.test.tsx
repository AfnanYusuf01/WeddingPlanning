import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FEATURES,
  DEFAULT_SECTIONS,
  DUMMY_INVITATION_DATA,
  type SectionConfig,
} from "@adans/shared";
import { getPreviewSecurityHeaders } from "@/lib/security-headers";
import {
  resolveDevPreview,
  resolvePublicPreview,
} from "@/lib/preview-resolver";
import { loadTemplateComponent } from "@/templates/registry";
import ModernMinimalTemplate from "@/templates/modern-minimal";

describe("Seam 2: Invitation Engine Preview Resolution & modern-minimal Contract", () => {
  it("configures Content-Security-Policy frame-ancestors to permit Core Platform iframe embedding", () => {
    const headers = getPreviewSecurityHeaders();
    const csp = headers.find(
      (header) => header.key.toLowerCase() === "content-security-policy"
    );

    expect(csp).toBeDefined();
    expect(csp?.value).toContain("frame-ancestors");
    expect(csp?.value).toContain("http://localhost:3000");
    expect(csp?.value).toContain("https://*.vercel.app");
  });

  it("resolves seeded modern-minimal for public and dev previews and rejects unknown slugs", async () => {
    const publicPreview = await resolvePublicPreview("modern-minimal", {
      guestParam: "Keluarga Bpk. Hendra",
    });
    expect(publicPreview).not.toBeNull();
    expect(publicPreview?.slug).toBe("modern-minimal");
    expect(publicPreview?.props.guestName).toBe("Keluarga Bpk. Hendra");
    expect(publicPreview?.props.features.remove_watermark).toBe(false);

    const devPreview = resolveDevPreview("modern-minimal", {
      guestParam: "Siti Rahmawati",
    });
    expect(devPreview).not.toBeNull();
    expect(devPreview?.props.guestName).toBe("Siti Rahmawati");

    expect(await resolvePublicPreview("unknown-template")).toBeNull();
    expect(resolveDevPreview("unknown-template")).toBeNull();

    const LoadedTemplate = await loadTemplateComponent("modern-minimal");
    expect(LoadedTemplate).toBeTypeOf("function");
  });

  it("displays personalized ?to= Guest greeting on Cover and polite fallback when absent", () => {
    const { rerender } = render(
      <ModernMinimalTemplate
        data={DUMMY_INVITATION_DATA}
        activeSections={DEFAULT_SECTIONS}
        guestName="Keluarga Bapak Hendra"
        features={DEFAULT_FEATURES}
        isPreview
      />
    );

    expect(screen.getByText("Keluarga Bapak Hendra")).toBeInTheDocument();

    rerender(
      <ModernMinimalTemplate
        data={DUMMY_INVITATION_DATA}
        activeSections={DEFAULT_SECTIONS}
        features={DEFAULT_FEATURES}
        isPreview
      />
    );

    expect(screen.getByText(/Bapak\/Ibu\/Saudara\/i/i)).toBeInTheDocument();
  });

  it("honors every SectionConfig toggle independently", () => {
    const sectionProbes: Array<{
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

    for (const probe of sectionProbes) {
      const toggledOff: SectionConfig = {
        ...DEFAULT_SECTIONS,
        [probe.key]: false,
      };
      const { unmount } = render(
        <ModernMinimalTemplate
          data={DUMMY_INVITATION_DATA}
          activeSections={toggledOff}
          features={DEFAULT_FEATURES}
          isPreview
        />
      );

      expect(screen.queryByText(probe.expectedText)).not.toBeInTheDocument();

      for (const other of sectionProbes) {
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
      <ModernMinimalTemplate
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
      <ModernMinimalTemplate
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
      <ModernMinimalTemplate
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
      <ModernMinimalTemplate
        data={DUMMY_INVITATION_DATA}
        activeSections={DEFAULT_SECTIONS}
        features={{ remove_watermark: false }}
        isPreview
      />
    );

    expect(screen.getByText(/Adans Organizer/i)).toBeInTheDocument();

    rerender(
      <ModernMinimalTemplate
        data={DUMMY_INVITATION_DATA}
        activeSections={DEFAULT_SECTIONS}
        features={{ remove_watermark: true }}
        isPreview
      />
    );

    expect(screen.queryByText(/Adans Organizer/i)).not.toBeInTheDocument();
  });
});
