import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "home-ai-consulting.json"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
const $ = cheerio.load(page.bodyHtml, { decodeEntities: false });

const VERIFIED_REVIEW =
  "Trusted by businesses for delivering reliable, high-quality digital services. Our clients value our commitment, creativity, and results-driven approach.";

// Copyright
$("*").each((_, el) => {
  const own = $(el)
    .clone()
    .children()
    .remove()
    .end()
    .text();
  if (/Copyright/i.test(own) && /DigiTechDev|Auregon|Bravis/i.test(own)) {
    $(el).html(" Copyright © DigiTechDev. All rights reserved.");
  }
});

// Remove ThemeForest credit link in copyright area
$('a[href*="themeforest.net"]').each((_, el) => {
  const parentText = $(el).parent().text();
  if (/Copyright/i.test(parentText)) {
    $(el).remove();
  }
});

// Testimonials: strip invented quotes/names
$(".pxl-testimonial--content, .pxl-item--description, blockquote, .pxl-blockquote, p").each(
  (_, el) => {
    const t = $(el).text();
    if (/chatbot|support workload|40%|AI chatbot|Integrating the AI/i.test(t)) {
      $(el).text(VERIFIED_REVIEW);
    }
  }
);
$(".pxl-testimonial--title, .pxl-item--title, h3, h4").each((_, el) => {
  const t = $(el).text().trim();
  if (/Client Rating|Sarah|Jane|Edgar|Dawson|Davids|Lee/i.test(t)) {
    $(el).text("4.9+ Client Ratings");
  }
});

// Blog card excerpts still mentioning chatbots/AI
$("p, .pxl-item--description, .pxl-post--excerpt").each((_, el) => {
  const t = $(el).text();
  if (
    /chatbots evolve|AI-powered chatbots|personalization engines|Insights coming soon/i.test(
      t
    ) ||
    (/chatbot/i.test(t) && t.length < 280)
  ) {
    if ($(el).closest(".pxl-post, article, .pxl-grid-item, .swiper-slide").length) {
      $(el).text("New DigiTechDev insights will appear here when published.");
    }
  }
});

// Project categories
const catMap = {
  "AI Chatbot": "Property Management",
  "Ai Chatbot": "Property Management",
  Chatbots: "Digital Services",
  "Data-Driven": "Biotechnology",
  "Digital Assistant": "Education",
  Productivity: "Healthcare",
};
$(".pxl-post--category, .pxl-post-category, .category, .pxl-item--category, a").each(
  (_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (catMap[t]) $(el).text(catMap[t]);
  }
);

// Demo mega-menu labels (optional chrome)
$("div, span, a").each((_, el) => {
  const t = $(el).children().length ? null : $(el).text().trim();
  if (!t) return;
  if (t === "Ai Chatbot") $(el).text("DigiTechDev");
  if (t === "Ai saas") $(el).text("DigiTechDev");
  if (t === "Intelligent Chatbots for Engagement") {
    $(el).text("Digital Solutions for Business Growth");
  }
});

// Why Choose Us intro paragraph near heading
$("h1").each((_, el) => {
  if (!/Digital Solutions That Engage/.test($(el).text())) return;
  let p = $(el).parent().find("p").first();
  if (!p.length) p = $(el).closest(".elementor-widget-wrap").find("p").first();
  const copy =
    "We help brands stand out with impactful digital experiences that are both visually compelling and strategically driven. By combining creative design with performance-focused strategies, we deliver solutions that capture attention, build trust, and encourage action.";
  if (p.length) {
    if (/AI|roadmap|strategy|consultant/i.test(p.text()) || p.text().length < 40) {
      p.text(copy);
    }
  }
});

// Services intro
$("h1").each((_, el) => {
  if (!/Digital Solutions to Grow/.test($(el).text())) return;
  const p = $(el).closest(".elementor-widget-wrap, .elementor-element").parent().find("p").first();
  if (p.length) {
    p.text(
      "Explore our development, marketing, design, healthcare and financial services, tailored to support your business goals."
    );
  }
});

// Projects heading
$("h1,h2").each((_, el) => {
  if (/Our Work|Recent Project|Smart AI|Shaping the Future/i.test($(el).text()) && $(el).text().length < 80) {
    if (/Our Work/.test($(el).text())) return;
  }
});

// Marquee: append SEO Services if missing
$(".pxl-text-marquee .pxl-item--text, .pxl-text-carousel .pxl-item--text").each(
  (_, el) => {
    if ($(el).text().includes("Mobile App Development")) {
      const clone = $(el).clone();
      clone.find("span,div").addBack().each((__, n) => {
        if ($(n).children().length === 0 && /Mobile App Development/.test($(n).text())) {
          $(n).text("SEO Services");
        }
      });
      if (!$(el).parent().text().includes("SEO Services")) {
        $(el).after(clone);
      }
    }
  }
);

// Newsletter note already may exist; ensure mailchimp forms aren't active claims
$(".mc4wp-form, form[action*='mailchimp']").each((_, el) => {
  $(el).replaceWith(
    '<p class="dtd-newsletter-note">Newsletter signup is not active yet.</p>'
  );
});

// Contact replacements that may remain
let html = $.root().html() || "";
html = html
  .split("Copyright © 2026 DigiTechDev by")
  .join("Copyright © DigiTechDev. All rights reserved.")
  .split("Copyright © 2026 DigiTechDev by ")
  .join("Copyright © DigiTechDev. All rights reserved. ");

page.bodyHtml = html;
page.title = "DigiTechDev | Digital Services — Consulting Layout";
page.description =
  "DigiTechDev delivers smart, reliable digital solutions that help businesses grow and scale.";
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("finalized", PAGE);
