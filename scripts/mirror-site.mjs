/**
 * Mirrors auregon.bravisthemes.com into content/pages + public/wp-content.
 * Only stores HTML/assets fetched from the live demo — does not invent copy or layout.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import { ORIGIN, SEED_PATHS, SITEMAP_INDEXES } from "./urls.mjs";
import { curlGetText, curlDownload } from "./http.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PAGES_DIR = path.join(ROOT, "content", "pages");
const PUBLIC_DIR = path.join(ROOT, "public");
const MANIFEST_PATH = path.join(ROOT, "content", "manifest.json");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const downloaded = new Set();
const pageIndex = [];

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  let p = pathname.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.length > 1 && !p.endsWith("/")) {
    // keep file-like paths as-is; WordPress pages use trailing slash
    if (!path.extname(p)) p = `${p}/`;
  }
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

function toLocalPublicPath(remoteUrl) {
  const u = new URL(remoteUrl);
  return u.pathname; // e.g. /wp-content/uploads/...
}

async function ensureDirFor(filePath) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

async function fetchText(url) {
  return curlGetText(url);
}

async function downloadAsset(remoteUrl) {
  if (!remoteUrl || !isSameOrigin(remoteUrl)) return remoteUrl;
  // Skip PHP endpoints / admin
  if (/\/wp-admin|\/xmlrpc|admin-ajax/i.test(remoteUrl)) return remoteUrl;

  const localPath = toLocalPublicPath(remoteUrl);
  const diskPath = path.join(PUBLIC_DIR, localPath.replace(/^\//, ""));

  if (downloaded.has(remoteUrl)) return localPath;
  downloaded.add(remoteUrl);

  try {
    await fs.access(diskPath);
    return localPath;
  } catch {
    /* need download */
  }

  try {
    await curlDownload(remoteUrl, diskPath);
    return localPath;
  } catch (err) {
    console.warn(`  asset error: ${remoteUrl} — ${err.message}`);
    return remoteUrl;
  }
}

function rewriteHtmlUrls(html) {
  // Keep media on the live origin for fidelity; rewrite navigational links to local paths.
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

  // Remove purchase/demo chrome that is not part of the theme pages themselves when present
  $(".demo-purchase, .tf-notice, .cd-top.purchase").remove();
}

