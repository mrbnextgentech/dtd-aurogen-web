import * as cheerio from "cheerio";

const res = await fetch("http://localhost:3000/creative-team/");
const html = await res.text();
const $ = cheerio.load(html);

const checks = {
  status: res.status,
  title: $("title").text(),
  ourTeam: html.includes("Our Team"),
  experts: html.includes("Meet The Experts Behind DigiTechDev"),
  bill: html.includes("Bill") && html.includes("COO"),
  hamza: html.includes("Syed Hamza"),
  cards: $(".pxl-grid-item").length,
  visible: $(".pxl-grid-item").not(".pxl-hidden").length,
  hidden: $(".pxl-grid-item.pxl-hidden").length,
  allMembers: $("select.pxl-filter-dropdown option").first().text().trim(),
  driven: html.includes("Driven By Expertise"),
  years: html.includes("Years of Experience") && html.includes('data-endnumber="8"'),
  akif: html.includes("Akif Sattar"),
  sana: html.includes("Sana"),
  cta: html.includes("Let's Connect And Create Something Great"),
  getQuote: html.includes("Get a Quote"),
  phone: html.includes("+61 431 887 100"),
  noStartFree: !html.includes("Start Free Trial"),
  noJoinHiring: !html.includes("Join Our Team"),
};
console.log(JSON.stringify(checks, null, 2));
const fail = Object.entries(checks).filter(([k, v]) => {
  if (k === "status") return v !== 200;
  if (k === "title") return !/Our Team/.test(v);
  if (k === "cards") return v !== 10;
  if (k === "visible") return v !== 6;
  if (k === "hidden") return v !== 4;
  if (k === "allMembers") return v !== "All Members";
  return v !== true;
});
console.log(fail.length ? "FAIL " + JSON.stringify(fail) : "PASS");
