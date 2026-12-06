import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { scanProjectImages } from "../../scripts/projectImagesPlugin.mjs";
import {
  buildPortfolioData,
  getFolderProjectImages,
  normalizeScreenshots,
} from "./portfolioData";

const tempDirs = [];

const createTempAssetsDir = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zakie-assets-"));
  tempDirs.push(dir);
  return dir;
};

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe("scanProjectImages", () => {
  it("scans company/project folders, ignores top-level logos, and sorts naturally", () => {
    const assetsDir = createTempAssetsDir();
    fs.writeFileSync(path.join(assetsDir, "hunayn-logo.webp"), "");

    const syirkahDir = path.join(assetsDir, "hunayn", "syirkah");
    fs.mkdirSync(syirkahDir, { recursive: true });
    fs.writeFileSync(path.join(syirkahDir, "10.webp"), "");
    fs.writeFileSync(path.join(syirkahDir, "2.png"), "");
    fs.writeFileSync(path.join(syirkahDir, "1.jpg"), "");
    fs.writeFileSync(path.join(syirkahDir, "notes.txt"), "");

    expect(scanProjectImages(assetsDir)).toEqual({
      "hunayn/syirkah": [
        "/assets/hunayn/syirkah/1.jpg",
        "/assets/hunayn/syirkah/2.png",
        "/assets/hunayn/syirkah/10.webp",
      ],
    });
  });
});

describe("portfolioData folder image resolution", () => {
  it("loads all folder images for Syirkah Web Application from public/assets/hunayn/syirkah-app", () => {
    const data = buildPortfolioData("id");
    const hunayn = data.experiences.find((item) => item.slug === "hunayn");
    const syirkah = hunayn.projects.find((item) => item.id === "syirkah-app");
    const folderFiles = fs
      .readdirSync(path.resolve("public/assets/hunayn/syirkah-app"), {
        withFileTypes: true,
      })
      .filter((entry) => entry.isFile())
      .map((entry) => `/assets/hunayn/syirkah-app/${entry.name}`)
      .sort((a, b) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
      );

    expect(syirkah.screenshots.length).toBeGreaterThanOrEqual(3);
    expect(syirkah.screenshots).toEqual(folderFiles);
    expect(syirkah.screenshot).toBe(folderFiles[0]);
  });

  it("loads personal and ibnu-masud images from their respective folders", () => {
    const data = buildPortfolioData("id");
    const ibnu = data.experiences.find((item) => item.slug === "ibnu-masud");
    const presence = ibnu.projects.find((item) => item.id === "presence-app");
    const personal1 = data.personalProjects.find(
      (item) => item.id === "personal-1"
    );

    expect(presence.screenshots).toEqual([
      "/assets/ibnu-masud/presence-app/kp-app.webp",
    ]);
    expect(personal1.screenshots).toEqual([
      "/assets/personal/personal-1/ta-app.webp",
    ]);
  });

  it("supports custom imageFolder and slugified project name fallback", () => {
    const mockMap = {
      "hunayn/syirkah": [
        "/assets/hunayn/syirkah/a.webp",
        "/assets/hunayn/syirkah/b.webp",
      ],
      "rakitek/portal-rakomsis": ["/assets/rakitek/portal-rakomsis/home.webp"],
    };

    expect(
      getFolderProjectImages(
        { id: "syirkah-app", name: "Syirkah", imageFolder: "syirkah" },
        { slug: "hunayn" },
        mockMap
      )
    ).toEqual([
      "/assets/hunayn/syirkah/a.webp",
      "/assets/hunayn/syirkah/b.webp",
    ]);

    expect(
      normalizeScreenshots(
        { id: "rakomsis-portal", name: "Portal Rakomsis" },
        { slug: "rakitek" },
        mockMap
      )
    ).toEqual(["/assets/rakitek/portal-rakomsis/home.webp"]);
  });
});
