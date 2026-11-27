import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "contact.json"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

function letterSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " " ? '<span class="spacer">&nbsp;</span>' : `<span>${ch}</span>`
    )
    .join("");
}

// Find Start Free Trial
$("a, span").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t !== "Start Free Trial") return;
  console.log("found SFT", el.tagName, ($(el).html() || "").slice(0, 120));
  if ($(el).is("span") && $(el).find("span").length > 2) {
    $(el).html(" " + letterSpans("Get a Quote"));
    const a = $(el).closest("a");
    if (a.length) a.attr("href", "/contact/");
  } else if ($(el).is("a")) {
    const textSpan = $(el)
      .find("span")
      .filter((__, s) => $(s).text().replace(/\s+/g, " ").trim() === "Start Free Trial")
      .first();
    if (textSpan.length) textSpan.html(" " + letterSpans("Get a Quote"));
    $(el).attr("href", "/contact/");
  }
});

// London Eye leftovers in attrs / data
$("iframe").each((_, el) => {
  const src = $(el).attr("src") || "";
  const title = $(el).attr("title") || "";
  console.log("iframe", src.slice(0, 100), "|", title);
  if (/London/i.test(src) || /London/i.test(title)) {
    $(el).attr(
      "src",
      "https://maps.google.com/maps?q=" +
        encodeURIComponent("11 Glendale St, Surrey Hills, Victoria, Australia") +
        "&t=m&z=15&output=embed&iwloc=near"
    );
    $(el).attr(
      "title",
      "DigiTechDev Head Office — 11 Glendale St, Surrey Hills, Victoria, Australia"
    );
  }
});

let html = $("body").html() || $.root().html();
// Remove any remaining London Eye strings in HTML (e.g. noscript / data)
html = html
  .split("London Eye, London, United Kingdom")
  .join("11 Glendale St, Surrey Hills, Victoria, Australia")
  .split("London%20Eye%2C%20London%2C%20United%20Kingdom")
  .join(encodeURIComponent("11 Glendale St, Surrey Hills, Victoria, Australia"))
  .split("London Eye")
  .join("DigiTechDev Head Office");

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));

const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
console.log({
  startFree: $v.root().text().includes("Start Free Trial"),
  getQuote: $v.root().text().includes("Get a Quote"),
  london: page.bodyHtml.includes("London"),
});
