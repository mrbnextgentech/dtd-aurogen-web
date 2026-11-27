import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(root, "content/pages/our-services.json");
const RAW = path.join(root, "content/raw-html/our-services.html");

const BANNER_DESC =
  "Our services are crafted to amplify your digital presence, captivate your audience, and deliver real results. Here's how we bring value to your brand.";

const FEATURES = [
  {
    title: "Strategic Creativity",
    desc: "We combine creativity with purpose to align every website, campaign, and design with your brand vision.",
  },
  {
    title: "Engaging Experiences",
    desc: "We create visually compelling digital experiences that capture attention and build audience trust.",
  },
  {
    title: "Results-Driven Approach",
    desc: "We use performance-focused strategies that help businesses attract, engage, and convert audiences.",
  },
  {
    title: "Brand-Focused Solutions",
    desc: "Every project reflects your brand identity and supports your specific business goals.",
  },
];

const SERVICES = [
  {
    title: "Social Media Marketing",
    desc: "Grow your brand online with strategic social media management. We create engaging content, boost visibility, and connect you with your audience.",
    bullets: ["Social media management", "Engaging content", "Audience engagement"],
    href: "https://digitechdev.com.au/services/digital-marketing/social-media-marketing/",
  },
  {
    title: "Website Design & Development",
    desc: "We craft responsive, modern websites that look great and perform flawlessly. Our designs focus on user experience, functionality, and results.",
    bullets: ["Responsive website design", "User-friendly experiences", "Performance-focused development"],
    href: "https://digitechdev.com.au/services/development/website-design-development/",
  },
  {
    title: "Mobile App Development",
    desc: "Bring your business to your audience with custom mobile apps. We build fast, intuitive applications designed to drive engagement on iOS and Android.",
    bullets: ["Custom mobile applications", "iOS and Android development", "Intuitive user experiences"],
    href: "https://digitechdev.com.au/services/development/mobile-app-development/",
  },
  {
    title: "Graphics Designing",
    desc: "Make a lasting impression with eye-catching visuals. We create graphics that communicate your brand's story clearly and creatively.",
    bullets: ["Logo and brand visuals", "Marketing materials", "Digital graphics"],
    href: "https://digitechdev.com.au/services/design/graphics-designing/",
  },
  {
    title: "SEO (Search Engine Optimization)",
    desc: "We optimize your website to improve search visibility and attract organic traffic, focusing on credibility and long-term business growth.",
    bullets: ["Search visibility", "Organic traffic", "Long-term growth"],
    href: "https://digitechdev.com.au/services/digital-marketing/search-engine-optimization/",
  },
  {
    title: "Healthcare & Financial Services",
    desc: 'We support businesses with medical billing, bookkeeping, accounting, reconciliations, and financial reporting. Explore <a href="https://digitechdev.com.au/services/healthcare/medical-billing/">Medical Billing</a> and <a href="https://digitechdev.com.au/services/financial/accounting-financial-management/">Accounting &amp; Financial Management</a>.',
    bullets: ["Medical Billing", "Accounting & Financial Management", "Reporting and reconciliations"],
    href: "https://digitechdev.com.au/services/",
    bulletHrefs: [
      "https://digitechdev.com.au/services/healthcare/medical-billing/",
      "https://digitechdev.com.au/services/financial/accounting-financial-management/",
      null,
    ],
  },
];

const STEPS = [
  {
    title: "Discover & Understand",
    desc: "We learn about your business, goals, and audience to identify the right digital solutions.",
  },
  {
    title: "Plan & Strategize",
    desc: "We develop a clear plan combining creative design, technology, and marketing strategies.",
  },
  {
    title: "Design, Develop & Execute",
    desc: "We turn ideas into engaging designs, functional digital products, and targeted campaigns.",
  },
  {
    title: "Launch, Optimize & Grow",
    desc: "We monitor performance, refine strategies, and support your continued digital growth.",
  },
];

const PRICING_LEFT = [
  "Website and Mobile App Development",
  "SEO and Social Media Marketing",
  "Graphics Designing and Branding",
  "Healthcare and Financial Services",
];

const PRICING_CARDS = [
  {
    title: "Digital Services",
    desc: "Websites, mobile applications, digital marketing, SEO, and graphic design for your business.",
    features: [
      "Website Development",
      "Mobile App Development",
      "Social Media Marketing",
      "SEO Services",
      "Graphics Designing",
    ],
  },
  {
    title: "Business Support",
    desc: "Medical billing and financial management services that help businesses improve operational efficiency.",
    features: [
      "Medical Billing",
      "Revenue Cycle Management",
      "Accounting and Bookkeeping",
      "Financial Reporting",
      "Reconciliations",
    ],
  },
];

