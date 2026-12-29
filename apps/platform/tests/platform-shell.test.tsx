import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import PlatformHomePage from "@/app/page";
import { Dialog } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

describe("Core Platform shell & UI primitives", () => {
  it("renders seeded MVP templates metadata from getAdansApp() and links Live Preview straight to new tab", async () => {
    const pageElement = await PlatformHomePage();
    render(pageElement);

    const catalogRegion = screen.getByRole("region", {
      name: /Katalog Template Kurasi/i,
    });
    expect(
      within(catalogRegion).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByText(/Rp99\.000/)
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Classic Paper" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByText(/Rp129\.000/)
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByRole("heading", { name: "Floral Garden" })
    ).toBeInTheDocument();
    expect(
      within(catalogRegion).getByText(/Rp119\.000/)
    ).toBeInTheDocument();

    const modernCard = within(catalogRegion)
      .getByRole("heading", { name: "Modern Minimal" })
      .closest("article");
    expect(modernCard).not.toBeNull();

    const previewLink = within(modernCard!).getByRole("link", {
      name: /Live Preview/i,
    });
    expect(previewLink).toHaveAttribute("href", "/preview/modern-minimal");
    expect(previewLink).toHaveAttribute("target", "_blank");
  });

  it("provides accessible Switch, Tabs, and Dialog primitives", () => {
    function DemoControls() {
      const [enabled, setEnabled] = useState(false);
      const [open, setOpen] = useState(true);
      return (
        <div>
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            aria-label="Toggle Galeri"
          />
          <Tabs defaultValue="satu">
            <TabsList>
              <TabsTrigger value="satu">Tab Satu</TabsTrigger>
              <TabsTrigger value="dua">Tab Dua</TabsTrigger>
            </TabsList>
            <TabsContent value="satu">Konten Satu</TabsContent>
            <TabsContent value="dua">Konten Dua</TabsContent>
          </Tabs>
          <Dialog open={open} onOpenChange={setOpen} title="Preview Dialog">
            <p>Isi dialog</p>
          </Dialog>
        </div>
      );
    }

    render(<DemoControls />);

    const toggle = screen.getByRole("switch", { name: "Toggle Galeri" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");

    expect(screen.getByText("Konten Satu")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Tab Dua" }));
    expect(screen.getByText("Konten Dua")).toBeInTheDocument();

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
