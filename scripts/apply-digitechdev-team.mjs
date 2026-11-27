import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/creative-team.json");

const BANNER_DESC =
  "A focused team combining strategy, delivery, and engineering to build reliable, high-impact digital solutions.";

const MEMBERS = [
  {
    name: "Bill",
    role: "COO",
    desc: "Managing operations while crafting brand-aligned graphics that elevate identity, engagement, and market presence.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/Untitled-design-4-3-e1769152090905.jpg",
    filter: "leadership",
    hidden: false,
  },
  {
    name: "Aki",
    role: "Senior Accountant",
    desc: "Managing accounts, invoicing, reconciliations, payroll, reporting, compliance, and communications.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/AkifCanva-e1774349673775.jpg",
    filter: "finance",
    hidden: false,
  },
  {
    name: "Alex",
    role: "Full Stack Engineer",
    desc: "Building scalable, high-performance web apps with React, Next.js, Node.js, and TypeScript.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/Untitled-design-2-2-e1769152901732.jpg",
    filter: "engineering",
    hidden: false,
  },
  {
    name: "Hannah",
    role: "Website Developer",
    desc: "Helping businesses generate leads through WordPress websites, funnels, e-commerce, and GHL.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/Hifza-Canva-e1769079991783.jpg",
    filter: "engineering",
    hidden: false,
  },
  {
    name: "Sophie",
    role: "Educational Consultant",
    desc: "Creating educational content and strategies that support learning, innovation, and long-term success.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/sanaCanva-scaled-e1769074788384.jpg",
    filter: "consulting",
    hidden: false,
  },
  {
    name: "Daniel",
    role: "Graphic Designer",
    desc: "Creating digital and print assets and social media creatives using Adobe Photoshop and Illustrator.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/01/jawadCanva-e1769153013321.jpg",
    filter: "design",
    hidden: false,
  },
  {
    name: "Zeeshan",
    role: "Social Media Specialist",
    desc: "Data-driven digital marketer creating high-impact campaigns that boost engagement and brand consistency.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/09/Zeeshan-DTD.png",
    filter: "marketing",
    hidden: true,
  },
  {
    name: "Muhammad Tahir",
    role: "Graphic Designer",
    desc: "Crafting visually compelling designs that boost brand consistency and audience engagement.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/09/Tahir-DTD.png",
    filter: "design",
    hidden: true,
  },
  {
    name: "Kashif",
    role: "SEO Specialist",
    desc: "Optimizing content and strategies to boost organic visibility, rankings, and measurable traffic growth.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/09/kashif-png.png",
    filter: "marketing",
    hidden: true,
  },
  {
    name: "Syed Hamza",
    role: "Accounts Executive",
    desc: "Managing client relationships and financial records to drive business growth and client satisfaction.",
    img: "https://digitechdev.com.au/wp-content/uploads/2026/09/Hassan-DTD.png",
    filter: "finance",
    hidden: true,
  },
];

const REVIEWS = [
  {
    name: "Akif Sattar",
    quote:
      "Great experience with this company. Professional team, clear communication, and excellent service. Highly recommended",
  },
  {
    name: "Bilal Bukhari",
    quote:
      "Impressed by DigiTechDev’s professionalism and timely delivery. A reliable team that consistently meets expectations.",
  },
  {
    name: "Kashif",
    quote:
      "Working with this team was a game-changer for our business. They understood our vision and delivered high-performing website.",
  },
  {
    name: "Sana",
    quote:
      "They delivered a fast WordPress site with clean UI and proper structure. Support after launch has been excellent.",
  },
];

function letterSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " " ? '<span class="spacer">&nbsp;</span>' : `<span>${ch}</span>`
    )
    .join("");
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.title = "Our Team – DigiTechDev";
page.description = BANNER_DESC;

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// --- Banner ---
const bh = $('[data-id="ed0a794"]').find("h1,h2,h3,h4").first();
if (bh.length) {
  bh.replaceWith(
    `<h1 class="${bh.attr("class") || ""}" data-wow-delay="${bh.attr("data-wow-delay") || "150ms"}"> Our Team</h1>`
  );
} else {
  $("h1,h2,h3")
    .filter((_, el) => /^Creative team$/i.test($(el).text().trim()))
    .first()
    .replaceWith(function () {
      return `<h1 class="${$(this).attr("class") || ""}"> Our Team</h1>`;
    });
}
const bd = $('[data-id="086dff0"]');
if (bd.length) {
  const p = bd.find("p").first();
  if (p.length) p.text(BANNER_DESC);
  else bd.find(".pxl-text-editor .pxl-item--inner").first().text(BANNER_DESC);
}
$(".pxl-breadcrumb").html(
  `<li><a class="breadcrumb-entry" href="/">Home</a></li><li><span class="breadcrumb-entry">Our Team</span></li>`
);

