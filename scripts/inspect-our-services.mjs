import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

console.log("=== H1/H2 headings ===");
$("h1,h2").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!t) return;
  const id = $(el).closest("[data-id]").attr("data-id");
  console.log(i, $(el).prop("tagName"), id, t.slice(0, 100));
});

console.log("\n=== Breadcrumb ===");
console.log($(".pxl-breadcrumb").text().replace(/\s+/g, " ").trim());

console.log("\n=== Feature-ish items (icons/titles) ===");
$(".pxl-icon-box, .pxl-fancy-box, .pxl-feature").each((i, el) => {
  if (i > 12) return;
  console.log(
    i,
    $(el).find("h3,h4,.pxl-item--title").first().text().replace(/\s+/g, " ").trim(),
    "|",
    $(el).find("p,.pxl-item--description").first().text().replace(/\s+/g, " ").trim().slice(0, 80)
  );
});

console.log("\n=== Service cards ===");
$(".pxl-service, .pxl-post-service, .pxl-grid-item").each((i, el) => {
  if (i > 20) return;
  const title = $(el).find("h3,h4,.pxl-item--title").first().text().replace(/\s+/g, " ").trim();
  const desc = $(el).find("p,.pxl-item--description,.pxl-item--excerpt").first().text().replace(/\s+/g, " ").trim().slice(0, 70);
  const href = $(el).find("a").first().attr("href");
  console.log(i, title, "|", desc, "|", href);
});

console.log("\n=== Process / steps ===");
$(".pxl-process, .pxl-steps, [class*=process], [class*=step]").each((i, el) => {
  if (i > 15) return;
  const cls = ($(el).attr("class") || "").slice(0, 60);
  const t = $(el).text().replace(/\s+/g, " ").trim().slice(0, 100);
  if (t.length < 8) return;
  console.log(i, cls, t);
});

console.log("\n=== Pricing ===");
$(".pxl-pricing, [class*=pricing]").each((i, el) => {
  if (i > 10) return;
  console.log(i, ($(el).attr("class") || "").slice(0, 50), $(el).text().replace(/\s+/g, " ").trim().slice(0, 120));
});

console.log("\n=== CTA-ish ===");
$("a").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Start Free|Get a Quote|Explore|Contact|Book/i.test(t) && t.length < 40) {
    console.log("-", t, $(el).attr("href"));
  }
});

console.log("\n=== Money / prices ===");
const money = raw.match(/\$[\d,]+|\d{1,2},\d{3}/g);
console.log(money?.slice(0, 20));
