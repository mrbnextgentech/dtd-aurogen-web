/**
 * Text-only update for Project examples (portfolio carousel) on /ai-consultancy/.
 * Also repairs H2 accidentally overwritten by the Why-section highlight swap.
 */
import fs from "fs";
import path from "path";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

function replaceAll(html, from, to, label) {
  if (!html.includes(from)) {
    console.warn("missing:", label || from.slice(0, 72));
    return html;
  }
  const n = html.split(from).length - 1;
  console.log(`ok x${n}: ${(label || from).slice(0, 56)} → ${String(to).slice(0, 40)}`);
  return html.split(from).join(to);
}

/** Replace only inside the portfolio widget starting at Our Work / Project examples. */
function inPortfolio(html, fn) {
  const startMarkers = ["Our Work </span>", "Project examples </span>"];
  let start = -1;
  let marker = null;
  for (const m of startMarkers) {
    const i = html.indexOf(m);
    if (i !== -1) {
      start = i;
      marker = m;
      break;
    }
  }
  if (start === -1) throw new Error("portfolio section not found");
  // End at next major section eyebrow-ish or testimonials
  const endCandidates = [
    html.indexOf("Insights", start + 50),
    html.indexOf("4.9+ Client Ratings", start + 50),
    html.indexOf("Start Your Digital", start + 50),
  ].filter((i) => i !== -1);
  const end = endCandidates.length ? Math.min(...endCandidates) : start + 30000;
  const before = html.slice(0, start);
  const section = html.slice(start, end);
  const after = html.slice(end);
  return before + fn(section) + after;
}

const CARDS = [
  {
    titleFrom: "Share House Manager",
    titleTo: "A quote request that reaches the inbox",
    catFrontFrom: "Property Management",
    catFrontTo: "Development · Example 01",
    // front category appears as plain text; first card uses Property Management on front
    descFrontFrom:
      "Provide instant, personalized support anywhere your customers reach you. AI handles…",
    descFrontTo:
      "A form can show a thank-you message even when the office never receives the request.",
    descBackTo:
      "Submit a test enquiry, trace it to the intended inbox and check the reply-to address. Record the point of failure before changing the design. Success check: a named recipient can see and reply to the test message.",
    hrefFrom: "/portfolio/ai-powered-customer-support-platform/",
  },
  {
    titleFrom: "Educational Consultancy",
    titleTo: "A service page for the right customer",
    catFrontFrom: "Education",
    catFrontTo: "Search · Example 02",
    descFrontFrom:
      "Built a powerful data-driven system to accurately forecast shopping trends, helping…",
    descFrontTo:
      "A trades business serves a defined area but receives enquiries from outside it.",
    descBackTo:
      "Put service boundaries and eligibility on the service page itself. Compare qualified enquiries with out-of-area requests using the same definitions. Success check: a visitor can tell whether their location is covered before calling.",
    hrefFrom: "/portfolio/advanced-predictive-analytics-solution-for-retail/",
  },
  {
    titleFrom: "BioTech Consultancy",
    titleTo: "One less step for the field team",
    catFrontFrom: "Biotechnology",
    catFrontTo: "Development · Example 03",
    descFrontFrom:
      "Automated core business processes, saving 30% of operational time and improving…",
    descFrontTo:
      "Staff copy job notes from a phone into another system at the end of the day.",
    descBackTo:
      "Sketch one entry screen. Decide which information can be captured once, who can amend it and how the office confirms it arrived. Success check: the same job can be followed from capture to receipt without retyping.",
    hrefFrom: "/portfolio/smart-workflow-automation-platform-for-growing-smes/",
  },
  {
    titleFrom: "Smart Property Manager",
    titleTo: "One offer across three formats",
    // 4th card front category also "Property Management" — handled carefully below
    catFrontFrom: null,
    catFrontTo: "Design &amp; social · Example 04",
    descFrontFrom:
      "We deliver measurable business benefits by helping organizations streamline operations, unlock…",
    descFrontTo:
      "A seasonal offer has a different end date on the website, flyer and social post.",
    descBackTo:
      "Create one approved offer record. Use it for the artwork and captions and nominate the person who can confirm the date before publishing. Success check: the date, conditions and next step match across all three versions.",
    hrefFrom: "/portfolio/e-commerce-chatbot-for-online-shopping/",
  },
];

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let html = page.bodyHtml;

