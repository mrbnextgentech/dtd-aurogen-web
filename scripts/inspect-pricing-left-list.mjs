import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

const list = $('[data-id="be2277f"]');
console.log(list.html()?.slice(0, 1500));

const btn = $('[data-id="61c69f6"]');
console.log("\nbtn html:", btn.html()?.slice(0, 600));

// Most popular badge
$(".pxl-pricing").each((i, el) => {
  console.log("\npopular badge", i, $(el).find(".pxl-item--popular, .popular, .pxl-pricing--popular").text());
  console.log($(el).find("[class*=popular]").map((_, n) => $(n).attr("class") + ":" + $(n).text().trim()).get());
});

// Feature left list items text only
console.log("\nfeature texts in be2277f:");
list.find(".pxl-item--title, .pxl-list--text, span, li, h5, h4, p").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t && t.length < 80) console.log(i, el.tagName, $(el).attr("class"), t);
});
