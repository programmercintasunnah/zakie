import fs from "node:fs";
import path from "node:path";

const VIRTUAL_MODULE_ID = "virtual:project-images";
const RESOLVED_VIRTUAL_MODULE_ID = `\0${VIRTUAL_MODULE_ID}`;
const IMAGE_EXTENSIONS = new Set([
  ".webp",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".avif",
  ".svg",
]);

const naturalCompare = (a, b) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

const collectImagesRecursively = (dirPath, baseDir = dirPath) => {
  if (!fs.existsSync(dirPath)) return [];

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectImagesRecursively(fullPath, baseDir));
    } else if (
      entry.isFile() &&
      IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    ) {
      files.push(path.relative(baseDir, fullPath));
    }
  }

  return files.sort(naturalCompare);
};

export const scanProjectImages = (assetsRoot) => {
  const imageMap = {};
  if (!fs.existsSync(assetsRoot)) return imageMap;

  const companyDirs = fs
    .readdirSync(assetsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort(naturalCompare);

  for (const companyDir of companyDirs) {
    const companyPath = path.join(assetsRoot, companyDir);
    const projectDirs = fs
      .readdirSync(companyPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
      .map((entry) => entry.name)
      .sort(naturalCompare);

    for (const projectDir of projectDirs) {
      const projectPath = path.join(companyPath, projectDir);
      const relFiles = collectImagesRecursively(projectPath);
      if (relFiles.length === 0) continue;

      const key = `${companyDir}/${projectDir}`.toLowerCase();
      imageMap[key] = relFiles.map((relPath) => {
        const segments = [
          "assets",
          companyDir,
          projectDir,
          ...relPath.split(path.sep),
        ];
        return `/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`;
      });
    }
  }

  return imageMap;
};

export const projectImagesPlugin = (options = {}) => {
  let rootDir = options.root || process.cwd();

  const getAssetsRoot = () => path.join(rootDir, "public", "assets");

  return {
    name: "zakie-project-images",
    configResolved(config) {
      if (!options.root && config.root) {
        rootDir = config.root;
      }
    },
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return undefined;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const imageMap = scanProjectImages(getAssetsRoot());
        return `export default ${JSON.stringify(imageMap)};`;
      }
      return undefined;
    },
    configureServer(server) {
      const assetsRoot = path.resolve(getAssetsRoot());
      server.watcher.add(assetsRoot);

      const handleAssetChange = (filePath) => {
        const resolved = path.resolve(filePath);
        if (
          resolved !== assetsRoot &&
          !resolved.startsWith(`${assetsRoot}${path.sep}`)
        ) {
          return;
        }
        const mod = server.moduleGraph.getModuleById(
          RESOLVED_VIRTUAL_MODULE_ID
        );
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: "full-reload" });
        }
      };

      server.watcher.on("add", handleAssetChange);
      server.watcher.on("unlink", handleAssetChange);
      server.watcher.on("addDir", handleAssetChange);
      server.watcher.on("unlinkDir", handleAssetChange);
    },
  };
};
