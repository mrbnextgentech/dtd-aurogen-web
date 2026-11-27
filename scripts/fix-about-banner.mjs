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
const RAW = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "raw-html",
  "about-us.html"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const raw = fs.readFileSync(RAW, "utf8");
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $r = cheerio.load(raw, { decodeEntities: false });

const BANNER =
  "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.";

// Find page title / banner area
console.log("page title widgets:");
$(".pxl-page-title, #pxl-page-title, .pxl-pt--content, .elementor-location-archive")
  .add($('[data-elementor-type="page"] .pxl-heading').first().closest(".e-con.e-parent"))
  .each((i, el) => {
    console.log(i, $(el).text().replace(/\s+/g, " ").trim().slice(0, 200));
  });

// H1 About Us
$("h1").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  console.log("H1", i, t);
  if (/^About Us$/i.test(t)) {
    const wrap = $(el).closest(".pxl-heading, .elementor-element, .pxl-page-title");
    const desc = wrap.parent().find("p, .pxl-item--description, .pxl-pt--desc").first();
    console.log("nearby desc", desc.text().replace(/\s+/g, " ").trim().slice(0, 160));
    if (desc.length) desc.text(BANNER);
    else {
      // search siblings
      const parent = $(el).closest(".e-con, .elementor-element").parent();
      parent.find("p").each((__, p) => {
        const pt = $(p).text().replace(/\s+/g, " ").trim();
        console.log("sibling p", pt.slice(0, 120));
        if (pt.length > 40 && pt.length < 300) $(p).text(BANNER);
      });
    }
  }
});

// Raw banner desc for comparison
$r("h1").each((i, el) => {
  if (!/About Us/i.test($r(el).text())) return;
  const parent = $r(el).closest(".e-con, .elementor-element").parent();
  console.log("RAW banner area", parent.text().replace(/\s+/g, " ").trim().slice(0, 300));
  parent.find("p, .pxl-item--description").each((__, p) => {
    console.log("RAW p", $r(p).text().replace(/\s+/g, " ").trim().slice(0, 160));
  });
});

// Also set via page title description class used by theme
$(".pxl-pt--content, .pxl-page-title-inner, .pxl-page-title").find("p, .pxl-item--description").text(BANNER);

page.description = BANNER;
page.title = page.title?.includes("About") ? page.title : "About Us | DigiTechDev";

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("banner in body", page.bodyHtml.includes("streamline operations"));
