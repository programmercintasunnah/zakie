import { describe, expect, it } from "vitest";
import { getVideoEmbed } from "./videoEmbed";

describe("getVideoEmbed", () => {
  it("builds a YouTube embed URL from a watch link", () => {
    expect(
      getVideoEmbed(
        "https://www.youtube.com/watch?v=Y0H0mE7x_TQ&list=PLGwA21JLpwoMtXpnQHnhv0kasbL2tXWlt&index=21"
      )
    ).toEqual({
      provider: "youtube",
      embedUrl: "https://www.youtube-nocookie.com/embed/Y0H0mE7x_TQ",
    });
  });

  it("supports youtu.be, shorts, and embed links", () => {
    const expected = {
      provider: "youtube",
      embedUrl: "https://www.youtube-nocookie.com/embed/Y0H0mE7x_TQ",
    };

    expect(getVideoEmbed("https://youtu.be/Y0H0mE7x_TQ")).toEqual(expected);
    expect(getVideoEmbed("https://www.youtube.com/shorts/Y0H0mE7x_TQ")).toEqual(
      expected
    );
    expect(getVideoEmbed("https://www.youtube.com/embed/Y0H0mE7x_TQ")).toEqual(
      expected
    );
  });

  it("converts a Google Drive file link to a preview embed", () => {
    expect(
      getVideoEmbed(
        "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/view?usp=share_link"
      )
    ).toEqual({
      provider: "drive",
      embedUrl:
        "https://drive.google.com/file/d/1YnWmXpUCLXGvckNcPK6kS79mYmT_gnWw/preview",
    });
  });

  it("returns null for empty or unsupported links", () => {
    expect(getVideoEmbed("")).toBeNull();
    expect(getVideoEmbed(null)).toBeNull();
    expect(getVideoEmbed("https://example.com/video")).toBeNull();
    expect(getVideoEmbed("https://www.youtube.com/")).toBeNull();
  });
});
