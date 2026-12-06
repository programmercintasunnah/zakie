import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FloatingActions from "./FloatingActions";
import { renderWithProviders } from "../test/renderWithProviders";

describe("FloatingActions", () => {
  it("renders floating Portfolio and Download CV buttons in the bottom-right corner", () => {
    renderWithProviders(<FloatingActions />);

    const region = screen.getByRole("region", { name: "Aksi cepat" });
    expect(region).toHaveClass("fixed", "bottom-4", "right-4");

    expect(
      within(region).getByRole("link", { name: "Portofolio" })
    ).toHaveAttribute("href", "#portfolio");
    expect(
      within(region).getByRole("link", { name: "Download CV" })
    ).toHaveAttribute("href", expect.stringContaining("drive.google.com"));
  });
});