const FOOTER_MAP = {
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
  Development: "Social Media Marketing",
  "Data Science": "Graphics Designing",
  "Graphic Design": "Graphics Designing",
  Prediction: "SEO",
  "Mobile App Development": "Mobile App Development",
};

function letterSpans(text) {
  return text
    .split("")
    .map((ch) =>
      ch === " " ? '<span class="spacer">&nbsp;</span>' : `<span>${ch}</span>`
    )
    .join("");
}

function setContentText($el, text) {
  const svg = $el.find("svg").first();
  if (svg.length) {
    $el.html(svg.toString() + " " + text);
  } else {
    $el.text(text);
  }
}

function fixBtn($, fromLabels, toLabel, href) {
  const fromSet = new Set(fromLabels.map((s) => s.toLowerCase()));
  $("a").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (!fromSet.has(t.toLowerCase()) && t.toLowerCase() !== toLabel.toLowerCase()) return;
    const textSpan = $(el)
      .find("span")
      .filter((__, s) => {
        const st = $(s).text().replace(/\s+/g, " ").trim();
        return fromSet.has(st.toLowerCase()) || st.toLowerCase() === toLabel.toLowerCase();
      })
      .first();
    if (textSpan.length && textSpan.find("span").length > 2) {
      textSpan.html(" " + letterSpans(toLabel));
    } else if ($(el).children("span").length > 5) {
      const prefix = (($(el).html() || "").match(/^(\s*(?:<svg[\s\S]*?<\/svg>\s*)*)/i) || ["", ""])[1];
      $(el).html(prefix + " " + letterSpans(toLabel));
    } else {
      // plain / simple label
      const hasLetterSpans = $(el).find("span > span").length > 2;
      if (!hasLetterSpans) {
        // keep structure: replace visible text nodes carefully
        $(el).find("[data-text]").attr("data-text", toLabel);
      }
    }
    $(el).find("[data-text]").attr("data-text", toLabel);
    if (href) $(el).attr("href", href);
  });
}

// Restore from raw
const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const raw = fs.readFileSync(RAW, "utf8");
const $raw = cheerio.load(raw, { decodeEntities: false });
page.bodyHtml = $raw("body").html();
page.title = "Our Services – DigiTechDev";
page.description = BANNER_DESC;

const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

// --- 01 Banner ---
const bh = $('[data-id="ed0a794"]').find("h1,h2,h3,h4").first();
if (bh.length) {
  bh.text(" Our Services");
} else {
  $("h1")
    .filter((_, el) => /^Our Services$/i.test($(el).text().trim()))
    .first()
    .text(" Our Services");
}
const bd = $('[data-id="086dff0"]');
if (bd.length) {
  const p = bd.find("p").first();
  if (p.length) p.text(BANNER_DESC);
  else bd.find(".pxl-text-editor .pxl-item--inner, .pxl-item--inner").first().text(BANNER_DESC);
}
$(".pxl-breadcrumb").html(
  `<li><a class="breadcrumb-entry" href="/">Home</a></li><li><span class="breadcrumb-entry">Our Services</span></li>`
);

// --- 02 Features ---
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/\[?\s*Feature\s*\]?/i.test(t) && t.length < 24) {
    $(el).html($(el).html().replace(/Feature/gi, "Why Choose Us"));
  }
});
$("h1").each((_, el) => {
  if (/Intelligent Features for Exceptional/i.test($(el).text())) {
    $(el).text("Digital Solutions That Engage and Convert");
  }
});
$(".pxl-icon-box").slice(0, 4).each((i, el) => {
  const f = FEATURES[i];
  if (!f) return;
  $(el).find(".pxl-item--title").first().text(f.title);
  $(el).find(".pxl-item--desc").first().text(f.desc);
});

// --- 03 Services grid intro ---
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/\[?\s*Services?\s*\]?/i.test(t) && t.length < 24 && !/Why Choose/i.test(t)) {
    $(el).html($(el).html().replace(/Services?/gi, "Our Services"));
  }
});
$("h1").each((_, el) => {
  if (/Explore the World of AI/i.test($(el).text())) {
    $(el).text("Where Strategy Meets Digital Success");
  }
});

// Grid supporting description (theme often has no dedicated slot — add under heading)
const GRID_DESC =
  "At DigiTechDev, we blend strategic thinking with innovative digital solutions to help brands thrive. Your journey to success starts here.";
$("h1").each((_, el) => {
  if (!/Where Strategy Meets Digital Success/i.test($(el).text())) return;
  const inner = $(el).closest(".pxl-heading--inner, .pxl-heading");
  if (inner.find(".dtd-services-desc").length) {
    inner.find(".dtd-services-desc").text(GRID_DESC);
  } else {
    $(el).after(
      `<p class="dtd-services-desc" style="margin-top:12px;max-width:640px;">${GRID_DESC}</p>`
    );
  }
});

