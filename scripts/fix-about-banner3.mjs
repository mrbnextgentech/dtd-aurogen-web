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
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const BANNER =
  "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.";

// Banner description widget
const descWidget = $('[data-id="086dff0"]');
console.log("before", descWidget.text().replace(/\s+/g, " ").trim().slice(0, 160));
descWidget.find("p, .pxl-text-editor, div").each((_, el) => {
  // set deepest text container
});
// Prefer paragraph if any
const p = descWidget.find("p").first();
if (p.length) {
  p.text(BANNER);
} else {
  const editor = descWidget.find(".pxl-text-editor").first();
  if (editor.length) editor.html(`<p>${BANNER}</p>`);
  else descWidget.find(".elementor-widget-container").html(`<div class="pxl-text-editor default"><p>${BANNER}</p></div>`);
}
console.log("after", descWidget.text().replace(/\s+/g, " ").trim().slice(0, 160));

// Ensure H1 About Us
const heading = $('[data-id="ed0a794"]');
heading.find("h1,h2,h3,h4").each((_, el) => {
  if (!/About Us/i.test($(el).text())) return;
  if ($(el).prop("tagName")?.toLowerCase() !== "h1") {
    const cls = $(el).attr("class") || "";
    const delay = $(el).attr("data-wow-delay") || "150ms";
    $(el).replaceWith(`<h1 class="${cls}" data-wow-delay="${delay}"> About Us</h1>`);
  }
});

// Breadcrumb: remove Ai Saas crumb
$(".pxl-breadcrumb, .breadcrumb, [class*=breadcrumb]").each((_, el) => {
  console.log("bc before", $(el).text().replace(/\s+/g, " ").trim());
  $(el)
    .find("a, span, li")
    .each((__, n) => {
      const t = $(n).text().replace(/\s+/g, " ").trim();
      if (/^Ai Saas$/i.test(t) || /^AI SaaS$/i.test(t)) {
        // remove the crumb node or its parent li
        const li = $(n).closest("li");
        if (li.length) li.remove();
        else $(n).remove();
      }
    });
  console.log("bc after", $(el).text().replace(/\s+/g, " ").trim());
});

page.bodyHtml = $("body").html() || $.root().html();
page.description = BANNER;
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("ok", page.bodyHtml.includes("sustainable growth"));
