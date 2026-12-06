import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectImageCarousel from "./ProjectImageCarousel";
import { renderWithProviders } from "../test/renderWithProviders";

const multiImageProject = {
  id: "syirkah-app",
  name: "Syirkah Web Application",
  screenshot: "/assets/dashboard-syirkah.webp",
  screenshots: [
    "/assets/dashboard-syirkah.webp",
    "/assets/syirkah-web.webp",
    "/assets/web-mumtazah.webp",
  ],
};

describe("ProjectImageCarousel", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("auto-slides through multiple screenshots and pauses on hover", () => {
    vi.useFakeTimers();
    renderWithProviders(
      <ProjectImageCarousel
        project={multiImageProject}
        autoPlayInterval={3000}
      />
    );

    const carousel = screen.getByRole("region", {
      name: "Galeri screenshot Syirkah Web Application",
    });
    expect(screen.getByText("1 / 3")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    fireEvent.mouseEnter(carousel);
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    fireEvent.mouseLeave(carousel);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
  });

  it("supports manual next, previous, and dot controls", () => {
    renderWithProviders(<ProjectImageCarousel project={multiImageProject} />);

    fireEvent.click(screen.getByRole("button", { name: "Gambar berikutnya" }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Lihat gambar 3" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gambar sebelumnya" }));
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
  });
});
