import fs from "fs";
import * as cheerio from "cheerio";

const page = JSON.parse(
  fs.readFileSync("content/pages/ai-consultancy.json", "utf8")
);
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $sec = $('.e-con.e-parent[data-id="47a6f5e"]').first();
console.log("found", $sec.length);

const seen = new Set();
$sec
  .find(
    "h1,h2,h3,h4,h5,.pxl-item--title,.pxl-item--subtitle,.pxl-item--subtext,.pxl-item--description,p,a.btn,.pxl-item--number,.pxl-item--label"
  )
  .each((_, el) => {
    const $el = $(el);
    const t = $el.text().replace(/\s+/g, " ").trim();
    if (!t || t.length < 1) return;
    const k = (el.tagName || el.name) + "|" + t;
    if (seen.has(k)) return;
    seen.add(k);
    console.log(
      `${el.tagName || el.name}.${($el.attr("class") || "").slice(0, 50)}: ${t.slice(0, 140)}`
    );
  });

console.log("\n--- H1 html ---");
console.log($sec.find("h1").first().html()?.slice(0, 400));

console.log("\n--- icon/feature boxes ---");
$sec.find(".pxl-icon-box, .pxl-feature-box, .pxl-fancy-box").each((i, el) => {
  const $b = $(el);
  console.log(`BOX ${i} class=${($b.attr("class") || "").slice(0, 40)}`);
  console.log("  title:", $b.find(".pxl-item--title").first().text().trim());
  console.log(
    "  desc:",
    $b.find(".pxl-item--description, p").first().text().replace(/\s+/g, " ").trim().slice(0, 100)
  );
  console.log(
    "  number:",
    $b.find(".pxl-item--number, .pxl-item--count, .number").first().text().trim()
  );
});

console.log("\n--- phone / planner text snippets ---");
const phoneBits = [];
$sec.find("*").each((_, el) => {
  const t = $(el)
    .clone()
    .children()
    .remove()
    .end()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  if (/michael|project planner|talk with|chat with|how may/i.test(t)) {
    phoneBits.push(t.slice(0, 120));
  }
});
console.log([...new Set(phoneBits)].slice(0, 20));
