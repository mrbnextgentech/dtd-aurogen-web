/**
 * Targeted follow-up: unique process step blurbs + unique guide titles.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE_PATH = path.join(
  process.cwd(),
  "content/pages/home-ai-consulting.json"
);
const RAW_PATH = path.join(
  process.cwd(),
  "content/raw-html/home-ai-consulting.html"
);

const STEP_BLURBS = {
  "Who is doing what?":
    "List deliverables, exclusions, approvals and the items your team will supply.",
  "What will prove it works?":
    "Test a real journey. For an enquiry, follow the message all the way to its recipient.",
};

const GUIDE_TITLES = [
  "The website project brief",
  "How to compare SEO proposals",
  "An app or a better mobile website?",
  "Which enquiries are worth counting?",
];

const GUIDE_BLURBS = [
  "Write down the visitor, the task and what counts as a working result.",
  "See who investigates, who implements and which costs repeat.",
  "Use the frequency of the task to choose a sensible starting point.",
  "Separate a submitted form from a genuine sales opportunity.",
];

function fix(html) {
  const $ = cheerio.load(html, { decodeEntities: false });

  // Fix process step descriptions under matching headings
  $("h4, .pxl-item--title, .pxl-post--title").each((_, el) => {
    const $h = $(el);
    const title = $h.text().replace(/\s+/g, " ").trim();
    const blurb = STEP_BLURBS[title];
    if (!blurb) return;
    // nearest following paragraph sibling/cousin
    let $p = $h.closest(".elementor-widget, .pxl-post--inner, .e-con, .elementor-element")
      .find("p")
      .first();
    if (!$p.length) {
      $p = $h.parent().nextAll("p").first();
    }
    if ($p.length) $p.text(blurb);
  });

  // Unique guide card titles (currently all "The website project brief")
  const guideNodes = [];
  $("h4, .pxl-post--title, h3").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t === "The website project brief") guideNodes.push($(el));
  });

  guideNodes.forEach(($el, i) => {
    const title = GUIDE_TITLES[i % GUIDE_TITLES.length];
    const blurb = GUIDE_BLURBS[i % GUIDE_BLURBS.length];
    $el.text(title);
    const $card = $el.closest(".pxl-post--inner, .elementor-widget, .e-con, article, .pxl-grid-item");
    const $p = $card.find("p").first();
    if ($p.length) $p.text(blurb);
  });

  // Closing CTA eyebrow if still "Get in touch" under newsletter — leave as is
  return $.root().html() || "";
}

function main() {
  const page = JSON.parse(fs.readFileSync(PAGE_PATH, "utf8"));
  page.bodyHtml = fix(page.bodyHtml);
  fs.writeFileSync(PAGE_PATH, JSON.stringify(page));
  console.log("Patched page JSON");

  if (fs.existsSync(RAW_PATH)) {
    fs.writeFileSync(RAW_PATH, fix(fs.readFileSync(RAW_PATH, "utf8")));
    console.log("Patched raw HTML");
  }
}

main();
