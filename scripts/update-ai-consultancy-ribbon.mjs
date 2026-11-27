/**
 * Update moving service ribbon on /ai-consultancy/ only.
 * Preserves marquee markup + dot icons; swaps labels to doc copy.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

const LABELS = [
  "Website design",
  "Mobile apps",
  "Search visibility",
  "Social content",
  "Graphic design",
];

function itemHtml(label) {
  return `<h1 class="pxl-item--logo style-1"><div class="pxl-item--icon"> <i aria-hidden="true" class="bootstrap-icons bi-dot"></i></div> ${label}</h1>`;
}

function update(html) {
  const $ = cheerio.load(html, { decodeEntities: false });
  const $sec = $('.e-con.e-parent[data-id="61e8655"]').first();
  if (!$sec.length) throw new Error("Service ribbon section not found");

  const $tracks = $sec.find(".marquee-track");
  if (!$tracks.length) throw new Error("marquee-track not found");

  // Doc list once, then duplicated for seamless marquee loop (theme used 2x set)
  const once = LABELS.map(itemHtml).join("");
  const loop = once + once;

  $tracks.each((_, el) => {
    $(el).html(loop);
  });

  return $.root().html() || "";
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = update(page.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) {
  fs.writeFileSync(RAW, update(fs.readFileSync(RAW, "utf8")));
}

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const labels = [];
$('.e-con.e-parent[data-id="61e8655"] .marquee-track')
  .first()
  .find("h1")
  .each((_, el) => {
    labels.push(
      $(el)
        .clone()
        .children()
        .remove()
        .end()
        .text()
        .replace(/\s+/g, " ")
        .trim()
    );
  });
console.log("ribbon labels:", labels.join(" · "));
console.log("icons preserved:", $('.e-con.e-parent[data-id="61e8655"] .bi-dot').length);
