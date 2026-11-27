/**
 * Text-only update for the first three service carousel cards on /ai-consultancy/.
 * Keeps original card shells; swaps titles, body, bullets, and points CTAs to /contact/.
 */
import fs from "fs";
import path from "path";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

const REPLACES = [
  // Section heading (if still theme default)
  ["Our Services", "Our services"],
  [
    "Digital Solutions to Grow Your Business",
    "Choose the work your project needs.",
  ],

  // Card 1 — Web design & development
  ["Development Services", "Web design & development"],
  [
    "We help you build a clear, actionable AI roadmap aligned with your business goals.",
    "Website design starts with the action a visitor needs to complete. A brochure site, an online shop and a booking website all need different evidence that the build works.",
  ],
  ["Assess business needs and opportunities", "Bring one page you like"],
  ["Define achievable milestones", "One task that is difficult"],
  [
    "Align AI initiatives with long-term strategy",
    "The person who will maintain the site",
  ],
  [
    "/service/strategic-ai-roadmap-development/",
    "/contact/",
  ],

  // Card 2 — Search engine optimisation
  ["Marketing Services", "Search engine optimisation"],
  [
    "Seamlessly embed AI into your existing workflows for greater efficiency and performance.",
    "Start with the service you want to sell. Check whether its page can be found, whether it answers the question and whether the next step works. These are three separate problems.",
  ],
  ["Process automation", "Send the service"],
  ["Data-driven decision-making", "A relevant search phrase"],
  [
    "Smooth technology adoption",
    "The page you want a prospective customer to land on",
  ],
  [
    "/service/seamless-ai-integration-and-intelligent-automation/",
    "/contact/",
  ],

  // Card 3 — Social media marketing
  ["Design Services", "Social media marketing"],
  [
    "Develop solutions customized to address your unique industry challenges and opportunities.",
    "A content calendar is useful only if someone can supply accurate offers, photographs and approvals. Give each post a reader and a reason to exist.",
  ],
  ["Predictive Analytics for Smarter Decisions", "List the channels you use"],
  ["Intelligent Chatbots for Engagement", "Who signs off a post"],
  [
    "AI-Powered Computer Vision &amp; NLP",
    "Paid advertising is a separate scope",
  ],
  [
    "/service/tailored-ai-solutions-for-industry-challenges/",
    "/contact/",
  ],
];

function applyAll(html) {
  let out = html;
  for (const [from, to] of REPLACES) {
    if (!out.includes(from)) {
      console.warn("missing:", from.slice(0, 72));
      continue;
    }
    const n = out.split(from).length - 1;
    out = out.split(from).join(to);
    console.log(`ok x${n}: ${from.slice(0, 56)} → ${to.slice(0, 56)}`);
  }
  return out;
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
page.bodyHtml = applyAll(page.bodyHtml);
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) fs.writeFileSync(RAW, page.bodyHtml);

const checks = [
  "Web design & development",
  "Search engine optimisation",
  "Social media marketing",
  "Bring one page you like",
  "Send the service",
  "List the channels you use",
  "Development Services",
  "Marketing Services",
];
console.log("--- verify ---");
for (const c of checks) {
  console.log(c, page.bodyHtml.includes(c) ? "yes" : "no");
}
console.log("Done.");