html = inPortfolio(html, (section) => {
  let s = section;

  // Eyebrow + H2 (repair accidental Why copy)
  s = replaceAll(s, "Our Work", "Project examples");
  s = replaceAll(
    s,
    'See the journey from the <span class="pxl-title--highlight "> customer’s phone. </span>',
    "What a useful first project looks like.",
  );
  // If somehow still original:
  s = replaceAll(
    s,
    'Digital Solutions That Engage and <span class="pxl-title--highlight "> Convert </span>',
    "What a useful first project looks like.",
  );

  // Filters (5 theme slots → 4 doc labels; keep 5th as Development to avoid empty pill)
  s = replaceAll(s, "AI Chatbot", "Development");
  s = replaceAll(s, "Data-Driven", "Search");
  s = replaceAll(s, "Digital Assistant", "Design &amp; social");
  s = replaceAll(s, "Productivity", "Design &amp; social");
  // Theme has 5 filter slots; doc has 4 — drop the leftover productivity pill.
  s = s.split('<span class="filter-item" data-filter-target="productivity"> <span class="cat-name">Design &amp; social</span> </span>').join("");

  // Card-by-card via unique titles
  for (const card of CARDS) {
    // For each occurrence of the title block, we still do global title/desc/href
    s = replaceAll(s, card.titleFrom, card.titleTo);
    s = replaceAll(s, card.descFrontFrom, card.descFrontTo);
    // After front desc is replaced, front+back currently share same string —
    // so both became front. Put expanded on back by replacing within flipbox--back only.
    s = replaceAll(s, card.hrefFrom, "/contact/");
  }

  // Front categories are plain text inside .pxl-post--category (no <a>)
  const frontCats = [
    ["Property Management", CARDS[0].catFrontTo],
    ["Education", CARDS[1].catFrontTo],
    ["Biotechnology", CARDS[2].catFrontTo],
    ["Property Management", CARDS[3].catFrontTo],
  ];
  let fi = 0;
  s = s.replace(
    /<div class="pxl-post--category">([^<]*)<\/div>/g,
    (full, cat) => {
      if (fi >= frontCats.length) return full;
      const expected = frontCats[fi][0];
      const to = frontCats[fi][1];
      fi++;
      if (cat.trim() !== expected) {
        console.warn(`front cat mismatch: got ${cat}, expected ${expected}`);
      }
      return `<div class="pxl-post--category">${to}</div>`;
    },
  );
  console.log("front cats patched:", fi);

  // Back-face category link texts (leave href paths; change visible labels)
  s = replaceAll(s, 'rel="tag">Property Management</a>', 'rel="tag">Development</a>');
  s = replaceAll(s, 'rel="tag">Biotechnology</a>', 'rel="tag">Development</a>');
  s = replaceAll(s, 'rel="tag">Healthcare</a>', 'rel="tag">Search</a>');
  s = replaceAll(s, 'rel="tag">Education</a>', 'rel="tag">Design &amp; social</a>');

  // Back descriptions: currently equal to front after earlier replace.
  // Swap back-face content divs to expanded copy by walking flipbox--back blocks.
  const backs = [
    CARDS[0].descBackTo,
    CARDS[1].descBackTo,
    CARDS[2].descBackTo,
    CARDS[3].descBackTo,
  ];
  let bi = 0;
  s = s.replace(
    /<div class="pxl-post--holder pxl-flipbox--back">[\s\S]*?<div class="pxl-post--content">([\s\S]*?)<\/div>/g,
    (full, content) => {
      if (bi >= backs.length) return full;
      const next = full.replace(
        `<div class="pxl-post--content">${content}</div>`,
        `<div class="pxl-post--content"> ${backs[bi]}</div>`,
      );
      bi++;
      return next;
    },
  );
  console.log("back descs patched:", bi);

  s = replaceAll(s, "Explore More", "Discuss your project");

  return s;
});

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) fs.writeFileSync(RAW, html);

const verify = [
  "Project examples",
  "What a useful first project looks like.",
  "A quote request that reaches the inbox",
  "A service page for the right customer",
  "One less step for the field team",
  "One offer across three formats",
  "Development · Example 01",
  "Search · Example 02",
  "Design & social · Example 04",
  "Submit a test enquiry",
  "Discuss your project",
  "See the journey from the",
  "Share House Manager",
  "AI Chatbot",
];
console.log("--- verify ---");
for (const v of verify) console.log(html.includes(v) ? "Y" : "N", v);
console.log("Done.");
