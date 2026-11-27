import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

$(".pxl-icon-box").slice(0, 4).each((i, el) => {
  console.log("=== icon", i);
  // print structure without svg
  const clone = $(el).clone();
  clone.find("svg").replaceWith("[svg]");
  console.log(clone.html());
});

console.log("\n=== pricing feature html ===");
$(".pxl-pricing").each((i, el) => {
  console.log("---", i);
  console.log($(el).find(".pxl-item--feature").html()?.slice(0, 800));
  console.log("price html:", $(el).find(".pxl-item--price").html());
});

console.log("\n=== only pay by data-id ===");
const op = $('[data-id="c0b2ea5"]');
console.log("found", op.length, op.text().replace(/\s+/g, " ").trim().slice(0, 80));
const parent = op.closest(".e-con.e-parent");
parent.find("[data-id]").each((i, el) => {
  if (i > 20) return;
  const t = $(el).text().replace(/\s+/g, " ").trim().slice(0, 120);
  if (t) console.log($(el).attr("data-id"), t);
});

// Feature list items near only pay
console.log("\n=== lists near pricing left ===");
parent.find("li, .pxl-list--text, .pxl-item--text").each((i, el) => {
  if (i > 15) return;
  console.log(i, $(el).text().replace(/\s+/g, " ").trim());
});

// Explore More buttons near features
console.log("\n=== Explore more near features ===");
$("a").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!/^Explore more$/i.test(t)) return;
  console.log($(el).attr("href"), "near", $(el).closest("[data-id]").attr("data-id"));
});

// Service card description - maybe flip/back side
console.log("\n=== service card full text sample ===");
const card = $(".pxl-grid-item").filter((_, el) =>
  /Strategic AI Roadmap/i.test($(el).text())
).first();
console.log("classes", card.attr("class"));
const clone = card.clone();
clone.find("svg,img").remove();
console.log(clone.text().replace(/\s+/g, " ").trim().slice(0, 400));
console.log("--- html content area ---");
console.log(card.find(".pxl-post-content").html()?.slice(0, 1200));
