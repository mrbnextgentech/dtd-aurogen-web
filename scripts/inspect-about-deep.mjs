import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/ai-consultancy.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $sec = $('.e-con.e-parent[data-id="162a34b"]').first();

// Vision/Mission/Approach widgets
$sec.find("h5").each((_, el) => {
  const $h = $(el);
  const title = $h.text().replace(/\s+/g, " ").trim();
  const $widget = $h.closest(".elementor-widget, .elementor-element");
  console.log("\n===", title, "===");
  console.log("widget html:", ($widget.html() || "").slice(0, 700));
});

// Counters
$sec.find(".pxl-counter--number, .pxl-counter").each((i, el) => {
  if (i > 5) return;
  const $el = $(el);
  console.log("\nCOUNTER", i);
  console.log("attrs:", Object.fromEntries(Object.entries($el.attr() || {})));
  console.log("html:", ($el.html() || "").slice(0, 300));
  const $wrap = $el.closest(".pxl-counter, .elementor-widget");
  console.log(
    "wrap text:",
    $wrap.text().replace(/\s+/g, " ").trim().slice(0, 160)
  );
});

// H1 highlight structure
console.log("\nH1 html:", $sec.find("h1").first().html()?.slice(0, 500));
