/**
 * DigiTechDev content for /about-us/ — text-only; layout preserved.
 */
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

const PLAIN = [
  // Banner
  [
    "We help businesses unlock the full potential of AI from strategy to implementation delivering solutions that are practical, scalable, and measurable.",
    "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.",
  ],

  // Intro
  ["[ Welcome to Auregon ]", "Welcome to DigiTechDev"],
  ["Welcome to Auregon ]", "Welcome to DigiTechDev ]"],
  ["Welcome to Auregon", "Welcome to DigiTechDev"],
  [
    "Innovating with Excellence for Global Success.",
    "Innovating Digital Solutions for Business Growth.",
  ],
  [
    "Our mission is to connect AI with real business goals, turning data into smart solutions that optimize operations.",
    "At DigiTechDev, we believe in turning ideas into impactful, results-driven digital solutions. By combining creativity, technology, and strategic thinking, we help businesses strengthen their online presence, streamline operations, and achieve meaningful growth. Our focus is on delivering reliable, tailored services that make a lasting difference.",
  ],
  [
    "We view AI as the engine of innovation and efficiency, empowering smarter decisions and driving sustainable growth.",
    "To empower businesses with digital services that drive growth, enhance online presence, and support long-term success.",
  ],
  ["Years of Expertise, Boundless Creativity", "Years of Experience"],

  // Overview
  [
    "Our Focus is on Delivering Superior Value to our Clients for Company Modification.",
    "Delivering Digital Solutions That Create Real Business Value.",
  ],

  // Features
  ["[ Feature ]", "Why Choose Us"],
  [
    "Intelligent Features for Exceptional <span class=\"pxl-title--highlight \"> Customer Service </span>",
    "Digital Solutions Designed for <span class=\"pxl-title--highlight \"> Business Growth </span>",
  ],
  ["Instant Auto Responses", "Strategic Creativity"],
  [
    "We deliver tailored marketing solutions designed to scale your brand and drive measurable results",
    "We blend creativity with purpose to deliver digital solutions that reflect your brand and business goals.",
  ],
  ["Smart Conversations", "Clear Communication"],
  ["Omnichannel Support", "Results-Driven Approach"],
  ["Flexible Integrations", "Scalable Solutions"],

  // Stats labels + copy
  ["Revenue Growth", "Completed Projects"],
  [
    "Generated over $50 million in additional revenue for our client.",
    "Completed projects delivered across industries.",
  ],
  ["Client Satisfaction", "Happy Clients"],
  [
    "97% client satisfaction rate acrossall marketing campaigns.",
    "Happy clients who trust DigiTechDev for digital growth.",
  ],
  ["Conversion Rate", "Years of Experience"],
  [
    "Successfully managed and executed 2,000+ marketing campaigns.",
    "Years of experience delivering digital solutions.",
  ],
  ["Awesome team members", "Client Rating"],
  ["Happy and Truly Satisfied Customers", "Client Ratings"],

  // Timeline steps / titles
  ["Since 2005", "01 / The Beginning"],
  ["2020-2022", "02 / Expanding Services"],
  ["2022-2023", "03 / Advancing Technology"],
  ["2023-2024", "04 / Moving Forward"],
  ["2024-2025", "04 / Moving Forward"],
  ["The Beginning", "Initial Client Acquisition"],
  ["Building Our Foundation", "Feature Expansion"],
  ["Scaling with Innovation", "Technology Optimization"],
  ["Global Recognition", "Continuous Innovation"],
  ["The Future Ahead", "Continuous Innovation"],
  [
    "Founded with a mission to make Artificial Intelligence accessible and practical for every business, we started as a small team of AI enthusiasts.",
    "We began by understanding client needs and delivering custom digital solutions that built trust and lasting relationships.",
  ],
  [
    "Launched cutting-edge AI solutions for predictive insights, language processing, and customer interaction — driving faster global innovation.",
    "We expanded into web and app development, social media marketing, SEO, and graphic design to support wider business needs.",
  ],

  // Awards -> expertise
  ["[ Awards ]", "Our Expertise"],
  [
    "Award-Winning Innovations for Next-Level <span class=\"pxl-title--highlight \"> Customer Success </span>",
    "Delivering Digital Excellence Across <span class=\"pxl-title--highlight \"> Business Solutions </span>",
  ],
  [
    "Chosen by Leading Companies Across the Entire Globe",
    "Digital Solutions for Businesses of All Sizes",
  ],
  [
    "Companies of all sizes rely on our chatbot for better customer experiences.",
    "From building a strong online presence to improving operational efficiency, our services combine technology, creativity, and strategy to support business growth.",
  ],
  ["AI Innovation Excellence", "Website & App Development"],
  [
    "Honored for developing breakthrough generative AI tools that reshaped business automation.",
    "Building responsive websites and mobile applications designed for functionality, performance, and user experience.",
  ],
  ["Top 50 Global AI Startups", "SEO & Social Media Marketing"],
  [
    "Recognized as one of the fastest-growing AI startups making global impact.",
    "Helping businesses strengthen online visibility, engage audiences, and achieve measurable digital results.",
  ],
  ["Best SaaS AI Solution Award", "Graphics & Branding Design"],
  [
    "Awarded for delivering scalable, secure multi-tenant AI infrastructure for SaaS companies.",
    "Creating visually engaging design solutions that communicate brand identity and support audience engagement.",
  ],
  ["Tech for Good Recognition", "Healthcare & Financial Services"],
  [
    "Celebrated for applying AI to create positive social and environmental impact.",
    "Supporting businesses with medical billing, accounting, and financial management services.",
  ],
  [">2023<", ">Development<"],
  [">2024<", ">Creative<"],
  [">2025<", ">Operations<"],

  // Partners
  [
    "Powering the world’s best product teams.\nFrom next-gen startups to established enterprises.",
    "Supporting Digital Growth Across Diverse Industries.",
  ],
  [
    "Powering the world’s best product teams. From next-gen startups to established enterprises.",
    "Supporting Digital Growth Across Diverse Industries.",
  ],

  // CTA
  [
    "Connect with Us to Explore Chatbot Solutions",
    "Let's Connect and Build Your Digital Future",
  ],
  [
    "Our experts are here to answer your questions and help you find the right.",
    "Have a project in mind? Our team is here to help turn your ideas into impactful digital solutions that drive real results.",
  ],
  ["Get Expert Guidance", "Expert Guidance"],
  ["Tailored Solutions", "Tailored Solutions"],
  ["Quick Support Service", "Reliable Support"],
  ["Start Free Trial", "Get a Quote"],
  ["Start Free Trial", "Get a Quote"],
  ["View All Services", "View All Services"],

  // Footer / contact
  [
    "Unlock performance with data-driven campaigns, creative storytelling, and impactful branding",
    "Helping businesses grow through innovative digital solutions, creative strategies, and reliable technology services.",
  ],
  ["auregon@gmail.com", "admin@digitechdev.com"],
  ["+91 6292226351", "+61 431 887 100"],
  ["+ (123) 1800-234-5678", "+61 431 887 100"],
  ["aigenix@gmail.com", "admin@digitechdev.com"],
  ["USA, New York – 1060 Str. First Avenue 1", "11 Glendale St, Surrey Hills"],
  ["123 Innovation Street, Tech City, USA", "11 Glendale St, Surrey Hills"],
  [
    "Copyright © 2026 Auregon by BravisThemes. All Rights Reserved.",
    "Copyright © DigiTechDev. All rights reserved.",
  ],
  ["Auregon", "DigiTechDev"],
];

