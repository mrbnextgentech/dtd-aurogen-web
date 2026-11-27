import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/contact.json");
const RAW = path.join(root, "content/raw-html/contact.html");
const ORIGIN = "https://auregon.bravisthemes.com";

function rewriteHtmlUrls(html) {
  return html
    .replaceAll(`${ORIGIN}/wp-content/`, "/__remote_wp_content__/")
    .replaceAll("https://auregon.bravisthemes.com/wp-content/", "/__remote_wp_content__/")
    .replaceAll(ORIGIN, "")
    .replaceAll("https://auregon.bravisthemes.com", "")
    .replaceAll("http://auregon.bravisthemes.com", "")
    .replaceAll("/__remote_wp_content__/", `${ORIGIN}/wp-content/`);
}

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
const raw = fs.readFileSync(RAW, "utf8");
const $raw = cheerio.load(raw, { decodeEntities: false });
$raw(
  "#wpadminbar, .pxl-hidden-template, .skip-link, .demo-purchase, .tf-notice, .cd-top.purchase"
).remove();

page.bodyHtml = rewriteHtmlUrls($raw("body").html() || "");
page.title = "Contact – DigiTechDev";
page.description = BANNER_DESC;

function letterSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " " ? '<span class="spacer">&nbsp;</span>' : `<span>${ch}</span>`
    )
    .join("");
}

const PLAIN = [
  [
    "We design and deliver AI-driven platforms that automate workflows, enhance customer experiences, and unlock new growth opportunities.",
    BANNER_DESC,
  ],
  ["We’re always here to help you.", INTRO_HEADING],
  ["We're always here to help you.", INTRO_HEADING],
  ["Speak with an Ai Consultant", "Speak With Our Team"],
  ["+ (123) 1800-234-5678", "+61 431 887 100"],
  ["tel:+ (123) 1800-234-5678", "tel:+61 431 887 100"],
  ["Get in touch with us", "Get In Touch With Us"],
  ["aigenix@gmail.com", "admin@digitechdev.com"],
  ["mailto:aigenix@gmail.com", "mailto:admin@digitechdev.com"],
  [
    "USA, New York – 1060 Str. First Avenue 1",
    "11 Glendale St, Surrey Hills, VIC, Australia",
  ],
  [
    "Mon-sat: 7:00am - 9:00pm Sun: 7:00am - 9:00pm",
    "Contact Our Team for Availability",
  ],
  [">Call us<", ">Call Us<"],
  [">Email us<", ">Email Us<"],
  [">Our location<", ">Our Location<"],
  [">Business hour<", ">Business Hours<"],
  [
    "Reach out to our team and let’s start a conversation.",
    FORM_INTRO,
  ],
  [
    "Reach out to our team and let's start a conversation.",
    FORM_INTRO,
  ],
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

let html = page.bodyHtml;
for (const [from, to] of PLAIN) {
  if (html.includes(from)) html = html.split(from).join(to);
}

const $ = cheerio.load(html, { decodeEntities: false });

// Banner semantics
const bh = $('[data-id="ed0a794"]').find("h1,h2,h3,h4").first();
if (bh.length) {
  bh.replaceWith(
    `<h1 class="${bh.attr("class") || ""}" data-wow-delay="${bh.attr("data-wow-delay") || "150ms"}"> Contact</h1>`
  );
}
const bd = $('[data-id="086dff0"]');
const bp = bd.find("p").first();
if (bp.length) bp.text(BANNER_DESC);
$(".pxl-breadcrumb").html(
  `<li><a class="breadcrumb-entry" href="/">Home</a></li><li><span class="breadcrumb-entry">Contact</span></li>`
);

// Intro description under left heading (not form)
$("h1")
  .filter((_, el) => /Let's Connect And Create Something Great/i.test($(el).text()))
  .first()
  .each((_, el) => {
    const col = $(el).closest(".e-con, .elementor-element");
    col.find("p").each((__, p) => {
      if ($(p).closest(".pxl-contact-form, .pxl-contact-meta").length) return;
      const t = $(p).text().replace(/\s+/g, " ").trim();
      if (t.length > 60) $(p).text(INTRO_DESC);
    });
  });

$(".pxl-contact-meta p").text(FORM_INTRO);

$("select").each((_, el) => {
  const $sel = $(el);
  const ph = $sel.find("option").first().text().trim() || "Select a service";
  $sel.empty();
  $sel.append(`<option value="">${ph}</option>`);
  for (const s of SERVICES) $sel.append(`<option value="${s}">${s}</option>`);
});

$("iframe[src*='maps'], iframe[src*='google']").each((_, el) => {
  $(el).attr("src", MAP_SRC);
  $(el).attr(
    "title",
    "DigiTechDev Head Office — 11 Glendale St, Surrey Hills, Victoria, Australia"
  );
});

$("a[href*='maps.app.goo.gl'], a[href*='google.com/maps']").attr(
  "href",
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(MAP_QUERY)
);

// Head Office / Working Hours subtitles in cards
$(".pxl-icon-box4 .pxl-item--inner-content, .pxl-icon-box .pxl-item--inner-content").each(
  (_, el) => {
    const title = $(el).find(".pxl-item--title, h4").first().text().trim();
    const desc = $(el).find(".pxl-item--description").first();
    if (!desc.length) return;
    if (/Our Location/i.test(title)) {
      const t = desc.text().replace(/\s+/g, " ").trim();
      if (t.includes("Glendale") && !/Head Office/i.test($(el).text())) {
        desc.html(`Head Office<br>${t}`);
      }
    }
    if (/Business Hours/i.test(title)) {
      const t = desc.text().replace(/\s+/g, " ").trim();
      if (/Availability/i.test(t) && !/Working Hours/i.test($(el).text())) {
        desc.html(`Working Hours<br>${t}`);
      }
    }
  }
);

// CTA letter buttons
function fixBtn(labelFrom, labelTo, href) {
  $("a").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t !== labelFrom && t !== labelTo) return;
    if (!$(el).closest("footer, .e-con").text().includes("Let's Connect And Create Something Great") &&
        !$(el).closest("footer").length) {
      // still allow footer CTA area
    }
    const textSpan = $(el)
      .find("span")
      .filter((__, s) => {
        const st = $(s).text().replace(/\s+/g, " ").trim();
        return st === labelFrom || st === labelTo;
      })
      .first();
    if (textSpan.length && textSpan.find("span").length > 2) {
      textSpan.html(" " + letterSpans(labelTo));
    }
    if (href) $(el).attr("href", href);
  });
}
fixBtn("Start Free Trial", "Get a Quote", "/contact/");
fixBtn("View All Services", "View All Services", "/our-services/");

