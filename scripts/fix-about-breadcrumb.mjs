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

// Find breadcrumb near About Us banner
const banner = $('[data-id="ed0a794"]').closest(".e-con.e-parent, .e-parent");
console.log("banner parent text", banner.text().replace(/\s+/g, " ").trim().slice(0, 250));

$("[class*=breadcrumb], .pxl-breadcrumb").each((i, el) => {
  console.log(i, "class", $(el).attr("class"));
  console.log(i, "html", $(el).html()?.replace(/\s+/g, " ")?.slice(0, 500));
});

// Plain replace Ai Saas in breadcrumb area
let html = $("body").html() || $.root().html();
html = html
  .split("Ai Saas")
  .join("")
  .split("AI SaaS")
  .join("")
  .split("Home  About Us")
  .join("Home / About Us")
  .split("HomeAbout Us")
  .join("Home / About Us");

// If still AI demo banner remnants
html = html.split("AI-driven platforms that automate workflows").join(
  "impactful digital solutions that strengthen online presence"
);

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));

const $2 = cheerio.load(page.bodyHtml);
console.log(
  "banner area",
  $2('[data-id="ed0a794"]').closest(".e-con.e-parent").text().replace(/\s+/g, " ").trim().slice(0, 280)
);
console.log("sustainable", page.bodyHtml.includes("sustainable growth"));
console.log("Ai Saas left", page.bodyHtml.includes("Ai Saas"));
