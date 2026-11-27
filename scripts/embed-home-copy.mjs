/**
 * Embed DigiTechDev Home Page copy into the mirrored consulting layout
 * without changing Elementor structure, classes, or theme chrome.
 */
import fs from "fs";
import path from "path";
import * as cheerio from "cheerio";

const PAGE_PATH = path.join(
  process.cwd(),
  "content/pages/home-ai-consulting.json"
);
const RAW_PATH = path.join(
  process.cwd(),
  "content/raw-html/home-ai-consulting.html"
);
const MANIFEST_PATH = path.join(process.cwd(), "content/manifest.json");

const META = {
  title: "DigiTechDev | Digital services for Australian businesses",
  description:
    "Explore website and mobile app development, SEO, social media marketing and graphic design for Australian businesses. Find a service and prepare a project brief.",
};

/** Exact full-text replacements (normalized whitespace). */
const EXACT = [
  // Hero
  ["Welcome to DigiTechDev", "DigiTechDev / Australia"],
  [
    "Transforming Digital Services to Drive Business Growth",
    "Digital services for Australian businesses.",
  ],
  [
    "We deliver smart, reliable digital solutions that help businesses grow and scale. From building a strong online presence to providing expert digital consultancy, we offer tailored services designed to meet your goals.",
    "Give customers a clearer path from finding your business to getting in touch. Start with the website, app or marketing work that makes that path easier.",
  ],
  ["Get in touch", "Discuss your project"],
  ["Explore the Project", "Find a service"],

  // Marquee / service strip
  ["Website Development", "Website design"],
  ["Digital Marketing", "Search visibility"],
  ["Graphic Design", "Graphic design"],
  ["Mobile App Development", "Mobile apps"],

  // About
  ["About Us", "About DigiTechDev"],
  [
    "Innovative Digital Solutions for Business Growth",
    "Start with the problem your customer faces.",
  ],
  [
    "At DigiTechDev, we provide innovative digital solutions tailored to businesses of all sizes. From strategy to execution, our mission is to help our clients thrive in the digital landscape. Every project is an opportunity",
    "A new channel or a new website is only useful if it removes a real obstacle. Look at the journey before choosing what to change.",
  ],
  [
    "Elevate Your Digital Presence With DigiTechDev",
    "Follow one enquiry through to the end.",
  ],
  [
    "We help businesses grow through smart digital services that combine creativity, technology, and strategy. From website design and development and mobile apps to SEO, social media marketing, and graphic design, we create ",
    "Choose a page, try its next step and check what arrives at the other end. Find whether the customer is missing the page, the information or a working contact option.",
  ],
  ["Our Vision", "Follow one enquiry"],
  ["Our Mission", "Find the gap"],
  ["Our Approach", "Choose the smallest change"],

  // Stats (map to doc scope figures)
  [
    "Projects delivered for clients across industries.",
    "Core services — from web development to graphic design.",
  ],
  [
    "97% client satisfaction rate acrossall marketing campaigns.",
    "3 disciplines — development, marketing and design.",
  ],
  [
    "4.9+ client ratings for quality digital services.",
    "1 starting brief — the customer, the task and the obstacle.",
  ],

  // Why choose us → why this approach / mobile journey
  ["Why Choose Us", "Why this approach"],
  [
    "Digital Solutions That Engage and Convert",
    "See the journey from the customer’s phone.",
  ],
  ["Strategic Creativity", "Am I in the right place?"],
  ["Engagement-Driven Approach", "Does this fit my situation?"],
  ["Responsive & Scalable Solutions", "What happens next?"],
  ["Clear & Reliable Communication", "Can I do it right here?"],

  // Services
  ["Our Services", "Our services"],
  [
    "Digital Solutions to Grow Your Business",
    "Choose the work your project needs.",
  ],
  ["Explore more", "Explore the services"],
  ["Development Services", "Web design & development"],
  ["Marketing Services", "Search engine optimisation"],
  ["Design Services", "Social media marketing"],
  ["Healthcare Services", "Mobile app development"],
  ["Financial Services", "Graphic design"],

  [
    "We help you build a clear, actionable AI roadmap aligned with your business goals.",
    "Give visitors a clear route from a service question to an enquiry, booking or purchase.",
  ],
  ["Assess business needs and opportunities", "Page structure"],
  ["Define achievable milestones", "Customer journeys"],
  ["Align AI initiatives with long-term strategy", "Website handover"],

  ["Process automation", "Search intent"],
  ["Data-driven decision-making", "Page content"],
  ["Smooth technology adoption", "Technical priorities"],

  ["Predictive Analytics for Smarter Decisions", "Organic content"],
  ["Intelligent Chatbots for Engagement", "Channel planning"],
  ["AI-Powered Computer Vision & NLP", "Content approvals"],

  ["Automates routine and repetitive business tasks", "Core workflow"],
  ["Minimizes human error while improving", "First release"],
  ["Scales seamlessly across teams, departments", "Device requirements"],

  ["Transforms raw data into actionable", "Brand assets"],
  ["Uses predictive modeling to forecast business", "Campaign graphics"],
  ["Enhances strategic decision-making acros", "File formats"],
  [
    "Automatically creates text and marketing content",
    "Brand assets and campaign graphics",
  ],
  ["Generates images and visual assets", "File formats for print and screen"],
  ["Adapts output to brand style and audience", "Recognisable across channels"],

  // How we work → four decisions
  ["How We Work", "How we work"],
  [
    "Achieve Incredible Results in Just 4 Easy Steps",
    "Four decisions before delivery.",
  ],
  [
    "From understanding your business to delivering and optimizing your digital solutions, our four-step process is designed to support your success.",
    "Use these checkpoints to turn an idea into a scope you can compare, test and hand over.",
  ],
  ["Discover & Understand", "What is difficult today?"],
  ["Discover & Assess", "Define the task"],
  ["Plan & Strategize", "Who is doing what?"],
  ["Design Strategy", "Agree the scope"],
  ["Design, Develop & Execute", "What will prove it works?"],
  ["Implement & Integrate", "Check the work"],
  ["Launch, Optimize & Grow", "Who owns it afterwards?"],
  ["Optimize & Support", "Plan the handover"],
  [
    "We start by understanding your business, goals, and audience. This helps us identify the right strategy and create tailored solutions.",
    "Name one customer, one action and the point at which the current experience fails.",
  ],
  [
    "After launch, we continuously monitor performance, optimize results, and refine strategies to help your business grow consistently.",
    "Agree where files and accounts will live, who can edit them and what support is included.",
  ],

  // Portfolio / project examples
  ["Our Work", "Project examples"],
  ["Share House Manager", "A quote request that reaches the inbox"],
  ["Educational Consultancy", "A service page for the right customer"],
  ["BioTech Consultancy", "One less step for the field team"],
  [
    "Provide instant, personalized support anywhere your customers reach you. AI handles…",
    "A form can show a thank-you message even when the office never receives the request.",
  ],
  ["4.9+ Client Ratings", "Illustrative briefs"],

  // Insights → practical guides
  ["Insights", "Practical guides"],
  [
    "Digital Insights, News & Best Practices",
    "Better questions. Better briefs.",
  ],
  ["Insights coming soon", "The website project brief"],
  [
    "Engage customers seamlessly across websites, mobile apps, and social media, delivering personalized experiences at every…",
    "Write down the visitor, the task and what counts as a working result.",
  ],
  [
    "Discover how chatbots evol",
    "See who investigates, who implements and which costs repeat.",
  ],

  // Closing CTA
  [
    "Start Your Digital Journey With Us",
    "What would you like to change?",
  ],
  [
    "Elevate your digital presence with DigiTechDev, where smart strategy, creative innovation and reliable execution come together to deliver real results.",
    "Send the page, describe the problem and tell us what a better outcome would look like. A short note is enough to start.",
  ],
  ["View All Services", "Email DigiTechDev"],

  // Footer
  ["Newsletter", "Get in touch"],
  [
    "DigiTechDev provides digital solutions that combine creativity, technology and strategy to help businesses strengthen their online presence and grow.",
    "Development, marketing and design for Australian businesses.",
  ],
  ["Browse Shop", "Back to top"],
  ["Phone: +61 431 887 100", "+61 431 887 100"],
  ["Email: admin@digitechdev.com", "admin@digitechdev.com"],
];

