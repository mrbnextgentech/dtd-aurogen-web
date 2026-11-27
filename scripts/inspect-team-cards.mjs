import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(
  fs.readFileSync(path.join(root, "content/pages/creative-team.json"), "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// Find team post grid
const grids = $("[class*=pxl-grid], [class*=post-grid], [data-settings*='team'], .pxl-posts");
console.log("grids", grids.length);
grids.each((i, el) => {
  if (i > 5) return;
  console.log(i, $(el).attr("class")?.slice(0, 100), "children", $(el).children().length);
});

// Team items by name headings
const names = [];
$("h4").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/James|Emily|Michael|Sophia|Daniel|Grace|Emma|Carter|Johnson|Smith|Brown|Miller|Mitchell|Martinez|Collins/i.test(t)) {
    names.push(t);
    const card = $(el).closest(".pxl-grid-item, .pxl-post, article, .e-con, .elementor-element");
    const role = card.find(".pxl-item--position, .pxl-post--position, .pxl-item--subtitle, span").first().text().replace(/\s+/g, " ").trim();
    const desc = card.find(".pxl-item--description, .pxl-item--desc, p").first().text().replace(/\s+/g, " ").trim().slice(0, 100);
    const img = card.find("img").first().attr("src");
    console.log("\nNAME", t);
    console.log(" role", role.slice(0, 80));
    console.log(" desc", desc);
    console.log(" img", img?.slice(0, 100));
    console.log(" classes", card.attr("class")?.slice(0, 120));
    console.log(" html snippet", card.html()?.replace(/\s+/g, " ").slice(0, 350));
  }
});
console.log("\nunique names", [...new Set(names)]);

// Load more button
$("a, button, .btn, span").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Load More|load-more|loadmore/i.test(t) || /load-more/i.test($(el).attr("class") || "")) {
    console.log("LOAD", t, $(el).attr("class"), $(el).attr("href"), $(el).attr("data-loadmore"));
  }
});
$("[class*=loadmore], [class*=load-more], .pxl-load-more").each((i, el) => {
  console.log("lm", i, $(el).attr("class"), $(el).text().replace(/\s+/g, " ").trim().slice(0, 80));
});

// Filter select
$("select").each((i, el) => {
  console.log("select", i, $(el).html()?.replace(/\s+/g, " ").slice(0, 400));
});

// Banner
$("h1,h2,h3").each((_, el) => {
  if (/Creative team|Our Team/i.test($(el).text())) {
    const box = $(el).closest(".e-con, .elementor-element").parent();
    console.log("BANNER", box.text().replace(/\s+/g, " ").trim().slice(0, 250));
  }
});

// Join section
$("h1").each((_, el) => {
  if (!/Join Our Team/i.test($(el).text())) return;
  const sec = $(el).closest(".e-con.e-parent, .e-parent");
  console.log("JOIN", sec.text().replace(/\s+/g, " ").trim().slice(0, 400));
});
