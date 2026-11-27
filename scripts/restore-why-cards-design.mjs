/**
 * Restore original Why card widget markup (borders/shapes/icons) by data-id,
 * then swap only title/description strings.
 */
import fs from "fs";
import path from "path";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");
const ORIG = path.join(process.cwd(), "content/pages/home-ai-consulting.json");

const WIDGET_IDS = ["3adc524", "fb67d2e", "193fe6d", "bdd2bfa"];

const CARD_COPY = [
  {
    fromTitle: "Strategic Creativity",
    toTitle: "Am I in the right place?",
    fromDesc:
      "We combine creativity with purpose, aligning every website, campaign and design with your brand vision.",
    toDesc: "Name the service in words the customer already uses.",
  },
  {
    fromTitle: "Engagement-Driven Approach",
    toTitle: "Does this fit my situation?",
    fromDesc:
      "Our solutions are built to attract, engage and convert while helping businesses connect with their audience.",
    toDesc:
      "Explain who it suits, where it is available and what it covers.",
  },
  {
    fromTitle: "Responsive &amp; Scalable Solutions",
    toTitle: "What happens next?",
    fromDesc:
      "We deliver flexible digital solutions designed for performance, scalability and long-term success.",
    toDesc:
      "Describe what to include in the enquiry and how to get in touch.",
    fromTitleAlt: "Responsive & Scalable Solutions",
  },
  {
    fromTitle: "Clear &amp; Reliable Communication",
    toTitle: "Can I do it right here?",
    fromDesc:
      "We keep clients informed through transparent communication, timely updates and smooth collaboration.",
    toDesc: "Keep the call or email action usable on a small screen.",
    fromTitleAlt: "Clear & Reliable Communication",
  },
];

function extractWidget(html, id) {
  const marker = `elementor-element-${id}`;
  const start = html.indexOf(marker);
  if (start === -1) return null;
  // walk back to opening <div
  const open = html.lastIndexOf("<div", start);
  if (open === -1) return null;

  // balance divs from open
  let i = open;
  let depth = 0;
  while (i < html.length) {
    if (html.startsWith("<div", i)) {
      depth++;
      i = html.indexOf(">", i) + 1;
      continue;
    }
    if (html.startsWith("</div>", i)) {
      depth--;
      i += 6;
      if (depth === 0) return html.slice(open, i);
      continue;
    }
    i++;
  }
  return null;
}

function applyCopy(widgetHtml, copy) {
  let w = widgetHtml;
  const titleFrom = copy.fromTitleAlt && w.includes(copy.fromTitleAlt)
    ? copy.fromTitleAlt
    : copy.fromTitle;
  if (!w.includes(titleFrom)) {
    // already updated?
    if (w.includes(copy.toTitle)) {
      // still ensure desc
    } else {
      throw new Error(`Title missing: ${titleFrom}`);
    }
  } else {
    w = w.replace(titleFrom, copy.toTitle);
  }
  if (w.includes(copy.fromDesc)) {
    w = w.replace(copy.fromDesc, copy.toDesc);
  } else if (!w.includes(copy.toDesc)) {
    throw new Error(`Desc missing for: ${copy.toTitle}`);
  }
  return w;
}

function patch(html, origHtml) {
  let out = html;
  for (let i = 0; i < WIDGET_IDS.length; i++) {
    const id = WIDGET_IDS[i];
    const origW = extractWidget(origHtml, id);
    const curW = extractWidget(out, id);
    if (!origW || !curW) throw new Error(`Widget not found: ${id}`);
    const nextW = applyCopy(origW, CARD_COPY[i]);
    out = out.replace(curW, nextW);
    console.log(`restored widget ${id} -> ${CARD_COPY[i].toTitle}`);
  }

  // header strings if still original
  const headerSwaps = [
    ["Why Choose Us", "Why this approach"],
    [
      'Digital Solutions That Engage and <span class="pxl-title--highlight "> Convert </span>',
      'See the journey from the <span class="pxl-title--highlight "> customer’s phone. </span>',
    ],
  ];
  for (const [from, to] of headerSwaps) {
    if (out.includes(from)) out = out.split(from).join(to);
  }
  // intro paragraph
  const introFrom =
    "At DigiTechDev, we provide innovative digital solutions tailored to businesses of all sizes. From strategy to execution, our mission is to help our clients thrive in the digital landscape. Every project is an opportunity to combine creativity, technology, and expertise to deliver measurable results.";
  const introTo =
    "Take a service enquiry. These are the four questions the experience needs to answer before someone is ready to call.";
  if (out.includes(introFrom)) out = out.split(introFrom).join(introTo);

  return out;
}

const orig = JSON.parse(fs.readFileSync(ORIG, "utf8"));
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = patch(page.bodyHtml, orig.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) fs.writeFileSync(RAW, page.bodyHtml);
console.log("Done — original card shells restored, content reapplied.");
