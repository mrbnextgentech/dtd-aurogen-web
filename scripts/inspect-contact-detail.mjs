import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/contact.json"), "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// Banner area
$("h1,h2,h3,h4").each((i, el) => {
  if (!/^Contact$/i.test($(el).text().trim())) return;
  const box = $(el).closest(".e-con, .elementor-element").parent();
  console.log("BANNER", box.text().replace(/\s+/g, " ").trim().slice(0, 350));
  console.log("BANNER HTML ids", box.find("[data-id]").map((_, e) => $(e).attr("data-id")).get().slice(0, 8));
});

// Left intro
$("h1").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/always here|Connect with Us|Let's Connect/i.test(t)) {
    console.log("\nHEADING", t);
    const sec = $(el).closest(".e-con, .elementor-element").parent();
    console.log("nearby", sec.text().replace(/\s+/g, " ").trim().slice(0, 400));
  }
});

// Form header brand
$(".wpcf7, form").each((i, el) => {
  const wrap = $(el).closest(".e-con, .elementor-element");
  console.log("\nFORM WRAP", i, wrap.text().replace(/\s+/g, " ").trim().slice(0, 250));
});

// Look for Auregon / brand in form header
$("*").each((_, el) => {
  if ($(el).children().length) return;
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Auregon|Reach out to our team|conversation/i.test(t) && t.length < 120) {
    console.log("FORM TEXT", t);
  }
});

// CTA section benefits
$("h1").each((_, el) => {
  if (!/Connect with Us to Explore/i.test($(el).text())) return;
  const sec = $(el).closest("footer, .e-con.e-parent, .e-parent");
  console.log("\nCTA", sec.text().replace(/\s+/g, " ").trim().slice(0, 500));
  console.log(
    "CTA buttons html sample",
    sec.find("a").first().html()?.replace(/\s+/g, " ")?.slice(0, 200)
  );
});

// Map iframe full
const iframe = $("iframe[src*='maps']").first();
console.log("\nMAP", iframe.attr("src"));
console.log("MAP title", iframe.attr("title"));
