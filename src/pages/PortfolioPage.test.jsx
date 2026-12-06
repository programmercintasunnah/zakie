import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PortfolioPage from "./PortfolioPage";
import { renderWithProviders } from "../test/renderWithProviders";

const resetLocation = () => {
  window.history.replaceState(null, "", "/portofolio");
};

describe("PortfolioPage", () => {
  beforeEach(() => {
    resetLocation();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the professional document with all project filters", () => {
    renderWithProviders(<PortfolioPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Muhammad Zakie" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Sumber")).toBeInTheDocument();
    expect(screen.getByLabelText("Project")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Rakitek" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Proyek Pribadi" })
    ).toBeInTheDocument();
  });

  it("filters projects by company and by personal source", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.change(screen.getByLabelText("Sumber"), {
      target: { value: "company-3" },
    });

    expect(
      screen.getByRole("heading", { level: 3, name: "Rakitek" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 2, name: "Proyek Pribadi" })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Sumber"), {
      target: { value: "personal" },
    });

    expect(
      screen.getByRole("heading", { level: 2, name: "Proyek Pribadi" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Darsal App" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Rakitek" })
    ).not.toBeInTheDocument();
  });

  it("filters down to a single project and syncs the URL", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.change(screen.getByLabelText("Project"), {
      target: { value: "rakomsis-v3" },
    });

    expect(
      screen.getByRole("heading", { level: 4, name: "Rakomsis v3.0" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 4, name: "Portal Rakomsis" })
    ).not.toBeInTheDocument();
    expect(window.location.search).toContain("project=rakomsis-v3");
    expect(window.location.search).toContain("source=company-3");
  });

  it("opens the print-only document in the selected language", () => {
    vi.useFakeTimers();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    renderWithProviders(<PortfolioPage />);

    const pdfControls = screen.getByText("Download PDF").closest("div");
    fireEvent.click(
      within(pdfControls).getByRole("button", { name: "PDF Indonesia" })
    );

    expect(document.querySelector(".print-only")).not.toBeNull();
    expect(document.querySelector(".print-only")).toHaveTextContent(
      "Ringkasan"
    );

    vi.runAllTimers();
    expect(printSpy).toHaveBeenCalled();
  });
});