// --- Team intro ---
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/\[?\s*Team\s*\]?/i.test(t) && t.length < 20) {
    $(el).html($(el).html().replace(/Team/gi, "Our Team"));
  }
});
$("h1").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Intelligent Features for Exceptional/i.test(t)) {
    $(el).text("Meet The Experts Behind DigiTechDev");
  }
});

// Supporting line if present near grid
$(".pxl-team-grid")
  .closest(".e-con.e-parent, .e-parent")
  .find("p")
  .each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (/contribute|exceptional impact|customer service|chatbot/i.test(t) && t.length < 200) {
      $(el).text("Individually we contribute, together we create exceptional impact.");
    }
  });

// --- Filters ---
$("select").each((_, el) => {
  const $sel = $(el);
  if (!$sel.find('option[value="*"]').length && !$sel.text().includes("All Member")) return;
  $sel.empty();
  $sel.append('<option value="*">All Members</option>');
  $sel.append('<option value=".leadership">Leadership</option>');
  $sel.append('<option value=".finance">Finance</option>');
  $sel.append('<option value=".engineering">Engineering</option>');
  $sel.append('<option value=".design">Design</option>');
  $sel.append('<option value=".marketing">Marketing</option>');
  $sel.append('<option value=".consulting">Consulting</option>');
});

// --- Team cards ---
const gridInner = $(".pxl-team-grid .pxl-grid-inner, .pxl-team-grid1 .pxl-grid-inner").first();
let items = gridInner.find("> .pxl-grid-item").toArray();

// Clone a 10th card if needed
if (items.length < MEMBERS.length && items.length > 0) {
  const clone = $(items[items.length - 1]).clone();
  clone.addClass("pxl-hidden");
  gridInner.append(clone);
  items = gridInner.find("> .pxl-grid-item").toArray();
  console.log("cloned card, now", items.length);
}

items.forEach((el, i) => {
  const m = MEMBERS[i];
  if (!m) {
    $(el).remove();
    return;
  }
  const $el = $(el);
  // filter classes
  $el.removeClass(
    "ceo co-founder engineering product-design leadership finance design marketing consulting pxl-hidden"
  );
  $el.addClass(m.filter);
  if (m.hidden) $el.addClass("pxl-hidden");
  else $el.removeClass("pxl-hidden");

  // images (front + back)
  $el.find("img").each((_, img) => {
    $(img).attr("src", m.img);
    $(img).attr("alt", m.name);
    $(img).attr("title", m.name);
    $(img).removeAttr("srcset");
  });

  // names in titles and aria-labels
  $el.find("h4.pxl-item--title a, .pxl-item--title a").text(m.name);
  $el.find("h4.pxl-item--title").each((_, h) => {
    if (!$(h).find("a").length) $(h).text(m.name);
  });
  $el.find("[aria-label]").attr("aria-label", m.name);

  // role
  $el.find(".pxl-item--position").text(m.role);

  // description (front + back)
  $el.find(".pxl-item--description").text(m.desc);

  // disable unverified social links
  $el.find(".pxl-social a").each((_, a) => {
    $(a).attr("href", "#");
    $(a).attr("aria-disabled", "true");
    $(a).removeAttr("target");
  });

  // team single links → stay on team page
  $el.find('a[href*="team-single"]').attr("href", "/creative-team/");

  console.log(i, m.hidden ? "hidden" : "show", m.name, m.role);
});

