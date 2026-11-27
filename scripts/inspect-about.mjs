import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "about-us.json"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const h = page.bodyHtml;
console.log("amp", h.includes("Website &amp; App"));
console.log("plain", h.includes("Website & App"));
console.log("and App", h.includes("Website and App"));
console.log("Building", h.includes("Building responsive"));
console.log("AI Innovation", h.includes("AI Innovation"));
console.log("Our Expertise", h.includes("Our Expertise"));
console.log("Digital Excellence", h.includes("Digital Excellence"));
console.log("Auregon count", (h.match(/Auregon/g) || []).length);

const $ = cheerio.load(h, { decodeEntities: false });
$("h3,h4,h5").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (
    /Website|SEO|Graphics|Healthcare|Award|Innovation|Development|Marketing|Creative|Operations|Startup|SaaS|Tech/i.test(
      t
    )
  ) {
    console.log("H", i, t.slice(0, 120));
  }
});

// show near Digital Excellence
const idx = h.indexOf("Digital Excellence");
if (idx >= 0) console.log("snippet", h.slice(idx, idx + 2500).replace(/\s+/g, " ").slice(0, 1500));
