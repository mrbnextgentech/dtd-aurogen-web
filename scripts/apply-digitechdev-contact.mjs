import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/contact.json");
const RAW = path.join(root, "content/raw-html/contact.html");

const BANNER_DESC =
  "Have a project in mind or need expert guidance? Reach out today and let's turn your ideas into impactful digital solutions.";
const INTRO_HEADING = "Let's Connect And Create Something Great.";
const INTRO_DESC =
  "We believe great communication is the foundation of successful projects. Our seamless, transparent approach makes it easy to collaborate from anywhere in the world, helping you connect, grow, and succeed without boundaries.";
const FORM_INTRO =
  "DigiTechDev | Reach out to our team and let's start a conversation.";
const SERVICES = [
  "Website Development",
  "Mobile App Development",
  "Digital Marketing",
  "SEO",
  "Graphics Designing",
  "Healthcare Services",
  "Financial Services",
];
const MAP_QUERY = "11 Glendale St, Surrey Hills, Victoria, Australia";
const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&t=m&z=15&output=embed&iwloc=near`;

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const rawHtml = fs.readFileSync(RAW, "utf8");

// Restore body from raw mirror (full page HTML → extract #pxl-wapper or body inner)
const $raw = cheerio.load(rawHtml, { decodeEntities: false });
let bodyHtml =
  $raw("#pxl-wapper").parent().html() ||
  $raw("body").html() ||
  page.bodyHtml;

// If raw is full document, prefer existing page shell styles but fresh body from raw file processing
// The mirrored JSON bodyHtml is the content inside mirror root; raw-html is full page.
// Prefer re-extracting the same way process-raw did: use current page structure if raw extract fails size check.
if (!bodyHtml || bodyHtml.length < 5000) {
  console.log("fallback to current page body (raw extract too small)");
  bodyHtml = page.bodyHtml;
} else {
  // If we got full page with header scripts, try to get the mirrored body portion
  const $b = cheerio.load(bodyHtml, { decodeEntities: false });
  if ($b("#pxl-wapper").length) {
    bodyHtml = $b.root().html() || bodyHtml;
  }
}

page.title = "Contact – DigiTechDev";
page.description = BANNER_DESC;

// Start from raw contact.html body content used originally
// Re-read original contact.json from git? Use raw body: the content/pages was produced from raw.
// Safest: re-process from RAW the same nodes as in pages by taking #pxl-wapper outer HTML from raw.
const $r = cheerio.load(rawHtml, { decodeEntities: false });
const wapper = $r("#pxl-wapper");
if (wapper.length) {
  // Include loader/header/footer as in mirrored pages — full body children
  bodyHtml = $r("body").html() || wapper.toString();
}

const $ = cheerio.load(bodyHtml, { decodeEntities: false });

function letterSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " " ? '<span class="spacer">&nbsp;</span>' : `<span>${ch}</span>`
    )
    .join("");
}

function fixLetterCta($root, fromLabel, toLabel, href) {
  $root.find("a").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t !== fromLabel && t !== toLabel) return;
    const textSpan = $(el)
      .find("span")
      .filter((__, s) => {
        const st = $(s).text().replace(/\s+/g, " ").trim();
        return st === fromLabel || st === toLabel;
      })
      .first();
    if (textSpan.length && textSpan.find("span").length > 2) {
      textSpan.html(" " + letterSpans(toLabel));
    } else if ($(el).children("span").length > 5) {
      const prefix = (($(el).html() || "").match(/^(\s*(?:<svg[\s\S]*?<\/svg>\s*)*)/i) || ["", ""])[1];
      $(el).html(prefix + " " + letterSpans(toLabel));
    }
    if (href) $(el).attr("href", href);
  });
}

// Plain replacements (safe string swaps)
const PLAIN = [
  // Banner
  [
    "We design and deliver AI-driven platforms that automate workflows, enhance customer experiences, and unlock new growth opportunities.",
    BANNER_DESC,
  ],
  // Intro heading + desc (same AI sentence used in banner historically — apply carefully after banner)
  ["We’re always here to help you.", INTRO_HEADING],
  ["We're always here to help you.", INTRO_HEADING],

  // Contact cards
  ["Speak with an Ai Consultant", "Speak With Our Team"],
  ["+ (123) 1800-234-5678", "+61 431 887 100"],
  ["+(123) 1800-234-5678", "+61 431 887 100"],
  ["tel:+ (123) 1800-234-5678", "tel:+61 431 887 100"],
  ["Get in touch with us", "Get In Touch With Us"],
  ["aigenix@gmail.com", "admin@digitechdev.com"],
  ["mailto:aigenix@gmail.com", "mailto:admin@digitechdev.com"],
  ["USA, New York – 1060 Str. First Avenue 1", "11 Glendale St, Surrey Hills, VIC, Australia"],
  ["USA, New York - 1060 Str. First Avenue 1", "11 Glendale St, Surrey Hills, VIC, Australia"],
  ["Mon-sat: 7:00am - 9:00pm Sun: 7:00am - 9:00pm", "Contact Our Team for Availability"],
  ["Mon-Sat: 7:00am - 9:00pm Sun: 7:00am - 9:00pm", "Contact Our Team for Availability"],
  [">Call us<", ">Call Us<"],
  [">Email us<", ">Email Us<"],
  [">Our location<", ">Our Location<"],
  [">Business hour<", ">Business Hours<"],

  // Form
  [
    "Reach out to our team and let’s start a conversation.",
    FORM_INTRO,
  ],
  [
    "Reach out to our team and let's start a conversation.",
    FORM_INTRO,
  ],

  // CTA
  [
    "Connect with Us to Explore Chatbot Solutions",
    "Let's Connect And Create Something Great",
  ],
  [
    "Our experts are here to answer your questions and help you find the right.",
    "Have a project in mind or need expert guidance? Our team is here to help turn your ideas into impactful digital solutions.",
  ],
  ["Get Expert Guidance", "Business Growth"],
  ["Tailored Solutions", "Expert Team"],
  ["Quick Support Service", "Digital Solutions"],

  // Footer
  [
    "Unlock performance with data-driven campaigns, creative storytelling, and impactful branding",
    "We help businesses grow with smart digital services that combine strategy, creativity, and technology.",
  ],
  ["+91 6292226351", "+61 431 887 100"],
  ["tel:+91 6292226351", "tel:+61 431 887 100"],
  ["auregon@gmail.com", "admin@digitechdev.com"],
  ["mailto:auregon@gmail.com", "mailto:admin@digitechdev.com"],
  [
    "Copyright © 2026 Auregon by BravisThemes. All Rights Reserved.",
    "Copyright © DigiTechDev. All Rights Reserved.",
  ],
];

let html = $.root().html() || bodyHtml;
for (const [from, to] of PLAIN) {
  if (html.includes(from)) html = html.split(from).join(to);
}

const $2 = cheerio.load(html, { decodeEntities: false });

// Banner H1 + description widgets (same ids as about)
const bh = $2('[data-id="ed0a794"]').find("h1,h2,h3,h4").first();
if (bh.length) {
  const cls = bh.attr("class") || "";
  const delay = bh.attr("data-wow-delay") || "150ms";
  bh.replaceWith(`<h1 class="${cls}" data-wow-delay="${delay}"> Contact</h1>`);
}
const bd = $2('[data-id="086dff0"]');
if (bd.length) {
  const p = bd.find("p").first();
  if (p.length) p.text(BANNER_DESC);
  else bd.find(".pxl-text-editor").html(`<p>${BANNER_DESC}</p>`);
}
$2(".pxl-breadcrumb").html(
  `<li><a class="breadcrumb-entry" href="/">Home</a></li><li><span class="breadcrumb-entry">Contact</span></li>`
);

// Intro description: after heading replace, the intro may still have banner AI text if shared —
// set paragraph next to intro heading explicitly
$2("h1")
  .filter((_, el) => /Let's Connect And Create Something Great/i.test($2(el).text()))
  .each((_, el) => {
    const parent = $2(el).closest(".e-con, .elementor-element").parent();
    parent.find("p").each((__, p) => {
      const t = $2(p).text().replace(/\s+/g, " ").trim();
      if (
        t.includes("impactful digital solutions") ||
        t.includes("AI-driven") ||
        t.includes("great communication") ||
        (t.length > 80 && t.length < 350 && !t.includes("DigiTechDev |"))
      ) {
        // Only the intro desc under left column, not form intro
        if (!$2(p).closest(".pxl-contact-meta, .pxl-contact-form").length) {
          $2(p).text(INTRO_DESC);
        }
      }
    });
  });

// Form intro
$2(".pxl-contact-meta p").text(FORM_INTRO);

// Service options
$2("select").each((_, el) => {
  const $sel = $2(el);
  const placeholder =
    $sel.find("option").first().text().trim() || "Select a service";
  $sel.empty();
  $sel.append(`<option value="">${placeholder}</option>`);
  for (const s of SERVICES) $sel.append(`<option value="${s}">${s}</option>`);
});

// Map
$2("iframe[src*='maps'], iframe[src*='google']").each((_, el) => {
  $2(el).attr("src", MAP_SRC);
  $2(el).attr(
    "title",
    "DigiTechDev Head Office — 11 Glendale St, Surrey Hills, Victoria, Australia"
  );
});

// Location maps link on card
$2("a[href*='maps.app.goo.gl'], a[href*='google.com/maps']").each((_, el) => {
  $2(el).attr(
    "href",
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(MAP_QUERY)
  );
});

// Location / hours subtitles: inspect card descriptions
$2(".pxl-icon-box4, .elementor-widget-pxl_icon_box").each((_, el) => {
  const $el = $2(el);
  const title = $el.find(".pxl-item--title, h4").first().text().trim();
  const desc = $el.find(".pxl-item--description").first();
  if (!desc.length) return;
  if (/Our Location/i.test(title)) {
    // Ensure Head Office appears — theme may only have one description line (the address)
    const t = desc.text().replace(/\s+/g, " ").trim();
    if (t.includes("Glendale") && !t.includes("Head Office")) {
      // Keep single description as address; add subtitle via title area if theme has subtitle slot
      const sub = $el.find(".pxl-item--subtitle").first();
      if (sub.length) sub.text("Head Office");
      else desc.html(`<strong>Head Office</strong><br>${t}`);
    }
  }
  if (/Business Hours/i.test(title)) {
    const t = desc.text().replace(/\s+/g, " ").trim();
    if (/Availability/i.test(t) && !/Working Hours/i.test($el.text())) {
      const sub = $el.find(".pxl-item--subtitle").first();
      if (sub.length) sub.text("Working Hours");
      else desc.html(`<strong>Working Hours</strong><br>${t}`);
    }
  }
});

// CTA buttons
const cta = $2("h1,h2")
  .filter((_, e) =>
    /Let's Connect And Create Something Great/i.test($2(e).text())
  )
  .last()
  .closest("footer, .e-con.e-parent, .e-parent");
fixLetterCta(cta, "Start Free Trial", "Get a Quote", "/contact/");
fixLetterCta(cta, "Get a Quote", "Get a Quote", "/contact/");
fixLetterCta(cta, "View All Services", "View All Services", "/our-services/");
cta.find("a").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (t === "Start Free Trial") {
    $2(el).attr("href", "/contact/");
  }
});

// Footer service link labels
$2("footer a, footer span, footer li").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (t === "Web Development") $2(el).text("Website Development");
  if (t === "Graphic Design") $2(el).text("Graphics Designing");
  if (t === "Deep learning") $2(el).text("Website Development");
});

// Newsletter soft copy
$2("p, .pxl-item--description").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (/subscribe to our newsletter|weekly insights|join our newsletter/i.test(t) && t.length < 180) {
    $2(el).text("Stay in touch with DigiTechDev for project updates and digital tips.");
  }
});

// If page JSON historically wrapped content differently, keep stylesheets from page
page.bodyHtml = $2("body").html() || $2.root().html();

// Prefer keeping the mirrored page's bodyHtml shape: if restored raw includes extra chrome
// that duplicates layout, fall back to patching the ORIGINAL page file from disk backup.
// We overwrote from raw — ensure #pxl-wapper exists
if (!page.bodyHtml.includes("pxl-wapper")) {
  console.error("WARNING: missing pxl-wapper");
}

fs.writeFileSync(PAGE, JSON.stringify(page));

const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $v.root().text().replace(/\s+/g, " ");
console.log({
  banner: /impactful digital solutions/.test(text),
  introHead: /Let's Connect And Create Something Great/.test(text),
  introDesc: /great communication is the foundation/.test(text),
  phone: /\+61 431 887 100/.test(text),
  email: /admin@digitechdev\.com/.test(text),
  address: /Glendale/.test(text),
  hours: /Contact Our Team for Availability/.test(text),
  callCard: $v(".pxl-icon-box, .elementor-widget-pxl_icon_box")
    .toArray()
    .some((el) => /Call Us/.test($v(el).text()) && /\+61/.test($v(el).text())),
  formIntro: /DigiTechDev \| Reach out/.test(text),
  services: SERVICES.every((s) => page.bodyHtml.includes(s)),
  map: page.bodyHtml.includes("Surrey"),
  londonGone: !/London Eye/.test(page.bodyHtml),
  getQuote: /Get a Quote/.test(text),
  startFreeGone: !/Start Free Trial/.test(text),
  card0ok: !$v(".elementor-widget-container")
    .toArray()
    .some((el) => $v(el).html()?.trim() === "Speak With Our Team"),
});
console.log(
  "options",
  $v("select option")
    .map((_, el) => $v(el).text())
    .get()
);
