import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/about-us.json");
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const raw = fs.readFileSync(path.join(root, "content/raw-html/about-us.html"), "utf8");
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $r = cheerio.load(raw, { decodeEntities: false });

const BANNER =
  "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.";

function dumpAroundAbout($doc, label) {
  const about = $doc("h1,h2,h3,h4")
    .filter((_, el) => /^About Us$/i.test($doc(el).text().replace(/\s+/g, " ").trim()))
    .first();
  console.log(label, "tag", about.prop("tagName"), "id", about.closest("[data-id]").attr("data-id"));
  const section = about.closest(".e-con.e-parent, .pxl-page-title, section");
  console.log(label, "section text", section.text().replace(/\s+/g, " ").trim().slice(0, 400));
  console.log(
    label,
    "html",
    about.closest(".elementor-element").parent().html()?.replace(/\s+/g, " ").slice(0, 800)
  );
}

dumpAroundAbout($r, "RAW");
dumpAroundAbout($, "CUR");

// Update: find About Us heading and set sibling description
const about = $("h1,h2,h3,h4")
  .filter((_, el) => /^About Us$/i.test($(el).text().replace(/\s+/g, " ").trim()))
  .first();

// Promote to h1 for semantics per brief (one H1 for banner)
if (about.length && about.prop("tagName")?.toLowerCase() !== "h1") {
  about.replaceWith(
    `<h1 class="${about.attr("class") || ""}" data-wow-delay="${about.attr("data-wow-delay") || "ms"}"> About Us</h1>`
  );
  console.log("promoted About Us to H1");
}

const about2 = $("h1")
  .filter((_, el) => /^About Us$/i.test($(el).text().replace(/\s+/g, " ").trim()))
  .first();
const box = about2.closest(".e-con, .elementor-element").parent();
box.find("p, .pxl-item--description, .pxl-pt--desc").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  console.log("candidate desc", i, t.slice(0, 140));
  if (t.length > 30) {
    $(el).text(BANNER);
    console.log("updated desc", i);
  }
});

// Breadcrumb Home / About Us
box.find("a, span, li").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Ai Saas|AI SaaS|Auregon/i.test(t) && t.length < 40) {
    if (/Home/i.test($(el).closest(".pxl-breadcrumb, nav, .breadcrumb").text()) === false) {
      // skip
    }
  }
});
$(".pxl-breadcrumb, .breadcrumb").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  console.log("breadcrumb", t);
  // Fix "Home Ai SaasAbout Us" style crumbs if present
  if (/Ai Saas|AI SaaS/i.test(t)) {
    $(el)
      .find("a, span, li")
      .each((__, n) => {
        const nt = $(n).text().replace(/\s+/g, " ").trim();
        if (/Ai Saas|AI SaaS/i.test(nt)) $(n).remove();
      });
  }
});

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("has sustainable growth", page.bodyHtml.includes("sustainable growth"));
console.log(
  "h1 About",
  cheerio
    .load(page.bodyHtml)("h1")
    .filter((_, el) => /About Us/i.test(cheerio.load(page.bodyHtml)(el).text()))
    .length
);
