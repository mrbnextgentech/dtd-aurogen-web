/**
 * Text-only update for How We Work / four decisions on /ai-consultancy/.
 * Preserves widget shells; swaps eyebrow, H2, intro, step pills, and card titles/descs.
 */
import fs from "fs";
import path from "path";

const PAGE = path.join(process.cwd(), "content/pages/ai-consultancy.json");
const RAW = path.join(process.cwd(), "content/raw-html/ai-consultancy.html");

const HEADER = [
  ["How We Work", "How we work"],
  [
    "Achieve Incredible Results in Just 4 Easy Steps",
    "Four decisions before delivery.",
  ],
  [
    "From understanding your business to delivering and optimizing your digital solutions, our four-step process is designed to support your success.",
    "Use these checkpoints to turn an idea into a scope you can compare, test and hand over.",
  ],
];

const STEP_PILLS = [
  ["Discover &amp; Assess", "Define the task"],
  ["Design Strategy", "Agree the scope"],
  ["Implement &amp; Integrate", "Check the work"],
  ["Optimize &amp; Support", "Plan the handover"],
];

const CARDS = [
  {
    step: "1",
    titleFrom: "Discover &amp; Understand",
    titleTo: "What is difficult today?",
    descTo:
      "Name one customer, one action and the point at which the current experience fails.",
  },
  {
    step: "2",
    titleFrom: "Plan &amp; Strategize",
    titleTo: "Who is doing what?",
    descTo:
      "List deliverables, exclusions, approvals and the items your team will supply.",
  },
  {
    step: "3",
    titleFrom: "Design, Develop &amp; Execute",
    titleTo: "What will prove it works?",
    descTo:
      "Test a real journey. For an enquiry, follow the message all the way to its recipient.",
  },
  {
    step: "4",
    titleFrom: "Launch, Optimize &amp; Grow",
    titleTo: "Who owns it afterwards?",
    descTo:
      "Agree where files and accounts will live, who can edit them and what support is included.",
  },
];

function replaceAll(html, from, to, label) {
  if (!html.includes(from)) {
    console.warn("missing:", label || from.slice(0, 72));
    return html;
  }
  const n = html.split(from).length - 1;
  console.log(`ok x${n}: ${(label || from).slice(0, 56)}`);
  return html.split(from).join(to);
}

function patchCard(html, card) {
  // Titles are unique; pair each title with whatever desc currently follows it.
  const re = new RegExp(
    `(>${card.titleFrom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h4><p class="pxl-item--desc el-empty">)([\\s\\S]*?)(</p>)`,
  );
  if (!re.test(html)) {
    throw new Error(`card step ${card.step} title/desc not found: ${card.titleFrom}`);
  }
  const next = html.replace(
    re,
    `>${card.titleTo}</h4><p class="pxl-item--desc el-empty">${card.descTo}</p>`,
  );
  console.log(`card step ${card.step}: ${card.titleTo}`);
  return next;
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let html = page.bodyHtml;

for (const [from, to] of HEADER) html = replaceAll(html, from, to);
for (const [from, to] of STEP_PILLS) html = replaceAll(html, from, to);
for (const card of CARDS) html = patchCard(html, card);

page.bodyHtml = html;
fs.writeFileSync(PAGE, JSON.stringify(page));
if (fs.existsSync(RAW)) fs.writeFileSync(RAW, html);

const verify = [
  "Four decisions before delivery.",
  "Use these checkpoints",
  "Define the task",
  "Agree the scope",
  "Check the work",
  "Plan the handover",
  "What is difficult today?",
  "Who is doing what?",
  "What will prove it works?",
  "Who owns it afterwards?",
  "List deliverables",
  "Test a real journey",
  "Discover &amp; Understand",
  "Achieve Incredible Results",
];
console.log("--- verify ---");
for (const v of verify) console.log(html.includes(v) ? "Y" : "N", v);
console.log("Done.");
