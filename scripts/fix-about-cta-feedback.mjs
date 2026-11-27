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

// Show raw counter in left column
const rawCounter = $r('[data-id="58e9f6b"] .pxl-counter').first();
console.log("RAW COUNTER:", rawCounter.html()?.replace(/\s+/g, " ")?.slice(0, 1000));
const curCounter = $('[data-id="58e9f6b"] .pxl-counter').first();
console.log("CUR COUNTER:", curCounter.html()?.replace(/\s+/g, " ")?.slice(0, 1000));

function letterSpans(text) {
  // Match theme style: each char in <span>, spaces as spacer nbsp
  return text
    .split("")
    .map((ch) =>
      ch === " "
        ? '<span class="spacer">&nbsp;</span>'
        : `<span>${ch}</span>`
    )
    .join("");
}

// Fix letter-animated buttons whose visible text is Start Free Trial
$("a, .pxl-button, span.pxl-button--text, .btn").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (!/^Start Free Trial$/i.test(t)) return;
  const html = $(el).html() || "";
  if (/<span>S<\/span>/i.test(html) || /spacer/.test(html)) {
    // Keep leading svg / icons; replace trailing letter spans
    const svgMatch = html.match(/^(\s*(?:<svg[\s\S]*?<\/svg>\s*)*)/i);
    const prefix = svgMatch ? svgMatch[1] : "";
    // If the element itself is the text wrapper
    if ($(el).is("span") && $(el).find("span").length) {
      $(el).html(" " + letterSpans("Get a Quote"));
      console.log("fixed span letter button");
    } else if ($(el).is("a")) {
      const textSpan = $(el).find("span").filter((__, s) => {
        const st = $(s).text().replace(/\s+/g, " ").trim();
        return /^Start Free Trial$/i.test(st);
      }).first();
      if (textSpan.length) {
        textSpan.html(" " + letterSpans("Get a Quote"));
        console.log("fixed nested text span in anchor");
      } else {
        // replace whole inner letter spans after svg
        const withoutSvg = html.replace(/^(\s*(?:<svg[\s\S]*?<\/svg>\s*)*)/i, "");
        if (/Start/i.test($(el).text())) {
          $(el).html(prefix + " " + letterSpans("Get a Quote"));
          console.log("fixed anchor inner");
        }
      }
      $(el).attr("href", "/contact/");
    }
  } else {
    $(el).text("Get a Quote");
    if ($(el).is("a")) $(el).attr("href", "/contact/");
  }
});

// Left counter: title = Client Feedback & Reviews, keep value 4.9 and suffix/+ as rating label if present
const counter = $('[data-id="58e9f6b"] .pxl-counter').first();
if (counter.length) {
  const title = counter.find(".pxl-counter--title").first();
  const desc = counter.find(".pxl-counter--description, .pxl-item--description").first();
  // Brief: heading Client Feedback & Reviews; indicator 4.9+ Client Ratings
  if (title.length) {
    // If title currently holds the rating label, move rating to description/suffix area
    const suffix = counter.find(".pxl-counter--suffix").first();
    const value = counter.find(".pxl-counter--value").first();
    if (value.length) {
      value.attr("data-endnumber", "4.9");
      value.attr("data-to-value", "4.9");
      value.text("4.9");
    }
    if (suffix.length) {
      suffix.text("+");
      suffix.removeClass("el-empty");
    }
    title.text("Client Feedback & Reviews");
    if (desc.length) {
      desc.text("4.9+ Client Ratings");
    } else if (title.length) {
      // Some counters use only title — put rating in a nearby text node if exists
      const near = counter.find(".pxl-counter--suffix, .pxl-counter--prefix").last();
      // Keep title as feedback heading; rating already shown as 4.9+
      console.log("set counter title to Client Feedback & Reviews");
    }
  }
}

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const out = page.bodyHtml;
const $2 = cheerio.load(out, { decodeEntities: false });
console.log({
  startFreeVisible: $2("a,span,button")
    .toArray()
    .some((el) => /^Start Free Trial$/i.test($2(el).text().replace(/\s+/g, " ").trim())),
  getAQuoteVisible: $2("a,span,button")
    .toArray()
    .some((el) => /^Get a Quote$/i.test($2(el).text().replace(/\s+/g, " ").trim())),
  feedback: out.includes("Client Feedback & Reviews"),
  ratingLabel: out.includes("4.9+ Client Ratings") || $2('[data-id="58e9f6b"]').text().includes("4.9"),
});
