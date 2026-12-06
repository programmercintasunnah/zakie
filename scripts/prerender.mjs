import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const indexPath = path.join(root, "dist", "index.html");

process.env.NODE_ENV = "production";

const routes = [
  {
    path: "/",
    outFile: indexPath,
  },
  {
    path: "/portofolio",
    outFile: path.join(root, "dist", "portofolio", "index.html"),
    title: "Portofolio Lengkap — Muhammad Zakie",
  },
  {
    path: "/portfolio",
    outFile: path.join(root, "dist", "portfolio", "index.html"),
    title: "Full Portfolio — Muhammad Zakie",
  },
  {
    path: "/hunayn",
    outFile: path.join(root, "dist", "hunayn", "index.html"),
    title: "Hunayn Teknologi — Muhammad Zakie",
  },
  {
    path: "/rakitek",
    outFile: path.join(root, "dist", "rakitek", "index.html"),
    title: "Rakitek — Muhammad Zakie",
  },
  {
    path: "/pragma",
    outFile: path.join(root, "dist", "pragma", "index.html"),
    title: "Pragma Informatika — Muhammad Zakie",
  },
  {
    path: "/ibnu-masud",
    outFile: path.join(root, "dist", "ibnu-masud", "index.html"),
    title: "PPS Ibnu Mas'ud — Muhammad Zakie",
  },
  {
    path: "/personal",
    outFile: path.join(root, "dist", "personal", "index.html"),
    title: "Proyek Pribadi — Muhammad Zakie",
  },
];

const replaceTitle = (template, title) => {
  if (!title) return template;
  return template.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
};

const stripUnusedHomePreload = (html, routePath) => {
  if (routePath === "/") return html;
  return html.replace(
    /\s*<link\b(?=[^>]*rel=["']preload["'])(?=[^>]*href=["']\/assets\/zakie-circle\.webp["'])[^>]*\/?>/gi,
    ""
  );
};

const server = await createServer({
  root,
  appType: "custom",
  logLevel: "warn",
  server: { middlewareMode: true },
});

try {
  const template = await readFile(indexPath, "utf8");
  const marker = '<div id="root"></div>';

  if (!template.includes(marker)) {
    throw new Error(`Root marker not found in ${indexPath}`);
  }

  const { render } = await server.ssrLoadModule("/src/entry-server.jsx");

  for (const route of routes) {
    const appHtml = render(route.path);
    const output = stripUnusedHomePreload(
      replaceTitle(template, route.title),
      route.path
    ).replace(marker, `<div id="root">${appHtml}</div>`);

    await mkdir(path.dirname(route.outFile), { recursive: true });
    await writeFile(route.outFile, output);
    console.log(
      `Prerendered ${route.path} -> ${path.relative(root, route.outFile)} (${(
        output.length / 1024
      ).toFixed(1)} kB)`
    );
  }
} finally {
  await server.close();
}
