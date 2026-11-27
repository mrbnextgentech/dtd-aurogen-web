import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "content/raw-html/dtd-our-team.html"), "utf8");
const $ = cheerio.load(html);

const names = [
  "Bill",
  "Aki",
  "Alex",
  "Hannah",
  "Sophie",
  "Daniel",
  "Zeeshan",
  "Muhammad Tahir",
  "Kashif",
  "Syed Hamza",
];

// Collect all upload jpgs/pngs near each name
$("img").each((_, el) => {
  const src = $(el).attr("data-src") || $(el).attr("src") || "";
  if (!/uploads/i.test(src) || /logo|icon|svg\+xml/i.test(src)) return;
  const wrap = $(el).closest(".elementor-element, .e-con, article, .team, li");
  const text = wrap.text().replace(/\s+/g, " ").trim().slice(0, 80);
  console.log(src.split("/").pop(), "|", text.slice(0, 60));
});

// Also extract from srcset / json
const re =
  /https:\/\/digitechdev\.com\.au\/wp-content\/uploads\/[^"'\\\s>]+\.(?:jpg|jpeg|png|webp)/gi;
const all = [...new Set(html.match(re) || [])].filter(
  (u) => !/logo|cropped|DTD-LOGO|icon/i.test(u) && !/-300x|-150x|-768x|-710x|-600x|-1024x/i.test(u)
);
console.log("\nfull size candidates");
for (const u of all) console.log(u);
