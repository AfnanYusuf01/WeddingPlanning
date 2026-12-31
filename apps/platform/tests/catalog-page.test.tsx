import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import KatalogPage from "@/app/katalog/page";

describe("Dedicated /katalog Invitation Catalog Page", () => {
  it("renders all seeded templates with category counts, accurate Elegan Malam classification, live search, sorting, empty state reset, and direct /preview & /dashboard links", async () => {
    const pageElement = await KatalogPage({
      searchParams: Promise.resolve({}),
    });
    const { container } = render(pageElement);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Temukan undangan digital 3D/i,
      })
    ).toBeInTheDocument();

    const listRegion = screen.getByRole("region", {
      name: /Daftar Seluruh Template Undangan/i,
    });
    expect(within(listRegion).getAllByRole("article").length).toBe(8);
    expect(
      within(listRegion).getByRole("button", { name: /Adat & Klasik \(4\)/i })
    ).toBeInTheDocument();
    expect(
      within(listRegion).getByRole("button", { name: /Taman & Floral \(2\)/i })
    ).toBeInTheDocument();
    expect(
      within(listRegion).getByRole("button", { name: /Minimalis \(1\)/i })
    ).toBeInTheDocument();
    expect(
      within(listRegion).getByRole("button", { name: /Elegan Malam \(1\)/i })
    ).toBeInTheDocument();

    // Filter to Minimalis -> only Modern Minimal (not Romantic Gothic)
    fireEvent.click(
      within(listRegion).getByRole("button", { name: /Minimalis \(1\)/i })
    );
    expect(within(listRegion).getAllByRole("article").length).toBe(1);
    expect(
      within(listRegion).getByRole("heading", { name: "Modern Minimal" })
    ).toBeInTheDocument();
    expect(
      within(listRegion).queryByRole("heading", { name: "Romantic Gothic" })
    ).not.toBeInTheDocument();

    // Filter to Elegan Malam -> Romantic Gothic
    fireEvent.click(
      within(listRegion).getByRole("button", { name: /Elegan Malam \(1\)/i })
    );
    expect(
      within(listRegion).getByRole("heading", { name: "Romantic Gothic" })
    ).toBeInTheDocument();

    const gothicCard = within(listRegion)
      .getByRole("heading", { name: "Romantic Gothic" })
      .closest("article")!;
    expect(
      within(gothicCard).getByRole("link", { name: /Live Preview/i })
    ).toHaveAttribute("href", "/preview/romantic-gothic");
    expect(
      within(gothicCard).getByRole("link", { name: /Live Preview/i })
    ).toHaveAttribute("target", "_blank");
    expect(
      within(gothicCard).getByRole("link", { name: /^Gunakan$/i })
    ).toHaveAttribute("href", "/dashboard?template=romantic-gothic");

    // Reset back to all and search by Indonesian keyword
    fireEvent.click(within(listRegion).getByRole("button", { name: "Reset" }));
    expect(within(listRegion).getAllByRole("article").length).toBe(8);

    const searchInput = within(listRegion).getByRole("searchbox", {
      name: /Cari tema undangan/i,
    });
    fireEvent.change(searchInput, { target: { value: "songket" } });
    expect(within(listRegion).getAllByRole("article").length).toBe(1);
    expect(
      within(listRegion).getByRole("heading", { name: "Seri Kesuma" })
    ).toBeInTheDocument();

    // Unmatched search shows empty state & reset restores 8 cards
    fireEvent.change(searchInput, { target: { value: "tidak-ada-tema-zzz" } });
    expect(
      within(listRegion).getByText(/Tidak ada tema yang cocok/i)
    ).toBeInTheDocument();
    fireEvent.click(
      within(listRegion).getByRole("button", {
        name: /Tampilkan Semua Template/i,
      })
    );
    expect(within(listRegion).getAllByRole("article").length).toBe(8);

    // Sort high-to-low puts highest-priced template first
    const sortSelect = within(listRegion).getByRole("combobox", {
      name: /Urutkan katalog/i,
    });
    fireEvent.change(sortSelect, { target: { value: "price-desc" } });
    const sortedHeadings = within(listRegion)
      .getAllByRole("article")
      .map((article) => within(article).getByRole("heading").textContent);
    expect(sortedHeadings[0]).toBe("Luxurious Javanese");

    // Zero emojis policy
    expect(container.textContent ?? "").not.toMatch(
      /[\p{Emoji_Presentation}\u{1F300}-\u{1FAFF}]/u
    );
  });

  it("initializes active category filter directly from URL searchParams (?kategori=vintage)", async () => {
    const pageElement = await KatalogPage({
      searchParams: Promise.resolve({ kategori: "vintage" }),
    });
    render(pageElement);

    const listRegion = screen.getByRole("region", {
      name: /Daftar Seluruh Template Undangan/i,
    });
    expect(
      within(listRegion).getByRole("button", { name: /Adat & Klasik \(4\)/i })
    ).toHaveAttribute("aria-pressed", "true");
    expect(within(listRegion).getAllByRole("article").length).toBe(4);
  });
});
