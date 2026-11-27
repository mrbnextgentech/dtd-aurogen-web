import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/ai-consultancy.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $sec = $('.e-con.e-parent[data-id="162a34b"]').first();
console.log("found", $sec.length);

const items = [];
$sec
  .find(
    "h1,h2,h3,h4,h5,.pxl-item--title,.pxl-item--subtitle,.pxl-item--subtext,p,.pxl-counter--number,.pxl-counter--title,.pxl-counter--desc,a.btn"
  )
  .each((_, el) => {
    const $el = $(el);
    const t = $el.text().replace(/\s+/g, " ").trim();
    if (!t || t.length < 1) return;
    items.push({
      tag: el.tagName || el.name,
      cls: ($el.attr("class") || "").slice(0, 60),
      text: t.slice(0, 160),
    });
  });

// unique by tag+text
const seen = new Set();
for (const it of items) {
  const k = it.tag + "|" + it.text;
  if (seen.has(k)) continue;
  seen.add(k);
  console.log(`${it.tag}.${it.cls}: ${it.text}`);
}
