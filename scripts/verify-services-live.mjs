import * as cheerio from "cheerio";

const res = await fetch("http://localhost:3000/our-services/");
const html = await res.text();
const $ = cheerio.load(html);
const checks = {
  status: res.status,
  title: $("title").text(),
  ourServices: html.includes("Our Services"),
  amplify: html.includes("amplify your digital presence"),
  whyChoose: html.includes("Why Choose Us"),
  strategic: html.includes("Strategic Creativity"),
  whereStrategy: html.includes("Where Strategy Meets Digital Success"),
  social: html.includes("Social Media Marketing"),
  healthcare: html.includes("Healthcare & Financial Services"),
  medicalLink: html.includes("medical-billing"),
  process: html.includes("Discover & Understand"),
  tailored: html.includes("Digital Solutions Tailored to Your Business"),
  customQuote: html.includes("Custom Quote"),
  no4200: !/\$\s*4,?200/.test(html),
  advantage: html.includes("Experience The DigiTechDev Advantage"),
  book: html.includes("Book Your Service Now"),
  phone: html.includes("+61 431 887 100"),
};
console.log(JSON.stringify(checks, null, 2));
const fail = Object.entries(checks).filter(([k, v]) => {
  if (k === "status") return v !== 200;
  if (k === "title") return !/Our Services/.test(String(v));
  return v !== true;
});
console.log(fail.length ? "FAIL " + JSON.stringify(fail) : "PASS");
