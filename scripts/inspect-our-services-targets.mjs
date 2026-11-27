import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

// Banner heading + desc
const bh = $('[data-id="ed0a794"]');
console.log("banner heading:", bh.find("h1").text().trim());
const nearby = bh.closest(".e-con").parent().find("[data-id]");
nearby.each((i, el) => {
  if (i > 8) return;
  const id = $(el).attr("data-id");
  const t = $(el).text().replace(/\s+/g, " ").trim().slice(0, 140);
  console.log("near banner", id, t);
});

// Feature icon boxes - titles only? check description nodes
console.log("\n=== feature icon boxes 0-3 ===");
$(".pxl-icon-box").slice(0, 4).each((i, el) => {
  console.log(i, "title:", $(el).find(".pxl-item--title").text().trim());
  console.log("  desc html:", $(el).find(".pxl-item--description").html());
  console.log("  full text:", $(el).text().replace(/\s+/g, " ").trim());
});

// Explore the World heading section
console.log("\n=== services grid intro ===");
const sg = $("h1").filter((_, el) => /Explore the World of AI/i.test($(el).text())).first();
console.log("sg id", sg.closest("[data-id]").attr("data-id"));
const sgSec = sg.closest(".e-con.e-parent");
sgSec.find(".pxl-item--subtext, h1, p, .pxl-item--description, a").each((i, el) => {
  if (i > 15) return;
  console.log(i, el.tagName, $(el).text().replace(/\s+/g, " ").trim().slice(0, 120));
});

// Unique service cards by title
console.log("\n=== unique service titles ===");
const seen = new Set();
$(".pxl-grid-item, .pxl-post-service").each((_, el) => {
  const title = $(el).find("h3,h4,.pxl-item--title").first().text().replace(/\s+/g, " ").trim();
  if (!title || seen.has(title)) return;
  if (!/AI|Automation|Analytics|Generative|Workflow|Strategic|Seamless|Tailored/i.test(title)) return;
  seen.add(title);
  const lis = $(el)
    .find("li")
    .map((__, li) => $(li).text().replace(/\s+/g, " ").trim())
    .get()
    .filter((t, idx, arr) => arr.indexOf(t) === idx)
    .slice(0, 5);
  const href = $(el).find("a[href*='/service/']").first().attr("href");
  const desc = $(el).find(".pxl-item--description, .pxl-item--excerpt, p").first().text().replace(/\s+/g, " ").trim();
  console.log("-", title);
  console.log("  href", href);
  console.log("  desc", desc.slice(0, 100));
  console.log("  lis", lis);
  console.log("  html snippet", $(el).find(".pxl-item--holder, .pxl-post--inner, .content-inner").first().html()?.slice(0, 400));
});

// Pricing structured fields
console.log("\n=== pricing fields ===");
$(".pxl-pricing").each((i, el) => {
  const $el = $(el);
  console.log("card", i, "popular?", $el.hasClass("is-popular") || $el.closest(".is-popular").length);
  console.log("  title:", $el.find(".pxl-item--title, h3, h4, .pricing-title").first().text().trim());
  console.log("  price:", $el.find(".pxl-item--price, .pxl-pricing--price, .price").first().text().replace(/\s+/g, " ").trim());
  console.log("  desc:", $el.find(".pxl-item--description, .pxl-pricing--desc").first().text().replace(/\s+/g, " ").trim());
  console.log("  btn:", $el.find("a").first().text().replace(/\s+/g, " ").trim());
  console.log(
    "  features:",
    $el
      .find("li")
      .map((_, li) => $(li).text().replace(/\s+/g, " ").trim())
      .get()
  );
  // dump class names of text nodes
  $el.find("[class*=title], [class*=price], [class*=desc], [class*=feature], h3, h4, h5").each((__, n) => {
    console.log("  node", $(n).attr("class"), "=>", $(n).text().replace(/\s+/g, " ").trim().slice(0, 80));
  });
});

// Only pay heading nearby
console.log("\n=== only pay section ===");
const op = $("h1,h2").filter((_, el) => /Only pay for what you use/i.test($(el).text())).first();
console.log("found", op.length, op.text());
console.log("data-id", op.closest("[data-id]").attr("data-id"));
let box = op.closest(".e-con");
for (let i = 0; i < 4 && box.length; i++) {
  console.log("level", i, "classes", (box.attr("class") || "").slice(0, 80));
  box.find("> .e-con, > .elementor-element").slice(0, 6).each((__, c) => {
    console.log("  child", $(c).attr("data-id"), $(c).text().replace(/\s+/g, " ").trim().slice(0, 100));
  });
  box = box.parent().closest(".e-con");
}

// AI Strategy Building (process heading)
console.log("\n=== process heading ===");
const ph = $("h1").filter((_, el) => /AI Strategy Building/i.test($(el).text())).first();
console.log(ph.closest("[data-id]").attr("data-id"), ph.text());
ph.closest(".e-con.e-parent").find(".pxl-item--subtext, h1").each((i, el) => {
  console.log(i, $(el).text().replace(/\s+/g, " ").trim());
});
