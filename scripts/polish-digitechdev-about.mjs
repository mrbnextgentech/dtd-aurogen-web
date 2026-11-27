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

// Plain text / entity-safe replacements
const plain = [
  ["Start Free Trial", "Get a Quote"],
  ["Start&nbsp;Free&nbsp;Trial", "Get&nbsp;a&nbsp;Quote"],
  ["Start Free Trial", "Get a Quote"], // nbsp unicode
  [">Testimonials<", ">Client Testimonials<"],
  ["[ Testimonials ]", "Client Testimonials"],
];
for (const [from, to] of plain) {
  if (html.includes(from)) html = html.split(from).join(to);
}

const $ = cheerio.load(html, { decodeEntities: false });

const expertise = [
  {
    label: "Development",
    title: "Website &amp; App Development",
    desc: "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
  },
  {
    label: "Marketing",
    title: "SEO &amp; Social Media Marketing",
    desc: "Helping businesses strengthen online visibility, engage audiences, and achieve measurable digital results.",
  },
  {
    label: "Creative",
    title: "Graphics &amp; Branding Design",
    desc: "Creating visually engaging design solutions that communicate brand identity and support audience engagement.",
  },
  {
    label: "Operations",
    title: "Healthcare &amp; Financial Services",
    desc: "Supporting businesses with medical billing, accounting, and financial management services.",
  },
];

$(".pxl-awards-list .pxl--item").each((i, el) => {
  const row = expertise[i];
  if (!row) return;
  const $el = $(el);
  $el.find("label.pxl-year").html(row.label);
  $el.find(".pxl-item--title").html(row.title);
  $el.find("h4.pxl-title").html(row.desc);
  console.log("award", i, row.label, "→ title set, desc set");
});

// Left testimonial rating label already 4.9+; ensure eyebrow
$(".pxl-item--subtext, .pxl-item--subtitle").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/^\[?\s*Testimonials\s*\]?$/i.test(t) || t === "Testimonials") {
    $(el).html($(el).html().replace(/Testimonials/g, "Client Testimonials"));
  }
});

// If a heading near the rating counter looks like a panel title, set Client Feedback
const ratingNode = $("*")
  .filter(
    (_, e) =>
      $(e).children().length === 0 && /4\.9\+ Client Ratings/i.test($(e).text())
  )
  .first();
const leftCol = ratingNode.closest(".e-con.e-child");
const leftParent = leftCol.parent();
leftParent.find("h2,h3,h4").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (
    t.length > 0 &&
    t.length < 80 &&
    /Feedback|Review|Client|Satisfaction|Focus|Value/i.test(t) &&
    !/Akif|Bilal|Kashif|Sana/i.test(t)
  ) {
    $(el).text("Client Feedback & Reviews");
    console.log("set left heading from", t);
  }
});

// Partner supporting line
$("h1,h2,h3,h4,p,.pxl-item--title").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Supporting Digital Growth Across Diverse Industries/i.test(t)) {
    // nearby description
    let desc = $(el).closest(".pxl-heading, .elementor-widget-container").next().find("p, .pxl-item--description").first();
    if (!desc.length) {
      desc = $(el).parent().find("p, .pxl-item--description").first();
    }
    if (!desc.length) {
      const sibling = $(el).closest(".elementor-element").next().find("p, .pxl-item--description, .pxl-item--title").first();
      if (sibling.length && /Completed projects|Powering|startups|enterprises/i.test(sibling.text())) {
        sibling.text(
          "From startups to established businesses, we deliver tailored digital services for different business needs."
        );
        console.log("updated partner desc");
      }
    } else if (/Completed projects|Powering|startups|enterprises/i.test(desc.text()) || desc.text().trim().length < 5) {
      desc.text(
        "From startups to established businesses, we deliver tailored digital services for different business needs."
      );
      console.log("updated partner desc (direct)");
    }
  }
});

// Also replace partner subtitle if still old
$("p, .pxl-item--description, .pxl-item--title, h4, h5").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/Completed projects delivered across industries/i.test(t)) {
    $(el).text(
      "From startups to established businesses, we deliver tailored digital services for different business needs."
    );
  }
});

// Final CTA buttons: Get a Quote → /contact/, View All Services → services if exists else home
function setBtn($root, label, href) {
  $root.find("a, span").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t !== label && t !== label.replace(/ /g, "\u00a0")) return;
    if ($(el).is("a")) {
      $(el).attr("href", href);
    } else {
      const a = $(el).closest("a");
      if (a.length) a.attr("href", href);
    }
  });
}