async function collectSitemapUrls() {
  const found = new Set(SEED_PATHS.map(normalizePath));

  for (const sm of SITEMAP_INDEXES) {
    try {
      const { html } = await fetchText(sm);
      const locs = [...html.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((m) => m[1].trim());
      for (const loc of locs) {
        if (!isSameOrigin(loc)) continue;
        const u = new URL(loc);
        // nested sitemap
        if (u.pathname.includes("wp-sitemap") && u.pathname.endsWith(".xml")) {
          try {
            const nested = await fetchText(loc);
            const nestedLocs = [...nested.html.matchAll(/<loc>([^<]+)<\/loc>/gi)].map(
              (m) => m[1].trim()
            );
            for (const nl of nestedLocs) {
              if (isSameOrigin(nl)) found.add(normalizePath(new URL(nl).pathname));
            }
          } catch (e) {
            console.warn(`sitemap nested fail ${loc}: ${e.message}`);
          }
          continue;
        }
        found.add(normalizePath(u.pathname));
      }
      console.log(`sitemap ok: ${sm} (+${locs.length})`);
    } catch (e) {
      console.warn(`sitemap skip ${sm}: ${e.message}`);
    }
  }

  return [...found];
}

async function mirrorPage(pathname) {
  const url = `${ORIGIN}${pathname === "/" ? "/" : pathname}`;
  console.log(`page: ${url}`);

  const { html, finalUrl } = await fetchText(url);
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

  // Collect stylesheet links + inline styles from head
  const stylesheets = [];
  const inlineStyles = [];

  $('link[rel="stylesheet"]').each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    const abs = absoluteUrl(href, finalUrl);
    if (abs) stylesheets.push(abs);
  });

  $("head style").each((_, el) => {
    const css = $(el).html();
    if (css && css.trim()) inlineStyles.push(css);
  });

  // Scripts (src only — keep order; skip admin/analytics noise)
  const scripts = [];
  $("script[src]").each((_, el) => {
    const src = $(el).attr("src");
    if (!src) return;
    if (/google-analytics|gtag|facebook|hotjar|tidio|cookieyes/i.test(src)) return;
    const abs = absoluteUrl(src, finalUrl);
    if (abs) scripts.push(abs);
  });

  // Download same-origin stylesheets
  const localSheets = [];
  for (const sheet of stylesheets) {
    if (isSameOrigin(sheet)) {
      localSheets.push(await downloadAsset(sheet));
    } else {
      localSheets.push(sheet); // fonts.googleapis etc.
    }
  }

  // Download same-origin scripts used for interactivity
  const localScripts = [];
  for (const src of scripts) {
    if (isSameOrigin(src)) {
      localScripts.push(await downloadAsset(src));
    } else {
      localScripts.push(src);
    }
  }

  // Absolute-ize same-origin media so rewrite can preserve live upload URLs.
  const bodyEl = $("body");
  bodyEl.find("img,source,video,audio,use").each((_, el) => {
    for (const attr of ["src", "data-src", "data-lazy-src", "poster", "href"]) {
      const val = $(el).attr(attr);
      if (!val || val.startsWith("data:") || val.startsWith("#")) continue;
      const abs = absoluteUrl(val, finalUrl);
      if (abs && isSameOrigin(abs) && /\/wp-content\//i.test(abs)) {
        $(el).attr(attr, abs);
      }
    }
  });
  bodyEl.find("[srcset]").each((_, el) => {
    const srcset = $(el).attr("srcset");
    if (!srcset) return;
    const rewritten = srcset.split(",").map((chunk) => {
      const bits = chunk.trim().split(/\s+/);
      const abs = absoluteUrl(bits[0], finalUrl);
      if (abs && isSameOrigin(abs) && /\/wp-content\//i.test(abs)) {
        return [abs, ...bits.slice(1)].join(" ");
      }
      return chunk.trim();
    });
    $(el).attr("srcset", rewritten.join(", "));
  });
  bodyEl.find("[style]").each((_, el) => {
    let style = $(el).attr("style") || "";
    style = style.replace(/url\((['"]?)(\/wp-content\/[^)'"]+)\1\)/gi, (_m, q, p) => {
      return `url(${q || ""}${ORIGIN}${p}${q || ""})`;
    });
    $(el).attr("style", style);
  });

  // Download only CSS/JS that are theme/plugin assets under wp-content (already handled above).
  // Page <a href> stay root-relative after rewrite for Next.js routing.

  let bodyHtml = bodyEl.html() || "";
  bodyHtml = rewriteHtmlUrls(bodyHtml);

  const cleanedInline = inlineStyles.map((css) => rewriteHtmlUrls(css));

  // Download url() references inside downloaded CSS files is heavy; leave absolute
  // references rewritten to root-relative where possible after download.

  const finalPath = normalizePath(new URL(finalUrl).pathname);
  const slug = pathToSlugKey(finalPath);
  const out = {
    path: finalPath,
    sourceUrl: url,
    finalUrl,
    title,
    description,
    bodyClass,
    stylesheets: localSheets.map((s) =>
      typeof s === "string" && s.startsWith("http") ? s : s
    ),
    inlineStyles: cleanedInline,
    scripts: localScripts,
    bodyHtml,
    mirroredAt: new Date().toISOString(),
  };

  await fs.mkdir(PAGES_DIR, { recursive: true });
  await fs.writeFile(path.join(PAGES_DIR, `${slug}.json`), JSON.stringify(out));
  pageIndex.push({ path: finalPath, slug, title, file: `${slug}.json` });
  console.log(`  saved ${slug}.json`);
}

async function main() {
  await fs.mkdir(PAGES_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_DIR, { recursive: true });

  // Seeds are the verified inventory; sitemaps are optional (often flaky on Windows schannel).
  let paths = SEED_PATHS.map(normalizePath);
  if (process.env.AUREGON_SITEMAPS === "1") {
    paths = await collectSitemapUrls();
  }
  console.log(`Total unique paths: ${paths.length}`);

  const unique = [...new Set(paths)];

  for (const p of unique) {
    // Skip feed/attachment noise
    if (/\/feed\/?$|\/attachment\/|\/wp-json/i.test(p)) continue;
    try {
      await mirrorPage(p);
      await new Promise((r) => setTimeout(r, 400));
    } catch (err) {
      console.error(`FAIL ${p}: ${err.message}`);
    }
  }

  // Capture theme 404 template from a guaranteed miss (store as /404/)
  try {
    console.log("page: 404 template");
    const miss = `${ORIGIN}/this-page-should-404-xyz-auregon-mirror/`;
    const { html, finalUrl } = await curlGetText(miss, { allowHttpError: true });
    // force path key
    const $ = cheerio.load(html);
    stripNoise($);
    const title = $("title").first().text().trim() || "Page not found";
    const bodyClass = $("body").attr("class") || "";
    const stylesheets = [];
    $('link[rel="stylesheet"]').each((_, el) => {
      const href = $(el).attr("href");
      if (href) stylesheets.push(absoluteUrl(href, finalUrl));
    });
    const inlineStyles = [];
    $("head style").each((_, el) => {
      const css = $(el).html();
      if (css?.trim()) inlineStyles.push(css);
    });
    const localSheets = [];
    for (const sheet of stylesheets.filter(Boolean)) {
      localSheets.push(isSameOrigin(sheet) ? await downloadAsset(sheet) : sheet);
    }
    let bodyHtml = $("body").html() || "";
      bodyHtml = rewriteHtmlUrls(bodyHtml);
      const out = {
      path: "/404/",
      sourceUrl: miss,
      finalUrl,
      title,
      description: "",
      bodyClass,
      stylesheets: localSheets,
      inlineStyles: inlineStyles.map((css) => rewriteHtmlUrls(css)),
      scripts: [],
      bodyHtml,
      mirroredAt: new Date().toISOString(),
    };
    await fs.writeFile(path.join(PAGES_DIR, "404.json"), JSON.stringify(out));
    pageIndex.push({ path: "/404/", slug: "404", title, file: "404.json" });
    console.log("  saved 404.json");
  } catch (err) {
    console.warn(`404 capture failed: ${err.message}`);
  }

  await fs.writeFile(
    MANIFEST_PATH,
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
  console.log(`Done. ${pageIndex.length} pages → content/manifest.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
