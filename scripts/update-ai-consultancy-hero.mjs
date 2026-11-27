/**
 * Text-only hero update for /ai-consultancy/ — no layout/structure changes.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

const HERO = {
  h1: "Digital services for Australian businesses.",
  body: "Give customers a clearer path from finding your business to getting in touch. Start with the website, app or marketing work that makes that path easier.",
  primaryCta: "Discuss your project",
  secondaryCta: "Find a service",
  primaryHref: "/contact/",
  secondaryHref: "/our-services/",
};

function norm(s) {
  return String(s || "")
    .replace(/\s+/g, " ")
    .trim();
}

function setText($el, text) {
  $el.empty();
  $el.text(text);
}

function updateHero(html) {
  const $ = cheerio.load(html, { decodeEntities: false });

  // Hero lives in the first main parent section (data-id 6870bd7 on consulting layout)
  const $hero =
    $('.e-con.e-parent[data-id="6870bd7"]').first().length > 0
      ? $('.e-con.e-parent[data-id="6870bd7"]').first()
      : $("#pxl-main .e-con.e-parent").first();

  if (!$hero.length) {
    throw new Error("Hero section not found");
  }

  // H1 title (may be split-text with child spans)
  const $h1 = $hero.find("h1.pxl-item--title, h1").first();
  if ($h1.length) setText($h1, HERO.h1);

  // Supporting paragraph — first substantial p in hero
  let bodyUpdated = false;
  $hero.find("p").each((_, el) => {
    if (bodyUpdated) return;
    const $p = $(el);
    const t = norm($p.text());
    if (t.length < 40) return;
    setText($p, HERO.body);
    bodyUpdated = true;
  });

  // CTAs: Get in touch / Explore the Project (and duplicates)
  $hero.find("a.btn, a").each((_, el) => {
    const $a = $(el);
    const t = norm($a.text());
    if (t === "Get in touch" || t === "Discuss your project") {
      setText($a, HERO.primaryCta);
      $a.attr("href", HERO.primaryHref);
      // button label often duplicated in nested spans after empty(); restore label
      if (!$a.text().trim()) $a.text(HERO.primaryCta);
    }
    if (t === "Explore the Project" || t === "Find a service") {
      setText($a, HERO.secondaryCta);
      $a.attr("href", HERO.secondaryHref);
      if (!$a.text().trim()) $a.text(HERO.secondaryCta);
    }
  });

  // Some theme buttons put label in .btn--text / spans outside the text we cleared
  $hero.find(".pxl-button, .btn").each((_, el) => {
    const $btn = $(el);
    const t = norm($btn.text());
    if (t === "Get in touch") {
      const $label = $btn.find(".btn--text, span").first();
      if ($label.length) setText($label, HERO.primaryCta);
      else setText($btn, HERO.primaryCta);
    }
    if (t === "Explore the Project") {
      const $label = $btn.find(".btn--text, span").first();
      if ($label.length) setText($label, HERO.secondaryCta);
      else setText($btn, HERO.secondaryCta);
    }
  });

  return $.root().html() || "";
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = updateHero(page.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));

if (fs.existsSync(RAW)) {
  fs.writeFileSync(RAW, updateHero(fs.readFileSync(RAW, "utf8")));
}

// Verify
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $hero = $('.e-con.e-parent[data-id="6870bd7"]').first();
console.log("H1:", norm($hero.find("h1").first().text()));
console.log("P:", norm($hero.find("p").first().text()).slice(0, 100));
console.log(
  "CTAs:",
  $hero
    .find("a.btn")
    .map((_, a) => norm($(a).text()))
    .get()
    .join(" | ")
);