// --- Join / culture section ---
$("h1").each((_, el) => {
  if (!/Join Our Team/i.test($(el).text())) return;
  $(el).text("Driven By Expertise. United By Innovation.");
});
$(".pxl-item--subtext, .pxl-item--subtitle, span").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Be part of the journey/i.test(t)) {
    $(el).html($(el).html().replace(/Be part of the journey/gi, "Meet Our Team"));
  }
});
$("p, .pxl-item--description").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/innovation thrives where curiosity|looking for passionate individuals|push boundaries/i.test(t)) {
    $(el).text(
      "At DigiTechDev, our team combines strategy, creativity, and technical expertise to deliver high-impact digital solutions. From development and design to marketing, consulting, and financial services, we work together to help businesses grow."
    );
  }
});

// Feature labels
const featureMap = [
  ["Innovative Environment", "Innovative Thinking"],
  ["Collaborative Culture", "Team Collaboration"],
  ["Career Growth", "Business Growth"],
];
let html = $("body").html() || $.root().html();
for (const [from, to] of featureMap) html = html.split(from).join(to);

const $2 = cheerio.load(html, { decodeEntities: false });

// Experience counter → 8+
$2(".pxl-counter").each((_, el) => {
  const $el = $2(el);
  if (!/Experience|Expertise|Creativity/i.test($el.text())) return;
  const val = $el.find(".pxl-counter--value");
  val.attr("data-endnumber", "8");
  val.attr("data-to-value", "8");
  val.attr("data-startnumber", "1");
  val.text("8");
  $el.find(".pxl-counter--suffix").text("+");
  $el.find(".pxl-counter--title").text("Years of Experience");
  // nearby Experience label
  $el.closest(".e-con, .elementor-element").find("h3,h4,.pxl-item--title").each((__, h) => {
    if (/^Experience$/i.test($2(h).text().trim())) $2(h).text("Experience");
  });
});
html = $2("body").html() || $2.root().html();
html = html.split("Years of Expertise, Boundless Creativity").join("Years of Experience");

const $3 = cheerio.load(html, { decodeEntities: false });

// Testimonials
$3("h1,h2,h3").each((_, el) => {
  const t = $3(el).text().replace(/\s+/g, " ").trim();
  if (/Hear from Our Partners/i.test(t)) $3(el).text("Hear From Our Clients");
});
$3(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $3(el).text().replace(/\s+/g, " ").trim();
  if (/Testimonial|Partner/i.test(t) && t.length < 30) {
    $3(el).html($3(el).html().replace(/Partners?|Testimonials?/gi, "Testimonials"));
  }
});

const testimonialWrap = $3(
  ".pxl-testimonial-carousel .pxl-swiper-wrapper, .pxl-testimonial .pxl-swiper-wrapper"
).first();
let slides = $3(
  ".pxl-testimonial-carousel .pxl-swiper-slide, .pxl-testimonial .pxl-swiper-slide"
).toArray();
while (slides.length < REVIEWS.length && slides.length > 0 && testimonialWrap.length) {
  const clone = $3(slides[slides.length - 1]).clone();
  testimonialWrap.append(clone);
  slides = $3(
    ".pxl-testimonial-carousel .pxl-swiper-slide, .pxl-testimonial .pxl-swiper-slide"
  ).toArray();
  console.log("cloned testimonial slide, now", slides.length);
}
slides.forEach((el, i) => {
  const r = REVIEWS[i];
  if (!r) return;
  const $el = $3(el);
  $el.find("h3,h4,.pxl-item--title").first().text(r.name);
  $el.find(".pxl-item--position").first().text("Client");
  $el.find(".pxl-item--desc, .pxl-item--description, blockquote, p").first().text(r.quote);
});

// CTA
$3("h1,h2").each((_, el) => {
  const t = $3(el).text().replace(/\s+/g, " ").trim();
  if (/Connect with Us to Explore Chatbot/i.test(t)) {
    $3(el).text("Let's Connect And Create Something Great");
  }
});
$3("p, .pxl-item--description").each((_, el) => {
  const t = $3(el).text().replace(/\s+/g, " ").trim();
  if (/experts are here to answer|help you find the right/i.test(t) && t.length < 200) {
    $3(el).text(
      "Have a project in mind or need expert guidance? Our team is here to help turn your ideas into impactful digital solutions."
    );
  }
});

