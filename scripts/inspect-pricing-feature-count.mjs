import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);

$(".pxl-pricing").each((i, el) => {
  const rows = $(el).find(".pxl-item--feature > .d-flex, .pxl-item--feature > div");
  console.log("card", i, "rows", rows.length);
  rows.each((j, row) => {
    const clone = $(row).clone();
    clone.find("svg").remove();
    console.log(" ", j, clone.text().replace(/\s+/g, " ").trim());
  });
});