// Service cards (unique by first occurrence order in grid)
const gridCards = $(".pxl-grid-item.pxl-flipbox, .pxl-grid-item")
  .filter((_, el) => $(el).find(".pxl-post--title").length > 0)
  .toArray();
const uniqueCards = [];
const seenTitles = new Set();
for (const el of gridCards) {
  const title = $(el).find(".pxl-post--title").first().text().replace(/\s+/g, " ").trim();
  if (!title || seenTitles.has(title)) continue;
  // skip nav/footer noise
  if (title.length > 80) continue;
  seenTitles.add(title);
  uniqueCards.push(el);
}

uniqueCards.slice(0, SERVICES.length).forEach((el, i) => {
  const s = SERVICES[i];
  if (!s) return;
  const $el = $(el);

  $el.find(".pxl-post--title a, .pxl-post--title").each((_, n) => {
    if ($(n).is("a")) $(n).text(s.title);
    else if (!$(n).find("a").length) $(n).text(s.title);
    else $(n).find("a").text(s.title);
  });

  $el.find(".pxl-post--content").each((_, n) => {
    $(n).html(" " + s.desc);
  });

  $el.find("ul.multi-text").each((_, ul) => {
    const lis = $(ul).find("li");
    s.bullets.forEach((b, bi) => {
      let $li = lis.eq(bi);
      if (!$li.length) {
        $li = $(lis.last()).clone();
        $(ul).append($li);
      }
      const href = s.bulletHrefs?.[bi];
      if (href) $li.html(` <a href="${href}">${b}</a>`);
      else $li.text(" " + b);
    });
    // remove extra lis beyond bullets
    lis.each((bi, li) => {
      if (bi >= s.bullets.length) $(li).remove();
    });
  });

  $el.find('a[href*="/service/"], a.btn--readmore, .pxl-post--featured a, .pxl-post--title a').attr(
    "href",
    s.href
  );
});

// Explore more → keep label, point to services/contact as appropriate
fixBtn($, ["Explore more", "Explore More"], "Explore More", "/our-services/");

// --- 04 How we work ---
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/How we work/i.test(t) && t.length < 30) {
    $(el).html($(el).html().replace(/How we work/gi, "How We Work"));
  }
});
$("h1").each((_, el) => {
  if (/AI Strategy Building/i.test($(el).text())) {
    $(el).text("Our 4-Step Digital Success Process");
  }
});
$(".pxl-process").each((i, el) => {
  const step = STEPS[i];
  if (!step) return;
  $(el).find(".pxl-item--title").first().text(step.title);
  $(el).find(".pxl-item--description").first().text(step.desc);
});

// --- 05 Pricing ---
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/\[?\s*Pricing\s*\]?/i.test(t) && t.length < 24) {
    $(el).html($(el).html().replace(/Pricing/gi, "Our Services"));
  }
});
$("h1,h2,.pxl-item--title").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Only pay for what you use|Digital Solutions Tailored/i.test(t)) {
    $(el).text("Digital Solutions Tailored to Your Business");
  }
});
$('[data-id="c0b2ea5"]').find("h1,h2,.pxl-item--title").first().text(
  "Digital Solutions Tailored to Your Business"
);
$('[data-id="e21efe6"]').each((_, el) => {
  const inner = $(el).find(".pxl-item--inner, .pxl-text-editor .pxl-item--inner, p").first();
  const target = inner.length ? inner : $(el);
  target.text(
    "Every business has unique goals. At DigiTechDev, we provide digital services tailored to your needs, from websites and mobile applications to marketing, design, and business support."
  );
});
$('[data-id="be2277f"] .pxl--item').each((i, el) => {
  const text = PRICING_LEFT[i];
  if (!text) return;
  const content = $(el).find(".pxl-item-content");
  if (content.length) {
    const label = content.find("label").first();
    content.html((label.length ? label.toString() : "") + " " + text);
  }
});

fixBtn($, ["Get started", "Get Started"], "Get a Quote", "/contact/");

