import fs from "node:fs";
import path from "node:path";

export type MirroredPage = {
  path: string;
  sourceUrl: string;
  finalUrl: string;
  title: string;
  description: string;
  bodyClass: string;
  stylesheets: string[];
  inlineStyles: string[];
  scripts: string[];
  bodyHtml: string;
  mirroredAt: string;
};

export type Manifest = {
  origin: string;
  count: number;
  pages: { path: string; slug: string; title: string; file: string }[];
  mirroredAt: string;
};

const contentRoot = path.join(process.cwd(), "content");

export function pathToSlugKey(pathname: string): string {
  const p = normalizePath(pathname);
  if (p === "/") return "index";
  return p.replace(/^\/|\/$/g, "").replace(/\//g, "__");
}

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  let p = pathname.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1 && !p.endsWith("/") && !path.extname(p)) p = `${p}/`;
  return p;
}

export function getManifest(): Manifest | null {
  const file = path.join(contentRoot, "manifest.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as Manifest;
}

export function getPageByPath(pathname: string): MirroredPage | null {
  const slug = pathToSlugKey(normalizePath(pathname));
  const file = path.join(contentRoot, "pages", `${slug}.json`);
  if (!fs.existsSync(file)) {
    // try without trailing slash variants
    const alt = pathToSlugKey(pathname.replace(/\/$/, "") || "/");
    const altFile = path.join(contentRoot, "pages", `${alt}.json`);
    if (!fs.existsSync(altFile)) return null;
    return JSON.parse(fs.readFileSync(altFile, "utf8")) as MirroredPage;
  }
  return JSON.parse(fs.readFileSync(file, "utf8")) as MirroredPage;
}

export function getAllPagePaths(): string[] {
  const manifest = getManifest();
  if (manifest?.pages?.length) return manifest.pages.map((p) => p.path);
  const dir = path.join(contentRoot, "pages");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const data = JSON.parse(
        fs.readFileSync(path.join(dir, f), "utf8")
      ) as MirroredPage;
      return data.path;
    });
}