for (const [from, to] of PLAIN) {
  if (html.includes(from)) html = html.split(from).join(to);
}

const $ = cheerio.load(html, { decodeEntities: false });

function setCounter($el, { end, suffix, prefix, title, desc }) {
  const val = $el.find(".pxl-counter--value");
  if (val.length) {
    val.attr("data-endnumber", String(end));
    val.attr("data-to-value", String(end));
    val.attr("data-startnumber", "1");
    val.text(String(end));
  }
  if (suffix !== undefined) $el.find(".pxl-counter--suffix").text(suffix);
  if (prefix !== undefined) {
    const p = $el.find(".pxl-counter--prefix");
    p.text(prefix);
    if (!prefix) p.addClass("el-empty");
    else p.removeClass("el-empty");
  }
  if (title) {
    const t = $el.find(".pxl-counter--title");
    if (t.length) t.text(title);
  }
  if (desc) {
    // nearby text editor under counter cards
  }
}

// Experience badge counter (first) → 8+
const counters = $(".pxl-counter").toArray();
if (counters[0]) {
  setCounter($(counters[0]), {
    end: 8,
    suffix: "+",
    prefix: "",
    title: "Years of Experience",
  });
}
// Feature stats row typically next four: projects, clients, years, rating
// Order after experience badge: Revenue, Satisfaction, Conversion, then later team/happy
if (counters[1]) {
  setCounter($(counters[1]), {
    end: 58,
    suffix: "+",
    prefix: "",
    title: "Completed Projects",
  });
}
if (counters[2]) {
  setCounter($(counters[2]), {
    end: 20,
    suffix: "+",
    prefix: "",
    title: "Happy Clients",
  });
}
if (counters[3]) {
  setCounter($(counters[3]), {
    end: 8,
    suffix: "+",
    prefix: "",
    title: "Years of Experience",
  });
}
if (counters[4]) {
  setCounter($(counters[4]), {
    end: 49,
    suffix: "",
    prefix: "",
    title: "Client Rating",
  });
  // Display as 4.9 visually: use 49 with a note — better set end 4.9 if supported
  const val = $(counters[4]).find(".pxl-counter--value");
  val.attr("data-endnumber", "4.9");
  val.attr("data-to-value", "4.9");
  val.text("4.9");
  $(counters[4]).find(".pxl-counter--suffix").text("");
}
if (counters[5]) {
  setCounter($(counters[5]), {
    end: 49,
    suffix: "",
    prefix: "",
    title: "4.9+ Client Ratings",
  });
  const val = $(counters[5]).find(".pxl-counter--value");
  val.attr("data-endnumber", "4.9");
  val.attr("data-to-value", "4.9");
  val.text("4.9");
  $(counters[5]).find(".pxl-counter--suffix").text("+");
}

