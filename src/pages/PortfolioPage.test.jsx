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
    vi.restoreAllMocks();
  });

  it("renders the professional document with every project selected", () => {
    renderWithProviders(<PortfolioPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Muhammad Zakie" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Pilih project" })
    ).toBeInTheDocument();
    expect(screen.getByText("16 dari 16 project dipilih")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Navigasi portofolio" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Rakitek" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Proyek Pribadi" })
    ).toBeInTheDocument();
    screen
      .getAllByRole("checkbox")
      .forEach((checkbox) => expect(checkbox).toBeChecked());
  }, 15000);

  it("toggles whole companies and personal projects", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Pilih semua project Rakitek" })
    );

    expect(
      screen.queryByRole("heading", { level: 3, name: "Rakitek" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).toBeInTheDocument();
    expect(window.location.search).toContain("projects=");
    expect(window.location.search).not.toContain("company");

    fireEvent.click(
      screen.getByRole("checkbox", { name: "Pilih semua proyek pribadi" })
    );

    expect(
      screen.queryByRole("heading", { level: 2, name: "Proyek Pribadi" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("11 dari 16 project dipilih")).toBeInTheDocument();
  });

  it("filters down to a single project and syncs the URL", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));

    expect(
      screen.getByText("Tidak ada project yang cocok dengan filter.")
    ).toBeInTheDocument();
    expect(screen.getByText("0 dari 16 project dipilih")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Unduh PDF versi Indonesia" })
    ).toBeDisabled();

    fireEvent.click(screen.getByRole("checkbox", { name: "Rakomsis v3.0" }));

    expect(
      screen.getByRole("heading", { level: 4, name: "Rakomsis v3.0" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 4, name: "Portal Rakomsis" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("1 dari 16 project dipilih")).toBeInTheDocument();
    expect(window.location.search).toBe("?projects=rakomsis-v3");
    expect(
      screen.getByRole("button", { name: "Unduh PDF versi Indonesia" })
    ).toBeEnabled();
  });

  it("restores the selected projects from the URL", () => {
    window.history.replaceState(null, "", "/portofolio?projects=rakomsis-v3");

    renderWithProviders(<PortfolioPage />);

    expect(
      screen.getByRole("heading", { level: 4, name: "Rakomsis v3.0" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Rakomsis v3.0" })
    ).toBeChecked();
  });

  it("selects every project again", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
    fireEvent.click(screen.getByRole("button", { name: "Pilih semua" }));

    expect(screen.getByText("16 dari 16 project dipilih")).toBeInTheDocument();
    expect(window.location.search).toBe("");
    screen
      .getAllByRole("checkbox")
      .forEach((checkbox) => expect(checkbox).toBeChecked());
  });

  it("builds the PDF from the selected projects", () => {
    vi.useFakeTimers();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    renderWithProviders(<PortfolioPage />);

    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Rakomsis v3.0" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Unduh PDF versi Indonesia" })
    );

    const printDocument = document.querySelector(".print-only");
    expect(printDocument).not.toBeNull();
    expect(printDocument).toHaveTextContent("Rakomsis v3.0");
    expect(printDocument).not.toHaveTextContent("Portal Rakomsis");
    expect(printDocument).not.toHaveTextContent("Hunayn Teknologi");
    expect(printDocument).toHaveTextContent("Ringkasan");
    expect(printDocument).not.toHaveTextContent("zakie.vercel.app/rakitek");

    const clickHereLinks = within(printDocument).getAllByRole("link", {
      name: "Klik di sini",
      hidden: true,
    });
    expect(clickHereLinks).toHaveLength(2);
    expect(clickHereLinks[0]).toHaveAttribute(
      "href",
      "https://zakie.vercel.app/rakitek"
    );
    expect(clickHereLinks[1]).toHaveAttribute(
      "href",
      "https://zakie.vercel.app/rakitek?project=rakomsis-v3"
    );

    const companySection = clickHereLinks[0].closest(".portfolio-doc-company");
    const companyDesc = within(companySection).getByText(
      /Ruang Kreasi Inovasi Teknologi \(Rakitek\)/i
    );
    const companyProjects = companySection.querySelector(
      ".portfolio-doc-projects"
    );
    expect(
      companyDesc.compareDocumentPosition(clickHereLinks[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      clickHereLinks[0].compareDocumentPosition(companyProjects) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    const projectArticle = clickHereLinks[1].closest(".portfolio-doc-project");
    const projectDesc = within(projectArticle).getByText(
      /Pengembangan ulang lengkap sistem manajemen bisnis/i
    );
    const projectTech = within(projectArticle).getByText("Tech:");
    expect(
      projectDesc.compareDocumentPosition(clickHereLinks[1]) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      clickHereLinks[1].compareDocumentPosition(projectTech) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();

    expect(
      within(printDocument).getByRole("link", {
        name: "https://zakie.vercel.app",
        hidden: true,
      })
    ).toHaveAttribute("href", "https://zakie.vercel.app");

    vi.runAllTimers();
    expect(printSpy).toHaveBeenCalled();
  });

  it("uses route links instead of Photos/Video/Files in PDF for personal projects", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "print").mockImplementation(() => {});

    renderWithProviders(<PortfolioPage />);

    fireEvent.click(screen.getByRole("button", { name: "Kosongkan" }));
    fireEvent.click(
      screen.getByRole("checkbox", { name: "E-Voting Blockchain" })
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Unduh PDF versi Indonesia" })
    );

    const printDocument = document.querySelector(".print-only");
    expect(printDocument).not.toBeNull();
    expect(
      within(printDocument).queryByRole("link", {
        name: "Photos",
        hidden: true,
      })
    ).not.toBeInTheDocument();
    expect(
      within(printDocument).queryByRole("link", {
        name: "Video",
        hidden: true,
      })
    ).not.toBeInTheDocument();
    expect(
      within(printDocument).queryByRole("link", {
        name: "Files",
        hidden: true,
      })
    ).not.toBeInTheDocument();
    expect(printDocument).not.toHaveTextContent("zakie.vercel.app/personal");
    const clickHereLinks = within(printDocument).getAllByRole("link", {
      name: "Klik di sini",
      hidden: true,
    });
    expect(clickHereLinks).toHaveLength(2);
    expect(clickHereLinks[0]).toHaveAttribute(
      "href",
      "https://zakie.vercel.app/personal"
    );
    expect(clickHereLinks[1]).toHaveAttribute(
      "href",
      "https://zakie.vercel.app/personal?project=personal-1"
    );

    vi.runAllTimers();
  });

  it("builds the PDF in the selected language", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "print").mockImplementation(() => {});

    renderWithProviders(<PortfolioPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Unduh PDF versi Inggris" })
    );

    const printDocument = document.querySelector(".print-only");
    expect(printDocument).not.toBeNull();
    expect(printDocument).toHaveTextContent("Summary");
    expect(printDocument).not.toHaveTextContent("Ringkasan");
    expect(
      within(printDocument).getAllByRole("link", {
        name: "Click here",
        hidden: true,
      }).length
    ).toBeGreaterThan(0);
    expect(
      within(printDocument).queryByRole("link", {
        name: "Klik di sini",
        hidden: true,
      })
    ).not.toBeInTheDocument();

    vi.runAllTimers();
  });

  it("collapses and expands company sections on screen", () => {
    renderWithProviders(<PortfolioPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Tutup bagian Hunayn Teknologi" })
    );

    expect(
      screen.queryByRole("heading", {
        level: 4,
        name: "Syirkah Web Application",
      })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Buka bagian Hunayn Teknologi" })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Buka bagian Hunayn Teknologi" })
    );

    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "Syirkah Web Application",
      })
    ).toBeInTheDocument();
  });
});
