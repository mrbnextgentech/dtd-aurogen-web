import fs from "node:fs";
import * as cheerio from "cheerio";

const j = JSON.parse(fs.readFileSync("content/pages/creative-team.json", "utf8"));
const $ = cheerio.load(j.bodyHtml);

console.log("--- selects ---");
$("select").each((i, el) => {
  console.log(i, $(el).html());
});

console.log("--- counter ---");
$(".pxl-counter, [class*=counter]").each((i, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim().slice(0, 120);
  console.log(i, $(el).attr("class"), t);
  console.log("  html snippet:", $(el).html()?.slice(0, 300));
});

const idx = j.bodyHtml.indexOf("Years of");
console.log("--- years idx ---", idx);
if (idx >= 0) console.log(j.bodyHtml.slice(idx - 350, idx + 100));

const idx2 = j.bodyHtml.indexOf("All Member");
console.log("--- all member idx ---", idx2);
if (idx2 >= 0) console.log(j.bodyHtml.slice(idx2 - 80, idx2 + 120));

console.log("--- expert heading area ---");
$("h1,h2").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Meet The Experts|Intelligent Features/i.test(t)) {
    console.log("H:", t);
    console.log($(el).closest(".e-con, .elementor-element").html()?.slice(0, 800));
  }
});