// Mission / Vision card titles if still present as H headings
$("h3,h4,h5").each((_, el) => {
  const t = $(el).text().trim();
  if (/Our Mission/i.test(t) && !/Growth/i.test(t)) {
    $(el).text("Our Mission for Growth");
  }
  if (/Our Vision/i.test(t) && !/Future/i.test(t)) {
    $(el).text("Our Vision for the Future");
  }
});

// Mission/vision list items — replace common AI list points
const missionPoints = [
  "Business Growth",
  "Digital Innovation",
  "Long-Term Success",
];
const visionPoints = [
  "Innovative Solutions",
  "Exceptional Service",
  "Measurable Results",
];

// Feature column descriptions by title
const featureDesc = {
  "Strategic Creativity":
    "We blend creativity with purpose to deliver digital solutions that reflect your brand and business goals.",
  "Clear Communication":
    "We keep our clients informed through transparent communication, timely updates, and reliable support.",
  "Results-Driven Approach":
    "Our strategies focus on engagement, performance, and measurable business results.",
  "Scalable Solutions":
    "We develop flexible digital solutions that support performance, scalability, and long-term growth.",
};
$("h5,h4,.pxl-item--title").each((_, el) => {
  const title = $(el).text().replace(/\s+/g, " ").trim();
  const desc = featureDesc[title];
  if (!desc) return;
  const box = $(el).closest(".pxl-item--inner, .elementor-widget-container");
  const d = box.find(".pxl-item--desc, .pxl-item--description, p").first();
  if (d.length) d.text(desc);
});

