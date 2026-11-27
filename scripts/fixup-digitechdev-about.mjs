import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "about-us.json"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let html = page.bodyHtml;

const SWAPS = [
  [
    "We are committed to pushing the boundaries of innovation and maintaining the highest standards of excellence in everything we do. Our solutions empower businesses worldwide to achieve sustainable growth, drive meaningful impact, and stay ahead in a rapidly evolving global market. Through collaboration, creativity, and cutting-edge technology, we transform challenges into opportunities.",
    "At DigiTechDev, we believe in turning ideas into impactful, results-driven digital solutions. By combining creativity, technology, and strategic thinking, we help businesses strengthen their online presence, streamline operations, and achieve meaningful growth. Our focus is on delivering reliable, tailored services that make a lasting difference.",
  ],
  [
    "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.",
    "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.",
  ],
  // Mission / vision card headings often used in theme
  ["Our Mission for Business Growth", "Our Mission for Growth"],
  ["Our Vision for the Future", "Our Vision for the Future"],
  ["Our Mission for Growth", "Our Mission for Growth"],
  [
    "To empower businesses with digital services that drive growth, enhance online presence, and support long-term success.",
    "To empower businesses with digital services that drive growth, enhance online presence, and support long-term success.",
  ],
  [
    "To be a trusted global digital partner, recognized for innovative solutions, exceptional service, and measurable results.",
    "To be a trusted global digital partner, recognized for innovative solutions, exceptional service, and measurable results.",
  ],
  // Overview CTAs
  ["Get in touch", "Get Started Now"],
  ["Get in touch", "Get Started Now"],
  ["Explore more", "View All Services"],
  ["Explore more", "View All Services"],
  ["Get a Quote", "Get a Quote"],
  // Expertise row titles if descriptions leaked into titles — normalize
  [
    "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
    "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
  ],
];

for (const [from, to] of SWAPS) {
  if (from !== to && html.includes(from)) html = html.split(from).join(to);
}

const $ = cheerio.load(html, { decodeEntities: false });

// Banner / page title description
$(".pxl-pt--desc, .pxl-page-title-desc, .pxl-page-title p, #pxl-main > .pxl-page-title p").each(
  (_, el) => {
    $(el).text(
      "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth."
    );
  }
);

// Find page banner text editor under About Us title
$("h1").each((_, el) => {
  if ($(el).text().trim() !== "About Us") return;
  const wrap = $(el).closest(".elementor-element, .pxl-page-title, .pxl-pt--content");
  const p = wrap.find("p").first();
  if (p.length) {
    p.text(
      "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth."
    );
  }
});

// Mission & Vision cards — look for icon boxes / cards near intro
$("h3,h4,h5,.pxl-item--title").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/mission/i.test(t)) {
    $(el).text("Our Mission for Growth");
    const box = $(el).closest(".pxl-item--inner, .elementor-widget-container, .pxl-icon-box");
    const p = box.find("p, .pxl-item--description, .pxl-item--desc").first();
    if (p.length) {
      p.text(
        "To empower businesses with digital services that drive growth, enhance online presence, and support long-term success."
      );
    }
    const lis = box.find("li, .pxl-list--text, .pxl-item--list span");
    const points = ["Business Growth", "Digital Innovation", "Long-Term Success"];
    lis.each((i, li) => {
      if (points[i]) $(li).text(points[i]);
    });
  }
  if (/vision/i.test(t)) {
    $(el).text("Our Vision for the Future");
    const box = $(el).closest(".pxl-item--inner, .elementor-widget-container, .pxl-icon-box");
    const p = box.find("p, .pxl-item--description, .pxl-item--desc").first();
    if (p.length) {
      p.text(
        "To be a trusted global digital partner, recognized for innovative solutions, exceptional service, and measurable results."
      );
    }
    const lis = box.find("li, .pxl-list--text, .pxl-item--list span");
    const points = ["Innovative Solutions", "Exceptional Service", "Measurable Results"];
    lis.each((i, li) => {
      if (points[i]) $(li).text(points[i]);
    });
  }
});

// Company overview paragraphs — longest text editors in middle section
const overviewParas = [
  "DigiTechDev is a digital solutions company focused on helping businesses strengthen their online presence and improve operations. We combine creativity, technology, and strategy to deliver services that align with our clients' goals and support long-term business growth.",
  "Our expertise spans website and mobile app development, social media marketing, SEO, graphic design, medical billing, and accounting and financial management. We work closely with clients to understand their needs, deliver tailored solutions, and continuously improve digital performance through innovation and collaboration.",
];
let overviewIdx = 0;
$("p").each((_, el) => {
  const t = $(el).text();
  if (
    overviewIdx < 2 &&
    t.length > 120 &&
    (/worldwide|superior value|company modification|boundaries of innovation|cutting-edge technology|empower businesses worldwide/i.test(
      t
    ) ||
      /DigiTechDev is a digital solutions company/i.test(t) === false)
  ) {
    // Only replace obvious leftover demo overview blocks
    if (
      /boundaries of innovation|superior value|Company Modification|global market|chatbot|Artificial Intelligence/i.test(
        t
      )
    ) {
      $(el).text(overviewParas[overviewIdx++]);
    }
  }
});

