import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "content/raw-html/dtd-our-team.html"), "utf8");
console.log("size", html.length);
console.log("img tags", (html.match(/<img/gi) || []).length);
console.log("uploads", (html.match(/wp-content\/uploads/gi) || []).length);

const $ = cheerio.load(html);
// background images
$("[style*='background'], [data-settings], [data-bg], [data-lazy], [data-src], [data-image]").each(
  (i, el) => {
    if (i > 30) return;
    const attrs = Object.fromEntries(
      Object.entries(el.attribs || {}).filter(([k, v]) =>
        /src|bg|image|url|settings/i.test(k)
      )
    );
    if (Object.keys(attrs).length) console.log(el.tagName, attrs);
  }
);

// Find AkifCanva or team photos in raw
const re = /https?:\/\/[^"'\\\s]+(?:Akif|Bill|team|Canva|uploads\/[^"'\\\s]+\.(?:jpg|jpeg|png|webp))/gi;
const urls = [...new Set(html.match(re) || [])];
console.log("url matches", urls.length);
for (const u of urls.slice(0, 30)) console.log(u);

// Elementor gallery
const idx = html.indexOf("Akif");
console.log("akif idx", idx);
if (idx >= 0) console.log(html.slice(idx - 200, idx + 300).replace(/\s+/g, " "));
