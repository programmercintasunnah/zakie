import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Portfolio from "./Portfolio";
import { renderWithProviders } from "../test/renderWithProviders";

describe("Portfolio", () => {
  it("shows the companies and the first company projects", () => {
    renderWithProviders(<Portfolio />);

    expect(
      screen.getByRole("tab", { name: "Pengalaman Kerja", selected: true })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Hunayn Teknologi" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
    expect(screen.getByText(/perusahaan konsultan IT/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Detail" })).toHaveAttribute(
      "href",
      "/hunayn"
    );
    expect(
      screen.queryByRole("link", { name: "Photos" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Files" })
    ).not.toBeInTheDocument();

    const firstProject = screen.getAllByRole("article")[0];
    expect(
      within(firstProject).getByRole("link", { name: "Buka Halaman" })
    ).toHaveAttribute("href", "/hunayn?project=syirkah-app");
    expect(
      within(firstProject).getByRole("region", {
        name: /Galeri screenshot Syirkah Web Application/,
      })
    ).toBeInTheDocument();
  });

  it("switches the active company", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Portfolio />);

    await user.click(screen.getByRole("button", { name: /Rakitek/ }));

    expect(
      screen.getByRole("heading", { level: 3, name: "Rakitek" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/coworking space, serviced office/)
    ).toBeInTheDocument();
  });

  it("opens and closes a project modal", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Portfolio />);

    const firstProject = screen.getAllByRole("article")[0];
    await user.click(
      within(firstProject).getByRole("button", { name: "Lihat Detail" })
    );

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Deskripsi" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
  });

  it("shows skills and personal projects tabs", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Portfolio />);

    await user.click(screen.getByRole("tab", { name: "Skills" }));
    expect(
      screen.getByRole("heading", { name: "Backend" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Proyek Pribadi" }));
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);

    const personalProject = screen.getAllByRole("article")[0];
    await user.click(
      within(personalProject).getByRole("button", { name: "Lihat Detail" })
    );

    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("tab", { name: "Gambar", selected: true })
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole("tab", { name: "Video" }));
    expect(
      within(dialog).getByTitle("Video Demo E-Voting Blockchain")
    ).toHaveAttribute(
      "src",
      "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/preview"
    );
  });

  it("supports keyboard navigation between tabs", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Portfolio />);

    const workTab = screen.getByRole("tab", { name: "Pengalaman Kerja" });
    workTab.focus();

    await user.keyboard("{ArrowRight}");

    expect(
      screen.getByRole("tab", { name: "Skills", selected: true })
    ).toHaveFocus();
  });

  it("places full portfolio link and PDF download buttons above summary cards", () => {
    renderWithProviders(<Portfolio />);

    const fullPortfolioLink = screen.getByRole("link", {
      name: "Lihat Portofolio Lengkap",
    });
    const pdfButton = screen.getByRole("button", {
      name: "Unduh PDF versi Indonesia",
    });
    const summaryLabel = screen.getByText("Tahun pengalaman");

    expect(
      fullPortfolioLink.compareDocumentPosition(summaryLabel) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      pdfButton.compareDocumentPosition(summaryLabel) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
