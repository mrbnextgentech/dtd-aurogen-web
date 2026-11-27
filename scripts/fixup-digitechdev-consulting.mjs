import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PAGE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "content",
  "pages",
  "home-ai-consulting.json"
);

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let h = page.bodyHtml;

const HTML_SWAPS = [
  [
    "Harness AI Consulting to <span class=\"pxl-title--highlight-box \"> <span class=\"pxl-title--highlight-box-text\"> Accelerate Business Growth </span>",
    "Transforming Digital Services to <span class=\"pxl-title--highlight-box \"> <span class=\"pxl-title--highlight-box-text\"> Drive Business Growth </span>",
  ],
  [
    "Intelligent Features for Exceptional <span class=\"pxl-title--highlight \"> Customer Service </span>",
    "Innovative Digital Solutions for <span class=\"pxl-title--highlight \"> Business Growth </span>",
  ],
  [
    "Shaping the Future of Your Business with <span class=\"pxl-title--highlight \"> Smart AI Strategies </span>",
    "Digital Solutions That Engage and <span class=\"pxl-title--highlight \"> Convert </span>",
  ],
  [
    "Explore the World of AI:<br> Insights, Trends <span class=\"pxl-title--highlight \"> and Innovations </span>",
    "Digital Solutions to Grow <span class=\"pxl-title--highlight \"> Your Business </span>",
  ],
  [
    "Expert Articles, News &amp; AI Best <span",
    "Digital Insights, News &amp; Best <span",
  ],
  [
    "Expert Articles, News & AI Best <span",
    "Digital Insights, News & Best <span",
  ],
  ["Business Discovery &amp; Assessment", "Discover &amp; Understand"],
  ["Business Discovery & Assessment", "Discover & Understand"],
  ["AI Strategy Design &amp; Execution", "Plan &amp; Strategize"],
  ["AI Strategy Design & Execution", "Plan & Strategize"],
  [
    "AI Implementation &amp; System Integration",
    "Design, Develop &amp; Execute",
  ],
  [
    "AI Implementation & System Integration",
    "Design, Develop & Execute",
  ],
  ["Always Improving, Always Supporting", "Launch, Optimize & Grow"],
];

for (const [from, to] of HTML_SWAPS) {
  if (h.includes(from)) {
    h = h.split(from).join(to);
    console.log("ok:", from.slice(0, 60));
  } else {
    console.log("miss:", from.slice(0, 60));
  }
}

// Hero eyebrow / CTAs that may use nbsp entities
h = h.split("Discover our vision and the values that drive us").join("Welcome to DigiTechDev");
h = h.split("Get&nbsp;in&nbsp;touch").join("Get&nbsp;Started");
h = h.split("Explore&nbsp;the&nbsp;Project").join("Explore&nbsp;Our&nbsp;Projects");
h = h.split("Explore&nbsp;more").join("Learn&nbsp;More");
h = h.split("Start&nbsp;Free&nbsp;Trial").join("Get&nbsp;Started");
h = h.split("View&nbsp;All&nbsp;Services").join("Explore&nbsp;Our&nbsp;Services");

// Services section CTA
h = h.split(">Explore All Services<").join(">Explore All Services<");

// Why choose Explore More
h = h.split("Explore&nbsp;More").join("Explore&nbsp;More");

// Project section heading if still AI
h = h
  .split("Shaping the Future of Your Business With Smart AI Strategies")
  .join("Explore Our Recent Projects");

// Testimonials heading
h = h
  .split("What Our Clients Say")
  .join("Trusted by Businesses for Quality Digital Services");

page.bodyHtml = h;
page.title = "Home – DigiTechDev | AI Consulting Layout";
fs.writeFileSync(PAGE, JSON.stringify(page));

// Verify
const checks = [
  "Transforming Digital Services",
  "Innovative Digital Solutions",
  "Digital Solutions That Engage",
  "Digital Solutions to Grow",
  "Discover &amp; Understand",
  "Plan &amp; Strategize",
  "Share House Manager",
  "Harness AI",
  "Smart AI Strategies",
  "Intelligent Features",
];
for (const c of checks) {
  console.log(c, h.includes(c));
}
