import fs from "node:fs";
import * as cheerio from "cheerio";

const PAGE = "content/pages/our-services.json";
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const GRID_DESC =
  "At DigiTechDev, we blend strategic thinking with innovative digital solutions to help brands thrive. Your journey to success starts here.";
const PRICING_HEADING = "Digital Solutions Tailored to Your Business";
const PRICING_DESC =
  "Every business has unique goals. At DigiTechDev, we provide digital services tailored to your needs, from websites and mobile applications to marketing, design, and business support.";

// Pricing heading
let pricingFixed = false;
$("h1,h2").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Only pay for what you use|Digital Solutions Tailored/i.test(t)) {
    $(el).text(PRICING_HEADING);
    pricingFixed = true;
  }
});
if (!pricingFixed) {
  const op = $('[data-id="c0b2ea5"]').find("h1,h2,.pxl-item--title").first();
  if (op.length) {
    op.text(PRICING_HEADING);
    pricingFixed = true;
  }
}

// Pricing description
$('[data-id="e21efe6"]').each((_, el) => {
  const inner = $(el).find(".pxl-item--inner, p").first();
  (inner.length ? inner : $(el)).text(PRICING_DESC);
});

// Grid description: inject after services heading if missing
if (!page.bodyHtml.includes("blend strategic thinking")) {
  const heading = $("h1").filter((_, el) =>
    /Where Strategy Meets Digital Success/i.test($(el).text())
  ).first();
  if (heading.length) {
    // Prefer updating an existing empty/nearby text editor in the same parent row
    const row = heading.closest(".e-con");
    let placed = false;
    row.parent().find(".pxl-text-editor .pxl-item--inner, .pxl-item--description").each((_, el) => {
      if (placed) return;
      const t = $(el).text().replace(/\s+/g, " ").trim();
      if (!t || t.length < 250) {
        $(el).text(GRID_DESC);
        placed = true;
      }
    });
    if (!placed) {
      // Append description inside heading widget container as subtle supporting line
      // without new section — reuse Explore more sibling area if a blank editor exists
      const after = heading.closest(".elementor-widget, [data-id]").nextAll().first();
      if (after.find(".pxl-item--inner").length) {
        after.find(".pxl-item--inner").first().text(GRID_DESC);
        placed = true;
      }
    }
    // As last resort: set title attribute only? Better: insert p after h1 inside heading inner
    if (!placed) {
      const inner = heading.closest(".pxl-heading--inner, .pxl-heading");
      if (inner.length && !inner.find(".dtd-services-desc").length) {
        heading.after(
          `<p class="dtd-services-desc" style="margin-top:12px;max-width:640px;">${GRID_DESC}</p>`
        );
        placed = true;
      }
    }
    console.log("grid desc placed", placed);
  }
}

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const html = page.bodyHtml;
console.log({
  tailored: html.includes(PRICING_HEADING),
  pricingDesc: html.includes("unique goals"),
  gridDesc: html.includes("blend strategic thinking"),
  onlyPay: /Only pay for what you use/i.test(html),
});
