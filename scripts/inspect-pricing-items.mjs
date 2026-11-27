import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);
const list = $('[data-id="be2277f"]');
list.find(".pxl--item").each((i, el) => {
  const clone = $(el).clone();
  clone.find("svg").remove();
  console.log(i, clone.text().replace(/\s+/g, " ").trim());
  console.log("  html:", clone.html()?.slice(0, 200));
});

// Get started button text spans
const btn = $('[data-id="61c69f6"] a');
console.log("btn text", btn.text().replace(/\s+/g, " ").trim());
console.log("data-text", btn.find("[data-text]").attr("data-text"));
