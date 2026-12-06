import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProjectVideoEmbed from "./ProjectVideoEmbed";
import { renderWithProviders } from "../test/renderWithProviders";

const youtubeProject = {
  id: "personal-2",
  name: "Darsal App",
  videoLink:
    "https://www.youtube.com/watch?v=Y0H0mE7x_TQ&list=PLGwA21JLpwoMtXpnQHnhv0kasbL2tXWlt&index=21",
};

const driveProject = {
  id: "personal-1",
  name: "E-Voting Blockchain",
  videoLink:
    "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/view?usp=share_link",
};

describe("ProjectVideoEmbed", () => {
  it("renders nothing when the project has no embeddable video", () => {
    const { container } = renderWithProviders(
      <ProjectVideoEmbed project={{ id: "x", name: "No Video" }} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("loads the YouTube iframe inline only after clicking play", () => {
    renderWithProviders(<ProjectVideoEmbed project={youtubeProject} />);

    expect(
      screen.queryByTitle("Video Demo Darsal App")
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Putar video" }));

    const iframe = screen.getByTitle("Video Demo Darsal App");
    expect(iframe).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/Y0H0mE7x_TQ"
    );

    fireEvent.click(screen.getByRole("button", { name: "Sembunyikan video" }));
    expect(
      screen.queryByTitle("Video Demo Darsal App")
    ).not.toBeInTheDocument();
  });

  it("embeds Google Drive videos using the preview URL", () => {
    renderWithProviders(<ProjectVideoEmbed project={driveProject} />);

    fireEvent.click(screen.getByRole("button", { name: "Putar video" }));

    expect(screen.getByTitle("Video Demo E-Voting Blockchain")).toHaveAttribute(
      "src",
      "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/preview"
    );
  });
});
