import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import CompanyPortfolioPage from "./CompanyPortfolioPage";
import { renderWithProviders } from "../test/renderWithProviders";

describe("CompanyPortfolioPage", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/hunayn");
  });

  it("renders company summary, documentation links, and projects", () => {
    renderWithProviders(<CompanyPortfolioPage slug="hunayn" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Hunayn Teknologi" })
    ).toBeInTheDocument();
    expect(screen.getByText(/perusahaan konsultan IT/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Photos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Files" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Syirkah Web Application",
      })
    ).toBeInTheDocument();
  });

  it("renders the focused project from ?project= query parameter", () => {
    window.history.replaceState(null, "", "/hunayn?project=syirkah-backend");
    renderWithProviders(<CompanyPortfolioPage slug="hunayn" />);

    const detailHeading = screen.getByRole("heading", {
      level: 2,
      name: "Syirkah Backend API",
    });
    expect(detailHeading).toBeInTheDocument();

    const detailSection = detailHeading.closest("section");
    expect(
      within(detailSection).getByText("Fitur Utama")
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Tutup fokus project" })
    );
    expect(window.location.search).toBe("");
  });

  it("focuses a project when clicking Lihat Detail on the company page", () => {
    renderWithProviders(<CompanyPortfolioPage slug="hunayn" />);

    const detailLinks = screen.getAllByRole("link", { name: "Lihat Detail" });
    fireEvent.click(detailLinks[0]);

    expect(window.location.search).toBe("?project=syirkah-app");
    expect(
      screen.getByRole("heading", { level: 2, name: "Syirkah Web Application" })
    ).toBeInTheDocument();
  });

  it("renders personal projects route and focuses a personal project", () => {
    window.history.replaceState(null, "", "/personal?project=personal-1");
    renderWithProviders(<CompanyPortfolioPage slug="personal" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Proyek Pribadi" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "E-Voting Blockchain" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Video" })).toBeInTheDocument();
  });
});
