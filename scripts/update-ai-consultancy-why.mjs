/**
 * Content-only update for Mobile enquiry journey (/ Why this approach)
 * on /ai-consultancy/. Preserves icons, highlight, button markup.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");
const ORIG = path.join(process.cwd(), "content/pages/home-ai-consulting.json");

function setPlain($el, text) {
  $el.empty();
  $el.text(text);
}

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

function update(html, origHtml) {
  const $ = cheerio.load(html, { decodeEntities: false });
  const $orig = cheerio.load(origHtml, { decodeEntities: false });
  const $sec = $('.e-con.e-parent[data-id="47a6f5e"]').first();
  const $origSec = $orig('.e-con.e-parent[data-id="47a6f5e"]').first();
  if (!$sec.length) throw new Error("Why section not found");

  // Subtitle
  $sec.find(".pxl-item--subtext").each((_, el) => {
    if ($(el).text().replace(/\s+/g, " ").trim() === "Why Choose Us") {
      setPlain($(el), "Why this approach");
    }
  });

  // H2 with highlight preserved
  $sec.find("h1.pxl-item--title, h1").first().html(
    ` See the journey from the <span class="pxl-title--highlight "> customer’s phone. </span>`
  );

  // Intro paragraph
  $sec.find("p").each((_, el) => {
    const $p = $(el);
    const t = $p.text().replace(/\s+/g, " ").trim();
    if (t.startsWith("At DigiTechDev, we provide innovative digital solutions")) {
      setPlain(
        $p,
        "Take a service enquiry. These are the four questions the experience needs to answer before someone is ready to call."
      );
    }
  });

  // Button → Explore the services (restore icon markup from original)
  const $btnWrap = $sec.find(".pxl-button").first();
  const $origBtnWrap = $origSec.find(".pxl-button").first();
  if ($btnWrap.length && $origBtnWrap.length) {
    $btnWrap.html($origBtnWrap.html());
    const $a = $btnWrap.find("a.btn").first();
    $a.attr("href", "/our-services/");
    const $text = $a.find(".pxl--btn-text").first();
    if ($text.length) {
      $text.attr("data-text", "Explore the services");
      $text.html(ninaSpans("Explore the services"));
    }
  }

  // Four cards
  const cards = [
    {
      title: "Am I in the right place?",
      desc: "Name the service in words the customer already uses.",
    },
    {
      title: "Does this fit my situation?",
      desc: "Explain who it suits, where it is available and what it covers.",
    },
    {
      title: "What happens next?",
      desc: "Describe what to include in the enquiry and how to get in touch.",
    },
    {
      title: "Can I do it right here?",
      desc: "Keep the call or email action usable on a small screen.",
    },
  ];

  $sec.find(".pxl-icon-box").each((i, el) => {
    if (i >= cards.length) return;
    const $box = $(el);
    const $title = $box.find(".pxl-item--title").first();
    const $desc = $box.find(".pxl-item--description").first();
    if ($title.length) setPlain($title, cards[i].title);
    if ($desc.length) setPlain($desc, cards[i].desc);
  });

  return $.root().html() || "";
}

const orig = JSON.parse(fs.readFileSync(ORIG, "utf8"));
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = update(page.bodyHtml, orig.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) {
  fs.writeFileSync(RAW, update(fs.readFileSync(RAW, "utf8"), orig.bodyHtml));
}

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $sec = $('.e-con.e-parent[data-id="47a6f5e"]').first();
console.log("subtitle:", $sec.find(".pxl-item--subtext").first().text().trim());
console.log("H2:", $sec.find("h1").first().text().replace(/\s+/g, " ").trim());
console.log(
  "btn:",
  $sec.find(".pxl--btn-text").first().attr("data-text"),
  "| icons:",
  $sec.find(".btn-icon-left").length
);
$sec.find(".pxl-icon-box").each((i, el) => {
  console.log(
    `${i + 1}:`,
    $(el).find(".pxl-item--title").text().trim(),
    "|",
    $(el).find(".pxl-item--description").text().trim().slice(0, 60)
  );
});
