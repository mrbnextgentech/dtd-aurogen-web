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

// Left testimonial panel: original "Happy and Truly Satisfied Customers"
const leftCol = $('[data-id="58e9f6b"]');
leftCol.find("h1,h2,h3,h4,.pxl-item--title,.pxl-counter--title,p,.pxl-item--description").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  console.log("left text candidate:", JSON.stringify(t.slice(0, 100)));
});

// Dump counter structure
console.log(
  "left html snippet:",
  leftCol.html()?.replace(/\s+/g, " ").slice(0, 1200)
);

// Find any remaining Start Free Trial variants
const hits = [];
$("a, span, button").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Start.*Free.*Trial|Get a Quote/i.test(t) && t.length < 40) {
    hits.push({
      tag: el.tagName,
      text: t,
      html: $(el).html()?.slice(0, 120),
      href: $(el).attr("href") || $(el).closest("a").attr("href"),
    });
  }
});
console.log("cta hits", hits);

// Happy customers heading in raw was likely a counter title
leftCol.find(".pxl-counter--title, .pxl-item--title, h3, h4, h2").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Happy|Satisfied|Client Ratings|Feedback|4\.9/i.test(t) || t.length > 10) {
    // Only replace the descriptive heading, not the 4.9+ label
    if (/Happy|Satisfied Customers|Client Feedback/i.test(t)) {
      $(el).text("Client Feedback & Reviews");
      console.log("replaced left heading", t);
    }
  }
});

// Aggressive Start Free Trial → Get a Quote on all nodes
$("*").each((_, el) => {
  if ($(el).children().length) {
    // Also fix direct HTML content with nbsp mixes
    const html = $(el).html();
    if (html && /Start/i.test(html) && /Free/i.test(html) && /Trial/i.test(html) && html.length < 80) {
      const next = html
        .replace(/Start(\s|&nbsp;|\u00a0)+Free(\s|&nbsp;|\u00a0)+Trial/gi, "Get$1a$2Quote")
        .replace(/Start\s*Free\s*Trial/gi, "Get a Quote");
      if (next !== html) {
        $(el).html(next);
        console.log("html replace", html, "=>", next);
      }
    }
    return;
  }
  const t = $(el).text();
  if (/Start[\s\u00a0]*Free[\s\u00a0]*Trial/i.test(t)) {
    $(el).text(t.replace(/Start[\s\u00a0]*Free[\s\u00a0]*Trial/gi, "Get a Quote"));
    console.log("text replace", t);
  }
});

// Footer address: put under Email us description as second line is wrong.
// Theme has Newsletter column — use its description slot for company address note? Brief says Contact column.
// Replace an unused footer bit: check Newsletter description
$("footer h5, footer h4, footer .pxl-item--title").each((_, el) => {
  if (!/Newsletter/i.test($(el).text())) return;
  const box = $(el).closest(".pxl-icon-box, .elementor-element, .e-con");
  const desc = box.find(".pxl-item--description, p").first();
  console.log("newsletter desc:", desc.text().replace(/\s+/g, " ").trim().slice(0, 120));
});

// Add address into Contact column by updating a duplicate Call us block if one exists empty,
// or append to the email description.
const emailDesc = $("footer .pxl-item--description, footer .pxl-item--desc")
  .filter((_, el) => /admin@digitechdev\.com/i.test($(el).text()))
  .first();
if (emailDesc.length && !$.root().text().includes("Glendale")) {
  // Keep email link; add address as sibling description under same holder
  const holder = emailDesc.parent();
  if (!holder.find(".dtd-address").length) {
    emailDesc.after(
      '<div class="pxl-item--description dtd-address el-empty">11 Glendale St, Surrey Hills</div>'
    );
    console.log("added address under email");
  }
}

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const out = page.bodyHtml;
console.log({
  getAQuote: (out.match(/Get a Quote|Get&nbsp;a&nbsp;Quote|Get\u00a0a\u00a0Quote/g) || []).length,
  startFree: (out.match(/Start[\s\S]{0,5}Free[\s\S]{0,5}Trial/g) || []).length,
  feedback: out.includes("Client Feedback"),
  glendale: out.includes("Glendale"),
  building: out.includes("Building responsive"),
  marketing: out.includes("Marketing"),
});
