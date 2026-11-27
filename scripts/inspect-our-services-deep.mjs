import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

// Banner
console.log("=== BANNER area ===");
$("h1,h2,h3").each((_, el) => {
  if (!/Our Services|Ai Saas|Services/i.test($(el).text())) return;
  const id = $(el).closest("[data-id]").attr("data-id");
  console.log("H", id, $(el).text().replace(/\s+/g, " ").trim());
});
// Find page title widgets
$(".pxl-page-title, .bd-page-title, [class*=page-title]").each((i, el) => {
  console.log("page-title", i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 150));
});

// First heading Intelligent Features - nearby
const feat = $("h1").filter((_, el) => /Intelligent Features/i.test($(el).text())).first();
console.log("\n=== Features section context ===");
console.log("feat data-id", feat.closest("[data-id]").attr("data-id"));
const featParent = feat.closest(".e-con.e-parent");
featParent.find(".pxl-item--subtext, .pxl-item--subtitle, h1, h3, h4, p, .pxl-item--title, .pxl-item--description").each((i, el) => {
  if (i > 25) return;
  console.log(i, el.tagName, $(el).attr("class")?.slice(0, 40), $(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
});

// Icon boxes near Instant Auto Responses
console.log("\n=== Icon boxes detail ===");
$(".pxl-icon-box").each((i, el) => {
  if (i > 5) return;
  console.log("--- card", i);
  console.log($(el).html()?.slice(0, 500));
});

// Service grid cards detail
console.log("\n=== Service grid cards HTML ===");
const cards = $(".pxl-grid-item, .pxl-post-service, article").filter((_, el) => {
  return $(el).find("a[href*='/service/']").length > 0 || /Strategic AI|Seamless AI|Workflow/i.test($(el).text());
});
console.log("card count candidates", cards.length);
$("a[href*='/service/']").each((i, el) => {
  if (i > 12) return;
  const wrap = $(el).closest(".pxl-grid-item, .pxl-post-service, .e-con, article");
  console.log(i, $(el).attr("href"));
  console.log("  title:", wrap.find("h3,h4,.pxl-item--title").first().text().replace(/\s+/g, " ").trim());
  console.log("  desc:", wrap.find(".pxl-item--description, .pxl-item--excerpt, p").first().text().replace(/\s+/g, " ").trim().slice(0, 100));
  console.log("  list:", wrap.find("li").map((_, li) => $(li).text().trim()).get().slice(0, 5));
});

// Process
console.log("\n=== Process HTML ===");
$(".pxl-process").each((i, el) => {
  console.log(i, $(el).html()?.slice(0, 450));
});

// Pricing
console.log("\n=== Pricing HTML ===");
$(".pxl-pricing").each((i, el) => {
  console.log("--- pricing", i);
  console.log($(el).html()?.slice(0, 900));
});

// Pricing left column
const priceH = $("h1").filter((_, el) => /Only pay for what you use/i.test($(el).text())).first();
console.log("\n=== Pricing left ===");
console.log("id", priceH.closest("[data-id]").attr("data-id"));
priceH.closest(".e-con.e-parent").find("h1,h3,h4,p,li,.pxl-item--subtext,.pxl-item--description").each((i, el) => {
  if (i > 20) return;
  console.log(i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 120));
});

// CTA
const cta = $("h1").filter((_, el) => /Connect with Us/i.test($(el).text())).first();
console.log("\n=== CTA ===");
cta.closest(".e-con.e-parent").find("h1,p,li,a").each((i, el) => {
  if (i > 20) return;
  console.log(i, el.tagName, $(el).text().replace(/\s+/g, " ").trim().slice(0, 100));
});
