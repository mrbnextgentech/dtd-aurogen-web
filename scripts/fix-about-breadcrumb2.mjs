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

console.log("RAW bc", $r(".pxl-breadcrumb").first().html()?.replace(/\s+/g, " "));

$(".pxl-breadcrumb").html(
  `<li><a class="breadcrumb-entry" href="/">Home</a></li><li><span class="breadcrumb-entry">About Us</span></li>`
);

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("CUR bc", cheerio.load(page.bodyHtml)(".pxl-breadcrumb").first().text().replace(/\s+/g, " "));