html = $3("body").html() || $3.root().html();
const ctaPlain = [
  ["Get Expert Guidance", "Business Growth"],
  ["Tailored Solutions", "Expert Team"],
  ["Quick Support Service", "Reliable Solutions"],
  [
    "Unlock performance with data-driven campaigns, creative storytelling, and impactful branding",
    "We help businesses grow through innovative digital solutions, creative strategies, and reliable technology services.",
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
for (const [from, to] of ctaPlain) {
  if (html.includes(from)) html = html.split(from).join(to);
}
// Fix any prior "All Memberss" typo from substring replace of "All Member"
html = html.split("All Memberss").join("All Members");
html = html.replace(/>All Member</g, ">All Members<");

const $4 = cheerio.load(html, { decodeEntities: false });

// CTA buttons
function fixBtn(labelFrom, labelTo, href) {
  $4("a").each((_, el) => {
    const t = $4(el).text().replace(/\s+/g, " ").trim();
    if (t !== labelFrom && t !== labelTo) return;
    const textSpan = $4(el)
      .find("span")
      .filter((__, s) => {
        const st = $4(s).text().replace(/\s+/g, " ").trim();
        return st === labelFrom || st === labelTo;
      })
      .first();
    if (textSpan.length && textSpan.find("span").length > 2) {
      textSpan.html(" " + letterSpans(labelTo));
    }
    if (href) $4(el).attr("href", href);
    // data-text attr
    $4(el).find("[data-text]").attr("data-text", labelTo);
  });
}
fixBtn("Start Free Trial", "Get a Quote", "/contact/");
fixBtn("Get a Quote", "Get a Quote", "/contact/");
fixBtn("View All Services", "View All Services", "/our-services/");

html = $4("body").html() || $4.root().html();
html = html
  .split('data-text="Start Free Trial"')
  .join('data-text="Get a Quote"');

// Footer DigiTechDev labels (same mapping as about/contact)
const $5 = cheerio.load(html, { decodeEntities: false });
const footerMap = {
  "What We Offer": "Home",
  "Case Studies": "About Us",
  "Blog & Insights": "Our Services",
  Resources: "Our Team",
  FAQs: "Contact Us",
  About: "About Us",
  Services: "Our Team",
  Testimonials: "Contact Us",
  Pricing: "Privacy Policy",
  "Web Development": "Website Development",
  "Deep learning": "Website Development",
  Development: "Digital Marketing",
  "Data Science": "Graphics Designing",
  "Graphic Design": "Graphics Designing",
  Prediction: "Mobile App Development",
};
$5("#pxl-footer-elementor a, .pxl-footer a, footer a").each((_, el) => {
  const t = $5(el).text().replace(/\s+/g, " ").trim();
  if (footerMap[t]) $5(el).text(footerMap[t]);
});

$5("p, .pxl-item--description").each((_, el) => {
  const t = $5(el).text().replace(/\s+/g, " ").trim();
  if (/subscribe to our newsletter|weekly insights|join our newsletter/i.test(t) && t.length < 180) {
    $5(el).text("Stay in touch with DigiTechDev for project updates and digital tips.");
  }
});

page.bodyHtml = $5("body").html() || $5.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

// Verify
const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $v.root().text().replace(/\s+/g, " ");
const shown = $v(".pxl-team-grid .pxl-grid-item")
  .toArray()
  .map((el) => ({
    name: $v(el).find("h4").first().text().trim(),
    hidden: $v(el).hasClass("pxl-hidden"),
    role: $v(el).find(".pxl-item--position").first().text().trim(),
  }));
console.log({
  banner: /high-impact digital solutions/.test(text),
  experts: /Meet The Experts Behind DigiTechDev/.test(text),
  bill: /Bill/.test(text) && /COO/.test(text),
  hamza: /Syed Hamza/.test(text),
  cards: shown.length,
  visible: shown.filter((s) => !s.hidden).length,
  hidden: shown.filter((s) => s.hidden).length,
  driven: /Driven By Expertise/.test(text),
  years8: /Years of Experience/.test(text),
  akif: /Akif Sattar/.test(text),
  sana: /Sana/.test(text),
  getQuote: /Get a Quote/.test(text),
  startFree: /Start Free Trial/.test(text),
  phone: /\+61 431 887 100/.test(text),
});
console.log(shown);
