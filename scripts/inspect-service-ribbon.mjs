import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/ai-consultancy.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const $sec = $('.e-con.e-parent[data-id="61e8655"]').first();
console.log("section found:", $sec.length > 0);
console.log("section class:", ($sec.attr("class") || "").slice(0, 120));

const titles = [];
$sec.find("h1, h2, h3, h4, .pxl-item--title, .pxl-heading").each((_, el) => {
  titles.push($(el).text().replace(/\s+/g, " ").trim());
});
console.log("titles:", titles);

// dump a sample item inner html
const $item = $sec.find(".pxl-item--inner, .swiper-slide, .pxl-marquee-item, .elementor-widget").first();
console.log("\nfirst widget html snippet:\n", ($sec.find(".elementor-widget").first().html() || "").slice(0, 600));

// list unique heading texts with counts
const map = new Map();
$sec.find("h1").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  map.set(t, (map.get(t) || 0) + 1);
});
console.log("\nh1 counts:", Object.fromEntries(map));

// also check for marquee/list text
$sec.find("[class*='marquee'], [class*='slide'], [class*='ticker']").each((i, el) => {
  if (i > 3) return;
  console.log("marquee-ish", ($(el).attr("class") || "").slice(0, 80), "=>", $(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
});