const ctaHead = $("h1,h2,h3,h4")
  .filter((_, e) => /Let's Connect and Build Your Digital Future/i.test($(e).text()))
  .first();
const ctaSec = ctaHead.closest("footer, .e-con.e-parent, .e-parent");
setBtn(ctaSec, "Get a Quote", "/contact/");
setBtn(ctaSec, "View All Services", "/our-services/");

// Overview CTAs
$("h1,h2,h3,h4")
  .filter((_, e) =>
    /Delivering Digital Solutions That Create Real Business Value/i.test($(e).text())
  )
  .each((_, el) => {
    const sec = $(el).closest(".e-con, .elementor-element").parent();
    setBtn(sec, "View All Services", "/our-services/");
    setBtn(sec, "Get Started Now", "/contact/");
  });

// Footer: inject address into contact area if missing
const hasGlendale = $.root().text().includes("Glendale");
if (!hasGlendale) {
  // After email icon box, clone pattern or append description
  const emailBox = $(".pxl-icon-box, .elementor-widget-pxl_icon_box")
    .filter((_, el) => /admin@digitechdev\.com/i.test($(el).text()))
    .last();
  if (emailBox.length) {
    const addrHtml = `
<div class="elementor-element elementor-element-dtd-address elementor-widget elementor-widget-pxl_icon_box" data-id="dtd-address" data-element_type="widget" data-e-type="widget" data-widget_type="pxl_icon_box.default">
  <div class="elementor-widget-container">
    <div class="pxl-icon-box pxl-icon-box1">
      <div class="pxl-item--inner">
        <div class="pxl-item--holder">
          <h5 class="pxl-item--title"><a href="#">Visit us</a></h5>
          <div class="pxl-item--description el-empty">11 Glendale St, Surrey Hills</div>
        </div>
      </div>
    </div>
  </div>
</div>`;
    // Prefer text-only update inside existing newsletter/contact column without new layout if possible.
    // Brief says keep layout — so put address into an existing empty description if present.
    const emptyDesc = emailBox
      .parent()
      .find(".pxl-item--description")
      .filter((_, el) => !$(el).text().trim())
      .first();
    if (emptyDesc.length) {
      emptyDesc.text("11 Glendale St, Surrey Hills");
      console.log("filled empty desc with address");
    } else {
      // Update footer copyright area note — add address next to email text node only if a location label exists
      const visit = emailBox.parent().find("*").filter((_, el) => /^Visit|^Location|^Address/i.test($(el).text().trim()) && $(el).text().trim().length < 20);
      if (visit.length) {
        visit.first().closest(".pxl-icon-box, .elementor-element").find(".pxl-item--description").text("11 Glendale St, Surrey Hills");
        console.log("updated visit box");
      } else {
        // Soft-add as description under email without inventing a whole new section type —
        // append to email description line is too cramped. Skip layout change; put in copyright line context.
        console.log("no address slot in theme footer; leaving Call/Email as-is");
      }
    }
  }
}

// Newsletter: neutralize demo operational claim without removing the form widget
$("form, .pxl-mailchimp, .mc4wp-form, .pxl-newsletter").each((_, el) => {
  const $el = $(el);
  $el.find("input[type=email], input[type=text]").attr("placeholder", "Email address");
  $el.find("button, input[type=submit], .pxl-button--text").each((__, b) => {
    const t = $(b).text().replace(/\s+/g, " ").trim();
    if (/subscribe|sign up|join/i.test(t)) {
      // keep button label generic; do not claim active newsletter
    }
  });
});
$("p, .pxl-item--description, .pxl-item--desc, span, h4, h5").each((_, el) => {
  const t = $(el).text().replace(/\s+/g, " ").trim();
  if (/subscribe to our newsletter|get the latest|inbox|weekly insights|join our newsletter/i.test(t) && t.length < 180) {
    $(el).text("Stay in touch with DigiTechDev for project updates and digital tips.");
  }
});

// Ensure Get a Quote text landed even with nested spans
$("*").each((_, el) => {
  if ($(el).children().length) return;
  const t = $(el).text();
  if (t.includes("Start Free Trial") || t.includes("Start Free Trial")) {
    $(el).text(t.replace(/Start[\s\u00a0]*Free[\s\u00a0]*Trial/g, "Get a Quote"));
  }
});

page.bodyHtml = $("body").html() || $.root().html();
fs.writeFileSync(PAGE, JSON.stringify(page));

// Verify
const out = page.bodyHtml;
const checks = {
  "Website &amp; App Development": out.includes("Website &amp; App Development"),
  "Building responsive": out.includes("Building responsive websites"),
  Marketing: out.includes(">Marketing<") || out.includes(">Marketing</"),
  "Get a Quote": out.includes("Get a Quote") || out.includes("Get&nbsp;a&nbsp;Quote") || out.includes("Get a Quote"),
  "Start Free Trial gone": !out.includes("Start Free Trial") && !out.includes("Start Free Trial"),
  "Client Testimonials": out.includes("Client Testimonials"),
  "partner desc": out.includes("From startups to established businesses"),
  "AI Innovation gone": !out.includes("AI Innovation Excellence"),
};
console.log(checks);