// If overview still missing DigiTechDev company blurb, replace first long p after "Delivering Digital Solutions That Create"
$("h3,h2,h1").each((_, el) => {
  if (!/Delivering Digital Solutions That Create Real Business Value/i.test($(el).text()))
    return;
  const section = $(el).closest(".e-con, .elementor-element").parent();
  const ps = section.find("p").toArray();
  if (ps[0]) $(ps[0]).text(overviewParas[0]);
  if (ps[1]) $(ps[1]).text(overviewParas[1]);
});

// Expertise rows — ensure titles are correct
const expertise = [
  {
    label: "Development",
    title: "Website & App Development",
    desc: "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
  },
  {
    label: "Marketing",
    title: "SEO & Social Media Marketing",
    desc: "Helping businesses strengthen online visibility, engage audiences, and achieve measurable digital results.",
  },
  {
    label: "Creative",
    title: "Graphics & Branding Design",
    desc: "Creating visually engaging design solutions that communicate brand identity and support audience engagement.",
  },
  {
    label: "Operations",
    title: "Healthcare & Financial Services",
    desc: "Supporting businesses with medical billing, accounting, and financial management services.",
  },
];

$(".pxl-awards-list .pxl-item--inner, .pxl-awards .pxl-item--inner").each((i, el) => {
  const row = expertise[i];
  if (!row) return;
  const $el = $(el);
  $el.find(".pxl-item--year, .pxl-item--number, .pxl-item--label").first().text(row.label);
  $el.find("h4,h5,.pxl-item--title").first().text(row.title);
  $el.find(".pxl-item--description, .pxl-item--desc, p").first().text(row.desc);
});

// If awards widget uses different class
if (!$(".pxl-awards-list .pxl-item--inner").length) {
  // Match by previous titles
  $("h4,h5").each((_, el) => {
    const t = $(el).text().trim();
    const hit = expertise.find((e) => e.title === t || e.desc === t);
    if (hit) {
      $(el).text(hit.title);
      const d = $(el)
        .closest(".pxl-item--inner, .elementor-widget-container")
        .find(".pxl-item--description, p")
        .first();
      if (d.length) d.text(hit.desc);
    }
    // Fix cases where description became the heading
    const byDesc = expertise.find((e) => e.desc === t);
    if (byDesc) {
      $(el).text(byDesc.title);
      const d = $(el)
        .parent()
        .find(".pxl-item--description, p")
        .first();
      if (d.length) d.text(byDesc.desc);
    }
  });
}

// Testimonials — ensure 4 DigiTechDev reviews
const reviews = [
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
$(".pxl-testimonial-carousel .pxl-swiper-slide").each((i, el) => {
  const r = reviews[i];
  if (!r) return;
  $(el).find("h3,h4,.pxl-item--title").first().text(r.name);
  $(el).find(".pxl-item--position").first().text("Client");
  $(el).find(".pxl-item--desc, .pxl-item--description, p").first().text(r.quote);
});

// Left testimonial panel copy
$("h1,h2,h3,h4").each((_, el) => {
  if (/Client Feedback|4\.9\+|Happy Customers|Satisfaction/i.test($(el).text()) && $(el).text().length < 70) {
    if (/4\.9/.test($(el).text())) return;
    $(el).text("Client Feedback & Reviews");
  }
});

// Clean remaining chatbot/AI demo sentences in paragraphs
$("p, .pxl-item--description, .pxl-item--desc").each((_, el) => {
  const t = $(el).text();
  if (/chatbot|Artificial Intelligence|Auregon|generative AI|AI startup/i.test(t)) {
    if (/measure success/i.test(t) || t.length < 200) {
      $(el).text(
        "We measure success by client satisfaction and the experiences shared by the businesses we serve."
      );
    }
  }
});

// Newsletter
$(".mc4wp-form, form[action*='mailchimp']").replaceWith(
  '<p class="dtd-newsletter-note">Newsletter signup is not active yet.</p>'
);

// Copyright cleanup
let out = $("body").length ? $("body").html() : $.root().html();
out = out
  .split("Copyright © 2026 DigiTechDev by")
  .join("Copyright © DigiTechDev. All rights reserved.")
  .split("themeforest.net/user/bravis-themes")
  .join("digitechdev.com.au");

page.bodyHtml = out;
page.title = "About Us – DigiTechDev";
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("fixup complete");