/** Partial / startsWith replacements for truncated Elementor text nodes. */
const PREFIX = [
  [
    "At DigiTechDev, we provide innovative digital solutions tailored to businesses of all sizes.",
    "A new channel or a new website is only useful if it removes a real obstacle. Look at the journey before choosing what to change.",
  ],
  [
    "We help businesses grow through smart digital services that combine creativity, technology, and strategy.",
    "Choose a page, try its next step and check what arrives at the other end. Find whether the customer is missing the page, the information or a working contact option.",
  ],
  [
    "We deliver smart, reliable digital solutions that help businesses grow and scale.",
    "Give customers a clearer path from finding your business to getting in touch. Start with the website, app or marketing work that makes that path easier.",
  ],
  [
    "Elevate your digital presence with DigiTechDev",
    "Send the page, describe the problem and tell us what a better outcome would look like. A short note is enough to start.",
  ],
  [
    "DigiTechDev provides digital solutions that combine creativity",
    "Development, marketing and design for Australian businesses.",
  ],
  [
    "Engage customers seamlessly across websites, mobile apps, and social media",
    "Write down the visitor, the task and what counts as a working result.",
  ],
  [
    "Discover how chatbots",
    "See who investigates, who implements and which costs repeat.",
  ],
  [
    "Provide instant, personalized support anywhere your customers reach you",
    "A form can show a thank-you message even when the office never receives the request.",
  ],
  [
    "We start by understanding your business, goals, and audience",
    "Name one customer, one action and the point at which the current experience fails.",
  ],
  [
    "After launch, we continuously monitor performance",
    "Agree where files and accounts will live, who can edit them and what support is included.",
  ],
  [
    "We help you build a clear, actionable AI roadmap",
    "Give visitors a clear route from a service question to an enquiry, booking or purchase.",
  ],
  [
    "97% client satisfaction rate",
    "3 disciplines — development, marketing and design.",
  ],
  [
    "Projects delivered for clients",
    "Core services — from web development to graphic design.",
  ],
  [
    "4.9+ client ratings for quality",
    "1 starting brief — the customer, the task and the obstacle.",
  ],
];

