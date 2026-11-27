import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/contact.json"), "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/contact.html"), "utf8");

function inspect(label, html) {
  const $ = cheerio.load(html, { decodeEntities: false });
  console.log("\n====", label, "====");
  console.log("title", label === "CUR" ? page.title : "");
  $("h1,h2,h3,h4").each((i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && t.length < 120) console.log("H", i, $(el).prop("tagName"), t);
  });
  console.log("--- contact cards / icon boxes ---");
  $(".pxl-icon-box, .elementor-widget-pxl_icon_box").each((i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && i < 12) console.log(i, t.slice(0, 140));
  });
  console.log("--- form ---");
  $("form, .wpcf7, .pxl-contact-form").each((i, el) => {
    console.log("form", i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 300));
  });
  $("select option, .wpcf7-select option").each((i, el) => {
    console.log("opt", i, $(el).text().trim());
  });
  console.log("--- map ---");
  $("iframe[src*='google'], iframe[src*='maps'], .pxl-google-map, [class*=map]").each((i, el) => {
    console.log(i, el.tagName, $(el).attr("src")?.slice(0, 180) || $(el).attr("class"));
  });
  console.log("--- CTA ---");
  $("a, span")
    .filter((_, e) => /Start Free|Get a Quote|View All Services|Get Started/i.test($(e).text()))
    .each((i, el) => {
      if (i > 12) return;
      console.log($(el).text().replace(/\s+/g, " ").trim().slice(0, 40), $(el).attr("href") || "");
    });
  console.log("--- footer contact ---");
  $("footer a[href^=tel], footer a[href^=mailto]").each((i, el) => {
    console.log($(el).attr("href"), $(el).text().trim());
  });
}

inspect("CUR", page.bodyHtml);
inspect("RAW", raw);