// Footer service labels
$("footer a, footer span").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (t === "Web Development" || t === "Deep learning") $(el).text("Website Development");
  if (t === "Graphic Design") $(el).text("Graphics Designing");
});

$("p, .pxl-item--description").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/subscribe to our newsletter|weekly insights|join our newsletter/i.test(t) && t.length < 180) {
    $(el).text("Stay in touch with DigiTechDev for project updates and digital tips.");
  }
});

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $v.root().text().replace(/\s+/g, " ");
const cards = $v(".elementor-widget-pxl_icon_box")
  .toArray()
  .slice(0, 8)
  .map((el, i) => `${i}:${$v(el).text().replace(/\s+/g, " ").trim().slice(0, 90)}`);
console.log({
  banner: /impactful digital solutions/.test(text),
  intro: /great communication is the foundation/.test(text),
  phone: /\+61 431 887 100/.test(text),
  email: /admin@digitechdev\.com/.test(text),
  address: /Glendale/.test(text),
  headOffice: /Head Office/.test(text),
  workingHours: /Working Hours/.test(text),
  formIntro: /DigiTechDev \| Reach out/.test(text),
  services: SERVICES.every((s) => page.bodyHtml.includes(s)),
  mapOk: page.bodyHtml.includes("Surrey") && !page.bodyHtml.includes("London Eye"),
  getQuote: /Get a Quote/.test(text),
  startFreeGone: !/Start Free Trial/.test(text),
  cardBroken: cards.some((c) => /^[0-9]+:Speak With Our Team$/.test(c)),
});
console.log(cards);
console.log(
  "options",
  $v("select option")
    .map((_, el) => $v(el).text())
    .get()
);
