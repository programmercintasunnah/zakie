import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectMediaTabs from "./ProjectMediaTabs";
import { renderWithProviders } from "../test/renderWithProviders";

const multiImageYoutubeProject = {
  id: "demo-yt",
  name: "Demo YouTube App",
  screenshot: "/assets/kp-app.webp",
  screenshots: ["/assets/kp-app.webp", "/assets/darsal-app.webp"],
  videoLink:
    "https://www.youtube.com/watch?v=OCB_eXbcEJc&list=PLGwA21JLpwoMtXpnQHnhv0kasbL2tXWlt&index=12",
};

const driveProject = {
  id: "demo-drive",
  name: "Demo Drive App",
  screenshot: "/assets/ta-app.webp",
  videoLink:
    "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/view?usp=share_link",
};

describe("ProjectMediaTabs", () => {
  it("defaults to Gambar tab with multi-image carousel and switches to YouTube video tab", () => {
    renderWithProviders(
      <ProjectMediaTabs project={multiImageYoutubeProject} />
    );

    const imagesTab = screen.getByRole("tab", { name: "Gambar" });
    const videoTab = screen.getByRole("tab", { name: "Video" });

    expect(imagesTab).toHaveAttribute("aria-selected", "true");
    expect(videoTab).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(
      screen.queryByTitle("Video Demo Demo YouTube App")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gambar berikutnya" }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    fireEvent.click(videoTab);

    expect(videoTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTitle("Video Demo Demo YouTube App")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/OCB_eXbcEJc"
    );
    expect(
      screen.getByRole("link", { name: "Buka di tab baru" })
    ).toHaveAttribute("href", multiImageYoutubeProject.videoLink);
  });

  it("embeds Google Drive video when switching to Video tab", () => {
    renderWithProviders(<ProjectMediaTabs project={driveProject} />);

    fireEvent.click(screen.getByRole("tab", { name: "Video" }));

    expect(screen.getByTitle("Video Demo Demo Drive App")).toHaveAttribute(
      "src",
      "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/preview"
    );
  });

  it("supports keyboard navigation between Gambar and Video tabs", () => {
    renderWithProviders(<ProjectMediaTabs project={driveProject} />);

    const imagesTab = screen.getByRole("tab", { name: "Gambar" });
    imagesTab.focus();
    fireEvent.keyDown(imagesTab, { key: "ArrowRight" });

    const videoTab = screen.getByRole("tab", { name: "Video" });
    expect(videoTab).toHaveAttribute("aria-selected", "true");
    expect(videoTab).toHaveFocus();
  });

  it("resets back to Gambar tab when switching to another project", () => {
    const { rerender } = renderWithProviders(
      <ProjectMediaTabs project={multiImageYoutubeProject} />
    );

    fireEvent.click(screen.getByRole("tab", { name: "Video" }));
    expect(screen.getByRole("tab", { name: "Video" })).toHaveAttribute(
      "aria-selected",
      "true"
    );

    rerender(<ProjectMediaTabs project={driveProject} />);
    expect(screen.getByRole("tab", { name: "Gambar" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("renders only the image carousel without tabs when project has no video", () => {
    renderWithProviders(
      <ProjectMediaTabs
        project={{
          id: "img-only",
          name: "Images Only",
          screenshots: ["/a.webp", "/b.webp"],
        }}
      />
    );

    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
  });

  it("renders only the video section without tabs when project has no images", () => {
    renderWithProviders(
      <ProjectMediaTabs
        project={{
          id: "vid-only",
          name: "Video Only",
          videoLink: "https://youtu.be/OCB_eXbcEJc",
        }}
      />
    );

    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Putar video" })
    ).toBeInTheDocument();
  });
});