$(".pxl-pricing").each((i, el) => {
  const card = PRICING_CARDS[i];
  if (!card) return;
  const $el = $(el);

  $el.find(".pxl-item--title").first().text(card.title);
  $el.find(".pxl-item-description, .pxl-item--description").first().text(card.desc);

  // Replace price with Custom Quote (no fixed pricing)
  const price = $el.find(".pxl-item--price").first();
  if (price.length) {
    price.html(' Custom Quote <span class="time"></span>');
  }

  // Popular badge → enquiry label
  $el.find(".pxl-popular").text("Enquiry");

  // Features: ensure enough rows, then set text
  const featureWrap = $el.find(".pxl-item--feature").first();
  let rows = featureWrap.children("div").toArray();
  while (rows.length < card.features.length && rows.length > 0) {
    const clone = $(rows[rows.length - 1]).clone();
    featureWrap.append(clone);
    rows = featureWrap.children("div").toArray();
  }
  rows.forEach((row, ri) => {
    const feat = card.features[ri];
    if (!feat) {
      $(row).remove();
      return;
    }
    const content = $(row).find(".content").first();
    if (content.length) setContentText(content, feat);
    else setContentText($(row), feat);
  });

  // Button
  $el.find("a").each((_, a) => {
    const t = $(a).text().replace(/\s+/g, " ").trim();
    if (/chosse this plan|choose this plan|request a quote|get started/i.test(t)) {
      const spans = $(a).find("span");
      if (spans.length > 3) {
        // letter-span style
        const textSpan = spans
          .filter((__, s) => $(s).find("span").length > 2)
          .first();
        if (textSpan.length) textSpan.html(" " + letterSpans("Request a Quote"));
        else $(a).html(letterSpans("Request a Quote"));
      } else {
        $(a).text("Request a Quote");
      }
      $(a).attr("href", "/contact/");
      $(a).find("[data-text]").attr("data-text", "Request a Quote");
    }
  });
});

// --- 06 CTA ---
$("h1").each((_, el) => {
  if (/Connect with Us to Explore Chatbot/i.test($(el).text())) {
    $(el).text("Experience The DigiTechDev Advantage");
  }
});
$("p, .pxl-item--description").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/experts are here to answer|help you find the right/i.test(t) && t.length < 200) {
    $(el).text(
      "Elevate your digital presence with DigiTechDev, where smart strategy, creative innovation, and reliable execution come together to deliver real results."
    );
  }
});

let html = $("body").html() || $.root().html();
const ctaPlain = [
  ["Get Expert Guidance", "Business Growth"],
  ["Tailored Solutions", "Expert Team"],
  ["Quick Support Service", "Satisfaction Guaranteed"],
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
for (const [from, to] of ctaPlain) {
  if (html.includes(from)) html = html.split(from).join(to);
}
html = html
  .split('data-text="Start Free Trial"')
  .join('data-text="Book Your Service Now"')
  .split('data-text="Get started"')
  .join('data-text="Get a Quote"')
  .split('data-text="Get Started"')
  .join('data-text="Get a Quote"');

const $2 = cheerio.load(html, { decodeEntities: false });
fixBtn($2, ["Start Free Trial", "Book Your Service Now"], "Book Your Service Now", "/contact/");
fixBtn($2, ["View All Services", "Contact Us"], "Contact Us", "/contact/");
fixBtn($2, ["Get a Quote"], "Get a Quote", "/contact/");
fixBtn($2, ["Explore More", "Explore more"], "Explore More", "/our-services/");

// Footer
$2("#pxl-footer-elementor a, .pxl-footer a, footer a").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (FOOTER_MAP[t]) $2(el).text(FOOTER_MAP[t]);
});

// Newsletter note (keep form; soft copy if present)
$2("p, .pxl-item--description").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (/subscribe to our newsletter|weekly insights|join our newsletter/i.test(t) && t.length < 180) {
    $2(el).text("Stay in touch with DigiTechDev for project updates and digital tips.");
  }
});

page.bodyHtml = $2("body").html() || $2.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

// Verify
const $v = cheerio.load(page.bodyHtml, { decodeEntities: false });
const text = $v.root().text().replace(/\s+/g, " ");
const serviceTitles = $v(".pxl-grid-item .pxl-post--title")
  .map((_, el) => $v(el).text().replace(/\s+/g, " ").trim())
  .get()
  .filter((t, i, arr) => t && arr.indexOf(t) === i);
console.log({
  banner: /amplify your digital presence/.test(text),
  features: /Strategic Creativity/.test(text) && /Brand-Focused Solutions/.test(text),
  gridHeading: /Where Strategy Meets Digital Success/.test(text),
  social: /Social Media Marketing/.test(text),
  healthcare: /Healthcare & Financial Services/.test(text),
  process: /Discover & Understand/.test(text) && /Launch, Optimize & Grow/.test(text),
  noFixedPrice: !/\$\s*4,?200/.test(text) && !/\$\s*10,?500/.test(text),
  customQuote: /Custom Quote/.test(text),
  advantage: /Experience The DigiTechDev Advantage/.test(text),
  book: /Book Your Service Now/.test(text),
  startFree: /Start Free Trial/.test(text),
  phone: /\+61 431 887 100/.test(text),
  uniqueServices: serviceTitles.slice(0, 8),
});
