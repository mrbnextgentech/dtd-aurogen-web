import fs from "node:fs";
import * as cheerio from "cheerio";

const raw = fs.readFileSync("content/raw-html/our-services.html", "utf8");
const $ = cheerio.load(raw);
const card = $(".pxl-grid-item").filter((_, el) =>
  /Strategic AI Roadmap/i.test($(el).text())
).first();

console.log("front/back counts", card.find(".pxl-flipbox--front, .front, .pxl-flip-front").length);
card.children().each((i, el) => {
  console.log(i, el.tagName, $(el).attr("class"));
});
card.find(".pxl-post--title, .pxl-post--content, ul.multi-text").each((i, el) => {
  console.log(
    i,
    $(el).attr("class"),
    "parent:",
    $(el).parent().attr("class"),
    "=>",
    $(el).text().replace(/\s+/g, " ").trim().slice(0, 80)
  );
});