const LINK_BY_TEXT = {
  "Discuss your project": "/contact/",
  "Find a service": "/our-services/",
  "Explore the services": "/our-services/",
  "Email DigiTechDev": "mailto:admin@digitechdev.com",
  "Web design & development": "/our-services/",
  "Search engine optimisation": "/our-services/",
  "Social media marketing": "/our-services/",
  "Mobile app development": "/our-services/",
  "Graphic design": "/our-services/",
  "A quote request that reaches the inbox": "/our-projects/",
  "A service page for the right customer": "/our-projects/",
  "One less step for the field team": "/our-projects/",
  "The website project brief": "/blog-grid/",
  "+61 431 887 100": "tel:+61431887100",
  "admin@digitechdev.com": "mailto:admin@digitechdev.com",
  "Back to top": "#",
};

function norm(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

function setLeafText($el, text) {
  $el.empty();
  $el.text(text);
}

function applyExact($, from, to) {
  let count = 0;
  const selector =
    "h1,h2,h3,h4,h5,h6,p,span,a,li,button,label,.pxl-item--title,.pxl-item--subtitle,.pxl-heading,.pxl-post--title,.btn,.btn span,.pxl-button,.elementor-heading-title,.pxl-post--content,.pxl-item--description";
  $(selector).each((_, el) => {
    const $el = $(el);
    if ($el.closest("script, style, noscript").length) return;
    const full = norm($el.text());
    if (full !== from) return;
    // Prefer leaf-ish nodes; allow composed heading spans
    if (
      $el.children().length === 0 ||
      $el.is("h1,h2,h3,h4,h5,h6,.pxl-item--title,.pxl-item--subtitle,.pxl-post--title,a,button")
    ) {
      setLeafText($el, to);
      count++;
    }
  });
  return count;
}

function applyPrefix($, prefix, replacement) {
  let count = 0;
  $("p, span, div, li, a, h1, h2, h3, h4, h5, h6").each((_, el) => {
    const $el = $(el);
    if ($el.children().length > 0 && $el.find("p, li, h1, h2, h3, h4, h5").length) {
      return;
    }
    const full = norm($el.text());
    if (full.startsWith(prefix) || full.includes(prefix.slice(0, 40))) {
      if (full === replacement) return;
      // Prefer exact-ish content nodes, not giant wrappers
      if (full.length > 500) return;
      setLeafText($el, replacement);
      count++;
    }
  });
  return count;
}

function updateLinks($) {
  let count = 0;
  $("a").each((_, el) => {
    const $a = $(el);
    const t = norm($a.text());
    if (LINK_BY_TEXT[t]) {
      $a.attr("href", LINK_BY_TEXT[t]);
      count++;
    }
  });
  return count;
}

function embed(html) {
  const $ = cheerio.load(html, {
    decodeEntities: false,
    xmlMode: false,
  });

  const stats = { exact: 0, prefix: 0, links: 0 };

  // Longer exact strings first
  const exactSorted = [...EXACT].sort((a, b) => b[0].length - a[0].length);
  for (const [from, to] of exactSorted) {
    stats.exact += applyExact($, from, to);
  }
  for (const [prefix, to] of PREFIX) {
    stats.prefix += applyPrefix($, prefix, to);
  }
  stats.links += updateLinks($);

  const out = $.root().html() || "";
  return { html: out, stats };
}

function main() {
  const page = JSON.parse(fs.readFileSync(PAGE_PATH, "utf8"));
  const beforeTitle = page.title;

  const { html, stats } = embed(page.bodyHtml);
  page.bodyHtml = html;
  page.title = META.title;
  page.description = META.description;

  fs.writeFileSync(PAGE_PATH, JSON.stringify(page));
  console.log(`Updated ${PAGE_PATH}`);
  console.log(`Title: ${beforeTitle} → ${page.title}`);
  console.log(`Stats:`, stats);

  if (fs.existsSync(RAW_PATH)) {
    const raw = fs.readFileSync(RAW_PATH, "utf8");
    // Raw file may be full document; try embedding inside if it's body fragment
    const { html: rawOut } = embed(raw);
    fs.writeFileSync(RAW_PATH, rawOut);
    console.log(`Updated ${RAW_PATH}`);
  }

  if (fs.existsSync(MANIFEST_PATH)) {
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    for (const p of manifest.pages || []) {
      if (p.path === "/home-ai-consulting/" || p.file === "home-ai-consulting.json") {
        p.title = META.title;
      }
    }
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    console.log("Updated manifest title");
  }
}

main();
