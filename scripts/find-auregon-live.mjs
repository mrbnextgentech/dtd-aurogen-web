import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as cheerio from "cheerio";

const h = fs.readFileSync(path.join(os.tmpdir(), "about-live.html"), "utf8");
const $ = cheerio.load(h);

console.log("html count", (h.match(/Auregon/gi) || []).length);
console.log("text count", ($.root().text().match(/Auregon/gi) || []).length);

$("*").each((_, el) => {
  if ($(el).children().length) return;
  const t = $(el).text();
  if (/Auregon/i.test(t)) console.log("visible:", t.replace(/\s+/g, " ").trim().slice(0, 120));
});

// attribute hits
$("[class*='auregon'], [id*='auregon'], [href*='auregon'], [src*='auregon']").each((i, el) => {
  if (i > 8) return;
  console.log(
    "attr",
    el.tagName,
    $(el).attr("class")?.slice(0, 60),
    $(el).attr("href")?.slice(0, 60) || $(el).attr("src")?.slice(0, 60)
  );
});
