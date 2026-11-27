/**
 * Restore hero design (highlight glow + button icons/nina spans)
 * while keeping the new copy on /ai-consultancy/.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const ORIG = path.join(process.cwd(), "content/pages/home-ai-consulting.json");
const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

function ninaSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " "
        ? `<span class="spacer">&nbsp;</span>`
        : `<span>${ch}</span>`
    )
    .join("");
}

function setBtnLabel($a, label) {
  const $text = $a.find(".pxl--btn-text").first();
  if ($text.length) {
    $text.attr("data-text", label);
    $text.html(ninaSpans(label));
  }
}

function fix(html, origHtml) {
  const $ = cheerio.load(html, { decodeEntities: false });
  const $orig = cheerio.load(origHtml, { decodeEntities: false });

  const $hero = $('.e-con.e-parent[data-id="6870bd7"]').first();
  const $origHero = $orig('.e-con.e-parent[data-id="6870bd7"]').first();
  if (!$hero.length || !$origHero.length) {
    throw new Error("Hero section missing");
  }

  // H1 with highlight glow on "Australian businesses."
  $hero.find("h1.pxl-item--title, h1").first().html(
    ` Digital services for <span class="pxl-title--highlight-box "> <span class="pxl-title--highlight-box-text"> Australian businesses. </span> <span class="pxl-title--highlight-box-left"> </span> <span class="pxl-title--highlight-box-right"> </span> </span>`
  );

  // Body
  const body =
    "Give customers a clearer path from finding your business to getting in touch. Start with the website, app or marketing work that makes that path easier.";
  let bodyDone = false;
  $hero.find("p").each((_, el) => {
    if (bodyDone) return;
    const $p = $(el);
    if ($p.text().replace(/\s+/g, " ").trim().length < 40) return;
    $p.text(body);
    bodyDone = true;
  });

  // Restore full original button markup, then change labels/hrefs only
  const $origBtns = $origHero.find(".pxl-button");
  const $btns = $hero.find(".pxl-button");

  if ($btns.eq(0).length && $origBtns.eq(0).length) {
    $btns.eq(0).html($origBtns.eq(0).html());
    const $a = $btns.eq(0).find("a.btn").first();
    $a.attr("href", "/contact/");
    setBtnLabel($a, "Discuss your project");
  }

  if ($btns.eq(1).length && $origBtns.eq(1).length) {
    $btns.eq(1).html($origBtns.eq(1).html());
    const $a = $btns.eq(1).find("a.btn").first();
    $a.attr("href", "/our-services/");
    setBtnLabel($a, "Find a service");
  }

  return $.root().html() || "";
}

const orig = JSON.parse(fs.readFileSync(ORIG, "utf8"));
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = fix(page.bodyHtml, orig.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) {
  fs.writeFileSync(RAW, fix(fs.readFileSync(RAW, "utf8"), orig.bodyHtml));
}

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $hero = $('.e-con.e-parent[data-id="6870bd7"]').first();
console.log("highlight:", $hero.find(".pxl-title--highlight-box-text").text().trim());
console.log("H1:", $hero.find("h1").text().replace(/\s+/g, " ").trim());
console.log("primary icon:", $hero.find(".pxl-button").eq(0).find(".btn-icon-left").length);
console.log("primary:", $hero.find(".pxl-button").eq(0).find(".pxl--btn-text").attr("data-text"));
console.log("secondary:", $hero.find(".pxl-button").eq(1).find(".pxl--btn-text").attr("data-text"));
console.log("body:", $hero.find("p").first().text().replace(/\s+/g, " ").trim().slice(0, 80));
