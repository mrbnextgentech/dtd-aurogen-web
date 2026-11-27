/**
 * Content-only update for About + three scope figures on /ai-consultancy/.
 * Preserves icons, counters markup, highlight spans. No layout changes.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

function setPlain($el, text) {
  $el.empty();
  $el.text(text);
}

function update(html) {
  const $ = cheerio.load(html, { decodeEntities: false });
  const $sec = $('.e-con.e-parent[data-id="162a34b"]').first();
  if (!$sec.length) throw new Error("About section not found");

  // Subtitle: About DigiTechDev
  $sec.find(".pxl-item--subtext").each((_, el) => {
    if ($(el).text().replace(/\s+/g, " ").trim() === "About Us") {
      setPlain($(el), "About DigiTechDev");
    }
  });

  // H2/H1 with highlight preserved
  const $h1 = $sec.find("h1.pxl-item--title, h1").first();
  $h1.html(
    ` Start with the problem your <span class="pxl-title--highlight "> customer faces. </span>`
  );

  // Intro paragraph (first substantial p in header area — before left card)
  // Update by exact/prefix match of known original copy
  $sec.find("p").each((_, el) => {
    const $p = $(el);
    const t = $p.text().replace(/\s+/g, " ").trim();
    if (t.startsWith("At DigiTechDev, we provide innovative digital solutions")) {
      setPlain(
        $p,
        "A new channel or a new website is only useful if it removes a real obstacle. Look at the journey before choosing what to change."
      );
    }
    if (t.startsWith("We help businesses grow through smart digital services")) {
      setPlain(
        $p,
        "Choose a page, try its next step and check what arrives at the other end."
      );
    }
    if (t.startsWith("Projects delivered for clients")) {
      setPlain($p, "From web development to graphic design.");
    }
    if (t.startsWith("97% client satisfaction")) {
      setPlain($p, "Development, marketing and design.");
    }
    if (t.startsWith("4.9+ client ratings")) {
      setPlain($p, "The customer, the task and the obstacle.");
    }
  });

  // Left card title → Follow one enquiry
  $sec.find("h4.pxl-item--title").each((_, el) => {
    const $h = $(el);
    const t = $h.text().replace(/\s+/g, " ").trim();
    if (t === "Elevate Your Digital Presence With DigiTechDev") {
      setPlain($h, "Follow one enquiry");
    }
  });

  // Icon boxes: Find the gap / Choose the smallest useful change / Agree on evidence
  const boxes = [
    {
      title: "Find the gap",
      desc: "Is the customer missing the page, the information or a working contact option?",
    },
    {
      title: "Choose the smallest useful change",
      desc: "A clearer delivery area may help more than a complete redesign.",
    },
    {
      title: "Agree on evidence",
      desc: "Decide how you will tell whether the customer can now complete the task.",
    },
  ];
  $sec.find(".pxl-icon-box").each((i, el) => {
    if (i >= boxes.length) return;
    const $box = $(el);
    const $title = $box.find(".pxl-item--title").first();
    const $desc = $box.find(".pxl-item--description").first();
    if ($title.length) setPlain($title, boxes[i].title);
    if ($desc.length) setPlain($desc, boxes[i].desc);
  });

  // Scope figures (counters) — keep counter markup, update values/titles/suffixes
  const figures = [
    {
      end: 5,
      prefix: "",
      suffix: "",
      title: "Core services",
    },
    {
      end: 3,
      prefix: "",
      suffix: "",
      title: "Disciplines",
    },
    {
      end: 1,
      prefix: "",
      suffix: "",
      title: "Starting brief",
    },
  ];

  const $counters = $sec.find(".pxl-counter.pxl-counter1");
  $counters.each((i, el) => {
    if (i >= figures.length) return;
    const fig = figures[i];
    const $c = $(el);
    const $val = $c.find(".pxl-counter--value").first();
    $val.attr("data-startnumber", "0");
    $val.attr("data-endnumber", String(fig.end));
    $val.attr("data-to-value", String(fig.end));
    $val.text(String(fig.end));

    const $prefix = $c.find(".pxl-counter--prefix").first();
    if ($prefix.length) {
      $prefix.text(fig.prefix);
      if (!fig.prefix) $prefix.addClass("el-empty");
      else $prefix.removeClass("el-empty");
    }
    const $suffix = $c.find(".pxl-counter--suffix").first();
    if ($suffix.length) {
      $suffix.text(fig.suffix);
      if (!fig.suffix) $suffix.addClass("el-empty");
      else $suffix.removeClass("el-empty");
    }

    const $title = $c.find(".pxl-counter--title").first();
    if ($title.length) setPlain($title, fig.title);
  });

  return $.root().html() || "";
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = update(page.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) {
  fs.writeFileSync(RAW, update(fs.readFileSync(RAW, "utf8")));
}

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });
const $sec = $('.e-con.e-parent[data-id="162a34b"]').first();
console.log("subtitle:", $sec.find(".pxl-item--subtext").first().text().trim());
console.log("H2:", $sec.find("h1").first().text().replace(/\s+/g, " ").trim());
console.log("highlight:", $sec.find(".pxl-title--highlight").text().trim());
console.log("left:", $sec.find("h4").first().text().trim());
$sec.find(".pxl-icon-box").each((i, el) => {
  console.log(
    `box${i}:`,
    $(el).find(".pxl-item--title").text().trim(),
    "|",
    $(el).find(".pxl-item--description").text().trim().slice(0, 50)
  );
});
$sec.find(".pxl-counter.pxl-counter1").each((i, el) => {
  console.log(
    `fig${i}:`,
    $(el).find(".pxl-counter--value").attr("data-endnumber"),
    $(el).find(".pxl-counter--title").text().trim()
  );
});
