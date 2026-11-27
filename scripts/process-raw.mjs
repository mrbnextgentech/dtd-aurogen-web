/**
 * Process content/raw-html into content/pages JSON + download CSS/JS assets.
 */
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { ORIGIN, SEED_PATHS } from "./urls.mjs";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RAW = path.join(ROOT, "content", "raw-html");
const PAGES = path.join(ROOT, "content", "pages");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, "content", "manifest.json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36";

const downloaded = new Set();
const pageIndex = [];

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  let p = pathname.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1 && !p.endsWith("/") && !path.extname(p)) p = `${p}/`;
  return p;
}

function pathToSlugKey(pathname) {
  const p = normalizePath(pathname);
  if (p === "/") return "index";
  return p.replace(/^\/|\/$/g, "").replace(/\//g, "__");
}

function absoluteUrl(href, base = ORIGIN) {
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
}

function isSameOrigin(url) {
  try {
    return new URL(url).origin === ORIGIN;
  } catch {
    return false;
  }
}

function rewriteHtmlUrls(html) {
  return html
    .replaceAll(`${ORIGIN}/wp-content/`, "/__remote_wp_content__/")
    .replaceAll("https://auregon.bravisthemes.com/wp-content/", "/__remote_wp_content__/")
    .replaceAll(ORIGIN, "")
    .replaceAll("https://auregon.bravisthemes.com", "")
    .replaceAll("http://auregon.bravisthemes.com", "")
    .replaceAll("/__remote_wp_content__/", `${ORIGIN}/wp-content/`);
}

function stripNoise($) {
  $(
    "#wpadminbar, .pxl-hidden-template, .skip-link, link[rel='https://api.w.org/'], link[rel='EditURI'], link[rel='wlwmanifest'], link[rel='alternate'][type='application/rss+xml'], meta[name='generator'], script[src*='wp-emoji'], script#wp-emoji-settings, style#wp-emoji-styles, link#wp-emoji-styles-css"
  ).remove();
  $(".demo-purchase, .tf-notice, .cd-top.purchase").remove();
}

async function downloadAsset(remoteUrl) {
  if (!remoteUrl || !isSameOrigin(remoteUrl)) return remoteUrl;
  if (/\/wp-admin|\/xmlrpc|admin-ajax/i.test(remoteUrl)) return remoteUrl;
  // Keep uploads remote for fidelity / bandwidth
  if (/\/wp-content\/uploads\//i.test(remoteUrl)) return remoteUrl;

  const localPath = new URL(remoteUrl).pathname;
  const diskPath = path.join(PUBLIC, localPath.replace(/^\//, ""));
  if (downloaded.has(remoteUrl)) return localPath;
  downloaded.add(remoteUrl);

  try {
    await fs.access(diskPath);
    return localPath;
  } catch {
    /* download */
  }

  await fs.mkdir(path.dirname(diskPath), { recursive: true });
  const tmpBase = path.join(os.tmpdir(), "auregon-assets");
  await fs.mkdir(tmpBase, { recursive: true });
  const tmpFile = path.join(tmpBase, `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      // Download to no-space temp path, then copy into project (spaced path safe)
      const bat = path.join(tmpBase, `dl-${attempt}.bat`);
      const batBody = `@echo off\r\ncurl.exe --http1.1 --ssl-no-revoke -sS -L -A "Mozilla/5.0" --retry 3 --retry-delay 1 --max-time 180 -o "${tmpFile}" -w "%%{http_code}" "${remoteUrl}"\r\n`;
      await fs.writeFile(bat, batBody);
      const { stdout } = await execFileAsync("cmd.exe", ["/c", bat], {
        encoding: "utf8",
        maxBuffer: 1024 * 1024,
      });
      const code = Number(String(stdout).trim().replace(/\D/g, "").slice(-3));
      if (code >= 400) throw new Error(`HTTP ${code}`);
      await fs.copyFile(tmpFile, diskPath);
      try {
        await fs.unlink(tmpFile);
      } catch {
        /* ignore */
      }
      return localPath;
    } catch (err) {
      if (attempt === 5) {
        console.warn(`  asset fail: ${remoteUrl} — ${err.message}`);
        try {
          await fs.unlink(diskPath);
        } catch {
          /* ignore */
        }
        // Fall back to remote URL so page still renders
        return remoteUrl;
      }
      await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  return remoteUrl;
}

async function processFile(rawFile, forcedPath) {
  const html = await fs.readFile(path.join(RAW, rawFile), "utf8");
  const $ = cheerio.load(html);
  stripNoise($);

  const title =
    $("title").first().text().trim() ||
    $('meta[property="og:title"]').attr("content") ||
    "Auregon";
  const bodyClass = $("body").attr("class") || "";
  const description =
    $('meta[name="description"]').attr("content") ||
    $('meta[property="og:description"]').attr("content") ||
    "";

  const stylesheets = [];
  $('link[rel="stylesheet"]').each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const abs = absoluteUrl(href);
    if (abs) stylesheets.push(abs);
  });

  const inlineStyles = [];
  $("head style").each((_, el) => {
    const css = $(el).html();
    if (css?.trim()) inlineStyles.push(css);
  });

  const scripts = [];
  $("script[src]").each((_, el) => {
    const src = $(el).attr("src");
    if (!src) return;
    if (/google-analytics|gtag|facebook|hotjar|tidio|cookieyes/i.test(src)) return;
    const abs = absoluteUrl(src);
    if (abs) scripts.push(abs);
  });

  const localSheets = [];
  for (const sheet of stylesheets) {
    localSheets.push(isSameOrigin(sheet) ? await downloadAsset(sheet) : sheet);
  }
  const localScripts = [];
  for (const src of scripts) {
    localScripts.push(isSameOrigin(src) ? await downloadAsset(src) : src);
  }

  const bodyEl = $("body");
  // Ensure media under uploads stays absolute to live origin for pixel fidelity
  bodyEl.find("img,source,video,audio").each((_, el) => {
    for (const attr of ["src", "data-src", "data-lazy-src", "poster"]) {
      const val = $(el).attr(attr);
      if (!val || val.startsWith("data:") || val.startsWith("#")) continue;
      const abs = absoluteUrl(val);
      if (abs && isSameOrigin(abs) && /\/wp-content\/uploads\//i.test(abs)) {
        $(el).attr(attr, abs);
      }
    }
  });
  bodyEl.find("[srcset]").each((_, el) => {
    const srcset = $(el).attr("srcset");
    if (!srcset) return;
    const rewritten = srcset.split(",").map((chunk) => {
      const bits = chunk.trim().split(/\s+/);
      const abs = absoluteUrl(bits[0]);
      if (abs && isSameOrigin(abs) && /\/wp-content\/uploads\//i.test(abs)) {
        return [abs, ...bits.slice(1)].join(" ");
      }
      return chunk.trim();
    });
    $(el).attr("srcset", rewritten.join(", "));
  });

  let bodyHtml = rewriteHtmlUrls(bodyEl.html() || "");
  const cleanedInline = inlineStyles.map((css) => rewriteHtmlUrls(css));

  let finalPath = forcedPath;
  if (!finalPath) {
    const key = rawFile.replace(/\.html$/, "");
    if (key === "index") finalPath = "/";
    else if (key.startsWith("this-page-should-404")) finalPath = "/404/";
    else finalPath = normalizePath(`/${key.replace(/__/g, "/")}/`);
  }
  const slug = pathToSlugKey(finalPath);

  const out = {
    path: finalPath,
    sourceUrl: `${ORIGIN}${finalPath === "/" ? "/" : finalPath}`,
    finalUrl: `${ORIGIN}${finalPath === "/" ? "/" : finalPath}`,
    title,
    description,
    bodyClass,
    stylesheets: localSheets,
    inlineStyles: cleanedInline,
    scripts: localScripts,
    bodyHtml,
    mirroredAt: new Date().toISOString(),
  };

  await fs.mkdir(PAGES, { recursive: true });
  await fs.writeFile(path.join(PAGES, `${slug}.json`), JSON.stringify(out));
  pageIndex.push({ path: finalPath, slug, title, file: `${slug}.json` });
  console.log(`processed ${slug}.json`);
}

async function main() {
  await fs.mkdir(PAGES, { recursive: true });
  const files = (await fs.readdir(RAW)).filter((f) => f.endsWith(".html"));

  const map = new Map();
  for (const p of SEED_PATHS) {
    const key =
      p === "/"
        ? "index"
        : p.replace(/^\/|\/$/g, "").replace(/\//g, "__");
    map.set(`${key}.html`, normalizePath(p));
  }
  map.set("this-page-should-404-xyz-auregon-mirror.html", "/404/");

  for (const f of files) {
    try {
      await processFile(f, map.get(f));
    } catch (err) {
      console.error(`process fail ${f}: ${err.message}`);
    }
  }

  await fs.writeFile(
    MANIFEST,
    JSON.stringify(
      {
        origin: ORIGIN,
        count: pageIndex.length,
        pages: pageIndex.sort((a, b) => a.path.localeCompare(b.path)),
        mirroredAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  console.log(`Done. ${pageIndex.length} pages`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