// Timeline descriptions by title
const journey = {
  "Initial Client Acquisition":
    "We began by understanding client needs and delivering custom digital solutions that built trust and lasting relationships.",
  "Feature Expansion":
    "We expanded into web and app development, social media marketing, SEO, and graphic design to support wider business needs.",
  "Technology Optimization":
    "We continue to adopt modern technologies and tools to create efficient, scalable, and high-performing digital solutions.",
  "Continuous Innovation":
    "We remain focused on innovation, service excellence, and delivering long-term value through solutions tailored to client goals.",
};
$(".pxl-item--title, h5").each((_, el) => {
  const title = $(el).text().replace(/\s+/g, " ").trim();
  const body = journey[title];
  if (!body) return;
  const slide = $(el).closest(".pxl-item--inner, .pxl-swiper-slide");
  const d = slide.find(".pxl-item--description").first();
  if (d.length) d.text(body);
});

// Replace remaining timeline steps that may use other year formats
$(".pxl-item--step").each((i, el) => {
  const map = [
    "01 / The Beginning",
    "02 / Expanding Services",
    "03 / Advancing Technology",
    "04 / Moving Forward",
    "05 / Continuous Innovation",
  ];
  if (map[i]) $(el).text(map[i]);
});

// Awards year labels → category labels (first occurrence set may have converted years globally)
$(".pxl-awards-list .pxl-item--year, .pxl-item--year, .pxl-awards .pxl-item--number").each(
  (i, el) => {
    const labels = ["Development", "Marketing", "Creative", "Operations"];
    if (labels[i]) $(el).text(labels[i]);
  }
);

// Testimonials — DigiTechDev published reviews
const reviews = [
  {
    name: "Akif Sattar",
    role: "Client",
    quote:
      "Great experience with this company. Professional team, clear communication, and excellent service. Highly recommended",
  },
  {
    name: "Bilal Bukhari",
    role: "Client",
    quote:
      "Impressed by DigiTechDev’s professionalism and timely delivery. A reliable team that consistently meets expectations.",
  },
  {
    name: "Kashif",
    role: "Client",
    quote:
      "Working with this team was a game-changer for our business. They understood our vision and delivered high-performing website.",
  },
  {
    name: "Sana",
    role: "Client",
    quote:
      "They delivered a fast WordPress site with clean UI and proper structure. Support after launch has been excellent.",
  },
];

const testimonialSlides = $(
  ".pxl-testimonial-carousel .pxl-swiper-slide, .pxl-testimonial .pxl-swiper-slide, .pxl-testimonial-carousel .pxl-item--inner"
).toArray();
// Prefer slide wrappers
let slides = $(".pxl-testimonial-carousel .pxl-swiper-slide").toArray();
if (!slides.length) {
  slides = $(".pxl-testimonial .pxl-item--inner").toArray();
}
slides.forEach((el, i) => {
  const r = reviews[i % reviews.length];
  const $el = $(el);
  $el.find("h3,h4,.pxl-item--title,.pxl-testimonial--title").first().text(r.name);
  $el
    .find(".pxl-item--position,.pxl-testimonial--position")
    .first()
    .text(r.role);
  $el
    .find(".pxl-item--desc,.pxl-item--description,blockquote,p")
    .first()
    .text(r.quote);
});

// Testimonial section headings
$("h1,h2,h3,h4").each((_, el) => {
  const t = $(el).text();
  if (/Edgar Davids|What Our Clients|Client Feedback/i.test(t) && t.length < 80) {
    if (/Edgar/.test(t)) return;
  }
});
html = $.root().html() || "";

// More plain replacements after cheerio
const MORE = [
  ["Edgar Davids", "Akif Sattar"],
  ["UI Designer, company", "Client"],
  [
    "“Our collaboration with DigiTechDev was more than just a partnership—it became a transformative journey in how we think about technology and inno",
    "“Great experience with this company. Professional team, clear communication, and excellent service. Highly recommended",
  ],
  ["Client Testimonials", "Client Testimonials"],
  ["[ Testimonials ]", "Client Testimonials"],
  ["Our Journey", "Our Journey"],
  ["Explore More", "Explore More"],
  ["Explore More", "Explore More"],
  ["View All Services", "View All Services"],
  ["Get Started Now", "Get Started Now"],
  ["Start Free Trial", "Get a Quote"],
  ["NewsletterJoin", "Newsletter"],
  [
    "Copyright © 2026 DigiTechDev by",
    "Copyright © DigiTechDev. All rights reserved.",
  ],
];
for (const [from, to] of MORE) {
  if (html.includes(from)) html = html.split(from).join(to);
}

