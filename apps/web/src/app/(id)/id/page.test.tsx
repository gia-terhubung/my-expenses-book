import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { abroad, badges, closing, hero, local, privacyPromise, steps } from "@/content/landing-id";
import IndonesianClaimPage from "./page";

describe("Indonesian claim page", () => {
  it("has one h1 and the section headings in order", () => {
    render(<IndonesianClaimPage />);
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual([hero.title]);
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(h2).toEqual([steps.title, local.title, abroad.title, privacyPromise.title, closing.title]);
  });

  it("offers Google Play at the top and at the end, tagged with this page", () => {
    render(<IndonesianClaimPage />);
    const play = screen.getAllByRole("link", { name: badges.googlePlayAlt });
    expect(play).toHaveLength(2);
    for (const link of play) expect(link.getAttribute("href")).toContain("utm_campaign%3Did-claim");
  });

  it("names every network use, ML Kit included", () => {
    render(<IndonesianClaimPage />);
    expect(privacyPromise.network.map((n) => n.name).join(" ")).toContain("ML Kit");
    for (const item of privacyPromise.network) expect(screen.getByText(item.name)).toBeInTheDocument();
  });

  it("promises neither proof for the office nor data that cannot be lost", () => {
    const { container } = render(<IndonesianClaimPage />);
    expect(container.textContent).not.toMatch(/bukti|pasti diterima|tidak akan hilang/i);
  });
});
