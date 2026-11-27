import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const page = JSON.parse(fs.readFileSync(path.join(root, "content/pages/about-us.json"), "utf8"));

const $r = cheerio.load(raw, { decodeEntities: false });
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const focus = $r("h1,h2,h3,h4")
  .filter((_, e) => /Superior Value/i.test($r(e).text()))
  .first();
console.log("RAW focus outer:", focus.prop("outerHTML")?.replace(/\s+/g, " ")?.slice(0, 500));
const widget = focus.closest(".elementor-element");
console.log("widget id", widget.attr("data-id"), widget.attr("class"));
console.log(
  "sibling texts",
  widget
    .parent()
    .children()
    .map((_, e) => $r(e).text().replace(/\s+/g, " ").trim().slice(0, 100))
    .get()
);

const id = widget.attr("data-id");
const cur = $(`.elementor-element-${id}, [data-id="${id}"]`).first();
console.log("\nCURRENT same widget:");
console.log(cur.prop("outerHTML")?.replace(/\s+/g, " ")?.slice(0, 800));
console.log("current text", cur.text().replace(/\s+/g, " ").trim().slice(0, 300));

// Also dump CTA footer buttons specifically in final CTA section
const ctaHead = $("h1,h2,h3,h4")
  .filter((_, e) => /Let's Connect and Build Your Digital Future/i.test($(e).text()))
  .first();
const ctaSec = ctaHead.closest(".e-con.e-parent, footer, .e-parent");
console.log(
  "\nCTA section buttons:",
  ctaSec
    .find("a, .pxl-button, span.pxl-button--text")
    .map((_, e) => $(e).text().replace(/\s+/g, " ").trim())
    .get()
    .filter(Boolean)
);

// Overview section primary CTAs
$("a, span")
  .filter((_, e) => /Start Free Trial|Get a Quote|Get Started Now|View All Services/i.test($(e).text()))
  .each((i, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (!t || t.length > 40) return;
    console.log("btn", t, "href=", $(el).attr("href") || $(el).closest("a").attr("href"));
  });