const $2 = cheerio.load(html, { decodeEntities: false });

// Banner description near page title About Us
$2(".pxl-page-title p, #pxl-page-title p, .pxl-pt--content p").each((_, el) => {
  $2(el).text(
    "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth."
  );
});

// Left testimonial panel
$2("h1,h2,h3,h4").each((_, el) => {
  if (/satisfaction|clients say|testimonials/i.test($2(el).text()) && $2(el).text().length < 60) {
    $2(el).text("Client Feedback & Reviews");
  }
});
$2("p").each((_, el) => {
  const t = $2(el).text();
  if (/measure success|98%|satisfaction rate|chatbot/i.test(t) && t.length < 220) {
    $2(el).text(
      "We measure success by client satisfaction and the experiences shared by the businesses we serve."
    );
  }
});

// Partner supporting description
$2("h3").each((_, el) => {
  if (/Supporting Digital Growth/i.test($2(el).text())) {
    const p = $2(el).parent().find("p").first();
    if (p.length) {
      p.text(
        "From startups to established businesses, we deliver tailored digital services for different business needs."
      );
    } else {
      $2(el).after(
        "<p>From startups to established businesses, we deliver tailored digital services for different business needs.</p>"
      );
    }
  }
});

// Company overview paragraphs — find long AI paragraphs
$2("p, .pxl-item--description, .elementor-widget-pxl_text_editor p").each((_, el) => {
  const t = $2(el).text();
  if (/Artificial Intelligence|AI-powered|chatbot solutions|neural/i.test(t) && t.length > 80) {
    // leave specific known replacements; generic cleanup
    if (/strategy to implementation/i.test(t)) {
      $2(el).text(
        "DigiTechDev is a digital solutions company focused on helping businesses strengthen their online presence and improve operations. We combine creativity, technology, and strategy to deliver services that align with our clients' goals and support long-term business growth."
      );
    }
  }
});

// Newsletter
$2(".mc4wp-form, form[action*='mailchimp'], .pxl-mailchimp").each((_, el) => {
  $2(el).replaceWith(
    '<p class="dtd-newsletter-note">Newsletter signup is not active yet.</p>'
  );
});

// Footer link map
const footerMap = {
  "What We Offer": "Home",
  "Case Studies": "About Us",
  "Blog & Insights": "Our Services",
  Resources: "Our Team",
  FAQs: "Contact Us",
  About: "About Us",
  Services: "Our Team",
  Testimonials: "Contact Us",
  Pricing: "Privacy Policy",
  "Deep learning": "Web Development",
  Development: "Digital Marketing",
  "Data Science": "Graphic Design",
  Prediction: "Mobile App Development",
};
$2("#pxl-footer-elementor a, .pxl-footer a, footer a").each((_, el) => {
  const t = $2(el).text().replace(/\s+/g, " ").trim();
  if (footerMap[t]) $2(el).text(footerMap[t]);
});

// Mission/vision bullet points near cards
$2("ul li, .pxl-list--item, .pxl-item--list li").each((_, el) => {
  const t = $2(el).text().trim();
  const swaps = {
    "Innovation - Transparency - Reliability": "Business Growth",
    Automation: "Digital Innovation",
    Scalability: "Long-Term Success",
    Efficiency: "Innovative Solutions",
    Reliability: "Exceptional Service",
    Transparency: "Measurable Results",
  };
  if (swaps[t]) $2(el).text(swaps[t]);
});

page.bodyHtml = $2("body").length ? $2("body").html() : $2.root().html();
page.title = "About Us – DigiTechDev";
page.description =
  "We turn ideas into impactful digital solutions, helping businesses strengthen their online presence, streamline operations, and achieve sustainable growth.";
page.mirroredAt = new Date().toISOString();
fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("Updated about-us.json");
