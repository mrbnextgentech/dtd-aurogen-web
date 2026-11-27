import fs from "node:fs";
import * as cheerio from "cheerio";

const j = JSON.parse(fs.readFileSync("content/pages/our-services.json", "utf8"));
const $ = cheerio.load(j.bodyHtml);
const checks = {
  whyChoose: j.bodyHtml.includes("Why Choose Us"),
  engaging: j.bodyHtml.includes("Engaging Experiences"),
  gridDesc: j.bodyHtml.includes("blend strategic thinking"),
  medicalLink: j.bodyHtml.includes("services/healthcare/medical-billing"),
  accountingLink: j.bodyHtml.includes("services/financial/accounting-financial-management"),
  seoLink: j.bodyHtml.includes("digital-marketing/search-engine-optimization"),
  socialLink: j.bodyHtml.includes("digital-marketing/social-media-marketing"),
  tailored: j.bodyHtml.includes("Digital Solutions Tailored to Your Business"),
  leftPoints: ["Website and Mobile App Development", "Healthcare and Financial Services"].every((t) =>
    j.bodyHtml.includes(t)
  ),
  digitalServices: j.bodyHtml.includes("Digital Services"),
  businessSupport: j.bodyHtml.includes("Business Support"),
  requestQuote: j.bodyHtml.includes("Request a Quote"),
  basicGone: !/\$\s*4,?200/.test(j.bodyHtml) && !/Basic Ideal for small/i.test($.root().text()),
  premiumGone: !/Preminum|Premium Perfect for businesses needing advanced/i.test($.root().text()),
  satisfaction: j.bodyHtml.includes("Satisfaction Guaranteed"),
  footerHome: $("footer a").filter((_, el) => $(el).text().trim() === "Home").length > 0,
};
console.log(JSON.stringify(checks, null, 2));
console.log(Object.values(checks).every(Boolean) ? "PASS" : "FAIL");
