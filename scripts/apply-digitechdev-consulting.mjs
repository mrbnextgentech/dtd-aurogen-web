/**
 * Replace Auregon AI Consulting demo copy on /home-ai-consulting/
 * with DigiTechDev Australia content. Preserves markup/classes.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = path.join(ROOT, "content", "pages", "home-ai-consulting.json");

/** Exact text swaps (longest first to avoid partial collisions). */
const REPLACEMENTS = [
  // Hero
  [
    "Discover our vision and the values that drive us",
    "Welcome to DigiTechDev",
  ],
  [
    "Harness AI Consulting to   Accelerate Business Growth",
    "Transforming Digital Services to Drive Business Growth",
  ],
  [
    "Harness AI Consulting to Accelerate Business Growth",
    "Transforming Digital Services to Drive Business Growth",
  ],
  [
    "We help businesses unlock the full potential of AI from strategy to implementation delivering solutions that are practical, scalable, and measurable.",
    "We deliver smart, reliable digital solutions that help businesses grow and scale. From building a strong online presence to providing expert digital consultancy, we offer tailored services designed to meet your goals.",
  ],
  ["Explore the Project", "Explore Our Projects"],
  ["Explore the Project", "Explore Our Projects"],
  ["Get in touch", "Get Started"],
  ["Get in touch", "Get Started"],

  // Marquee
  ["24/7 Instant Support", "Website Development"],
  ["Automated Conversations", "Digital Marketing"],
  ["Smarter Customer Engagement", "Graphic Design"],
  ["AI-Powered Solutions", "Mobile App Development"],

  // About
  ["[ About ]", "About Us"],
  [
    "Intelligent Features for Exceptional  Customer Service",
    "Innovative Digital Solutions for Business Growth",
  ],
  [
    "Intelligent Features for Exceptional Customer Service",
    "Innovative Digital Solutions for Business Growth",
  ],
  [
    "Our vision is to become a leading global provider of AI-powered chatbot solutions, offering innovative technologies that reshape how businesses connect with customers.",
    "At DigiTechDev, we provide innovative digital solutions tailored to businesses of all sizes. From strategy to execution, our mission is to help our clients thrive in the digital landscape. Every project is an opportunity to combine creativity, technology, and expertise to deliver measurable results.",
  ],
  ["Explore more", "Learn More"],
  ["Explore more", "Learn More"],
  [
    "Chosen by Leading Companies Across the Entire Globe",
    "Elevate Your Digital Presence With DigiTechDev",
  ],
  [
    "Companies of all sizes rely on our chatbot for better customer experiences.",
    "We help businesses grow through smart digital services that combine creativity, technology, and strategy. From website design and development and mobile apps to SEO, social media marketing, and graphic design, we create solutions that strengthen your brand, increase visibility, and drive results.",
  ],
  ["Our Vision for the Future", "Our Vision"],
  [
    "We see AI as a strategic driver of innovation, efficiency, and sustainable business growth. It’s not just technology—it’s a foundation for smarter decisions and long-term success.",
    "Be a trusted global partner for innovative solutions and measurable results.",
  ],
  ["Our Mission for Business Growth", "Our Mission"],
  [
    "Our mission is to connect AI with real business goals, turning data into smart solutions that optimize operations, create value, and boost competitiveness.",
    "Empower businesses with digital services that drive growth and long-term success.",
  ],
  ["Our Core Values for Lasting Success", "Our Approach"],
  [
    "Innovation - Transparency - Reliability",
    "Combine creativity, technology and expertise to deliver solutions tailored to business goals.",
  ],

  // Stats — remove Auregon demo claims; DigiTechDev public counters show 0 (unverified counts)
  ["Revenue Growth", "Completed Projects"],
  [
    "Generated over $50 million in additional revenue for our client.",
    "Projects delivered for clients across industries.",
  ],
  ["Client Satisfaction", "Years of Experience"],
  [
    "97% client satisfaction rate acrossall marketing campaigns.",
    "Helping businesses grow with digital expertise.",
  ],
  ["Conversion Rate", "Client Ratings"],
  [
    "Successfully managed and executed 2,000+ marketing campaigns.",
    "4.9+ client ratings for quality digital services.",
  ],
  ["$ 1 milion", "0"],
  ["$1 milion", "0"],
  // Keep counter digits conservative: DigiTechDev public site shows 0 for project/experience counters.
  // Rating is verified as 4.9+.

  // Why choose us
  ["[ Why choose us ]", "Why Choose Us"],
  [
    "Shaping the Future of Your Business with  Smart AI Strategies",
    "Digital Solutions That Engage and Convert",
  ],
  [
    "Shaping the Future of Your Business with Smart AI Strategies",
    "Digital Solutions That Engage and Convert",
  ],
  ["Expert AI Knowledge", "Strategic Creativity"],
  [
    "A team of consultants and engineers specializing in AI solutions.",
    "We combine creativity with purpose, aligning every website, campaign and design with your brand vision.",
  ],
  ["Tailored Strategies", "Engagement-Driven Approach"],
  [
    "We design roadmaps aligned with your business goals and industry needs.",
    "Our solutions are built to attract, engage and convert while helping businesses connect with their audience.",
  ],
  ["End-to-End Support", "Responsive & Scalable Solutions"],
  [
    "From strategy to integration and optimization, we’re with you every step.",
    "We deliver flexible digital solutions designed for performance, scalability and long-term success.",
  ],
  ["Transparent Collaboration", "Clear & Reliable Communication"],
  [
    "Clear communication, honest insights, and reliable partnerships built on trust.",
    "We keep clients informed through transparent communication, timely updates and smooth collaboration.",
  ],

  // Services
  ["[ Services ]", "Our Services"],
  [
    "Explore the World of AI: Insights, Trends  and Innovations",
    "Digital Solutions to Grow Your Business",
  ],
  [
    "Explore the World of AI: Insights, Trends and Innovations",
    "Digital Solutions to Grow Your Business",
  ],
  ["Strategic AI Roadmap Development", "Development Services"],
  [
    "Seamless AI Integration and Intelligent Automation",
    "Marketing Services",
  ],
  ["Tailored AI Solutions for Industry Challenges", "Design Services"],
  ["Workflow Automation Made Smarter", "Healthcare Services"],
  ["Advanced AI Analytics for Insights", "Financial Services"],
  ["Generative AI Tools for Content", "Website Design & Development"],

  // How we work
  ["[ How we work ]", "How We Work"],
  ["AI Strategy Building", "Achieve Incredible Results in Just 4 Easy Steps"],
  [
    "A clear, step-by-step process that transforms your business goals into a practical and scalable AI strategy, driving efficiency and long-term growth.",
    "From understanding your business to delivering and optimizing your digital solutions, our four-step process is designed to support your success.",
  ],
  ["Business Discovery & Assessment", "Discover & Understand"],
  [
    "We analyze your business model, challenges, and existing systems to identify AI opportunities.",
    "We start by understanding your business, goals, and audience. This helps us identify the right strategy and create tailored solutions.",
  ],
  ["AI Strategy Design & Execution", "Plan & Strategize"],
  ["AI Implementation & System Integration", "Design, Develop & Execute"],
  ["Always Improving, Always Supporting", "Launch, Optimize & Grow"],

  // Projects
  ["[Project]", "Our Work"],
  ["AI-Powered Customer Support Platform", "Share House Manager"],
  ["Advanced Predictive Analytics Solution", "Educational Consultancy"],
  ["Smart Workflow Automation Platform", "BioTech Consultancy"],
  ["E-commerce Chatbot for Online Shopping", "Smart Property Manager"],
  ["AI Healthcare Assistant for Patient Support", "Fat Disorders & Metabolic Health"],
  ["Corporate HR Chatbot for Employee Services", "Share House Manager"],
  ["All-in-One AI Customer Support Platform", "Educational Consultancy"],

  // Testimonials — no invented personal quotes; use verified rating messaging
  ["Sarah Lee", "Client Rating"],
  ["Jane Dawson", "Client Rating"],
  ["Edgar Davids", "Client Rating"],

  // Blog — no fabricated posts
  ["[ Blog ]", "Insights"],
  [
    "Expert Articles, News & AI Best  Practices",
    "Digital Insights, News & Best Practices",
  ],
  [
    "Expert Articles, News & AI Best Practices",
    "Digital Insights, News & Best Practices",
  ],
  [
    "Multi-Channel Chatbots: Connecting with Customers Everywhere",
    "Insights coming soon",
  ],
  [
    "From Support to Sales: Expanding the Role of Chatbots for Business Growth",
    "Insights coming soon",
  ],
  [
    "Multi-Channel Chatbots: Engaging Customers Everywhere, Anytime",
    "Insights coming soon",
  ],
  [
    "Unlocking Greater Business Value with AI-Powered Consulting Services",
    "Insights coming soon",
  ],
  [
    "The Role of Artificial Intelligence in Redefining",
    "Insights coming soon",
  ],
  [
    "Top 5 Challenges in AI Adoption — And How to Overcome Them",
    "Insights coming soon",
  ],

  // Final CTA
  ["Start Your AI Journey with Us", "Start Your Digital Journey With Us"],
  ["Let’s Work Together", "Let’s Work Together"],
  ["LET’S WORK TOGETHER", "LET’S WORK TOGETHER"],
  [
    "Our consulting team is here to understand your unique challenges, explore opportunities, and guide you through every step of adopting AI solutions that deliver measurable business value.",
    "Elevate your digital presence with DigiTechDev, where smart strategy, creative innovation and reliable execution come together to deliver real results.",
  ],
  ["Start Free Trial", "Get Started"],
  ["Start Free Trial", "Get Started"],
  ["View All Services", "Explore Our Services"],
  ["View All Services", "Explore Our Services"],

  // Footer / branding leftovers
  [
    "Unlock performance with data-driven campaigns, creative storytelling, and impactful branding",
    "DigiTechDev provides digital solutions that combine creativity, technology and strategy to help businesses strengthen their online presence and grow.",
  ],
  ["auregon@gmail.com", "admin@digitechdev.com"],
  ["+91 6292226351", "+61 431 887 100"],
  ["+ (123) 1800-234-5678", "+61 431 887 100"],
  ["aigenix@gmail.com", "admin@digitechdev.com"],
  ["USA, New York – 1060 Str. First Avenue 1", "11 Glendale St, Surrey Hills"],
  ["123 Innovation Street, Tech City, USA", "11 Glendale St, Surrey Hills"],
  ["Copyright © 2026 Auregon by BravisThemes. All Rights Reserved.", "Copyright © DigiTechDev. All rights reserved."],
  ["Copyright © 2026 Auregon by BravisThemes. All Rights Reserved", "Copyright © DigiTechDev. All rights reserved."],
  ["Auregon", "DigiTechDev"],
];

function replaceTextNodes($, from, to) {
  const walker = $.root().find("*").contents().filter(function () {
    return this.type === "text" && this.data && this.data.includes(from);
  });
  walker.each((_, node) => {
    node.data = node.data.split(from).join(to);
  });
}

function applyPlainReplacements(html) {
  let out = html;
  for (const [from, to] of REPLACEMENTS) {
    if (!from) continue;
    out = out.split(from).join(to);
  }
  return out;
}

function enrichServices($) {
  // Prefer exact title matches already done; add short descriptions under service titles when present.
  const serviceBlurbs = {
    "Development Services":
      "Your website is the digital face of your business. We create modern, responsive and user-friendly websites that not only look great but also drive results.",
    "Marketing Services":
      "Our marketing services help your business stand out online, connect with your target audience and generate measurable results.",
    "Design Services":
      "We deliver professional and eye-catching design solutions that help your business stand out.",
    "Healthcare Services":
      "Our healthcare services help clinics, hospitals and healthcare professionals focus on patient care while we handle the rest.",
    "Financial Services":
      "We provide comprehensive financial solutions that help businesses grow, stay compliant and make smart decisions.",
  };

  $("h4,h3,.pxl-item--title").each((_, el) => {
    const title = $(el).text().replace(/\s+/g, " ").trim();
    const blurb = serviceBlurbs[title];
    if (!blurb) return;
    const desc = $(el)
      .closest(".elementor-widget-container, .pxl-item--inner, .pxl-post--inner, .elementor-icon-box-content")
      .find("p, .pxl-item--description, .elementor-icon-box-description")
      .first();
    if (desc.length) {
      desc.text(blurb);
    }
  });
}

function enrichProjects($) {
  const projects = {
    "Share House Manager": {
      cat: "Property Management",
      desc: "Transforming shared living through software that simplifies bookings, payments and communication.",
    },
    "Educational Consultancy": {
      cat: "Education",
      desc: "Empowering students and professionals with tailored local and international education pathways.",
    },
    "BioTech Consultancy": {
      cat: "Biotechnology",
      desc: "Empowering businesses with cutting-edge technological strategies and innovative digital solutions.",
    },
    "Smart Property Manager": {
      cat: "Property Management",
      desc: "Simplifying property management with smart solutions for landlords, investors and tenants.",
    },
    "Fat Disorders & Metabolic Health": {
      cat: "Healthcare",
      desc: "Providing support and resources to understand, manage and prevent fat disorders and metabolic health conditions.",
    },
  };

  $("h4,h3,.pxl-item--title").each((_, el) => {
    const title = $(el).text().replace(/\s+/g, " ").trim();
    const meta = projects[title];
    if (!meta) return;
    const wrap = $(el).closest(
      ".pxl-post--inner, .pxl-grid-item, .elementor-widget-container, .swiper-slide, article"
    );
    const desc = wrap
      .find("p, .pxl-item--description, .pxl-post--excerpt, .pxl-post-excerpt")
      .first();
    if (desc.length) desc.text(meta.desc);
    const cat = wrap
      .find(".pxl-post--category, .pxl-post-category, .category a, .pxl-item--category")
      .first();
    if (cat.length) cat.text(meta.cat);
  });
}

function enrichProcess($) {
  const steps = {
    "Discover & Understand":
      "We start by understanding your business, goals, and audience. This helps us identify the right strategy and create tailored solutions.",
    "Plan & Strategize":
      "Our team builds a clear, data-driven plan combining design, development, and marketing strategies to ensure your digital success.",
    "Design, Develop & Execute":
      "We turn ideas into impactful designs, high-performing websites/apps, and results-driven marketing—delivered with precision.",
    "Launch, Optimize & Grow":
      "After launch, we continuously monitor performance, optimize results, and refine strategies to help your business grow consistently.",
  };

  $("h4,h3,.pxl-item--title,.pxl-tabs--title").each((_, el) => {
    const title = $(el).text().replace(/\s+/g, " ").trim();
    const body = steps[title];
    if (!body) return;
    const wrap = $(el).closest(
      ".pxl-tabs--content, .elementor-tab-content, .pxl-item--inner, .elementor-widget-container, .pxl-process"
    );
    const desc = wrap.find("p, .pxl-item--description").first();
    if (desc.length) desc.text(body);
  });
}

function sanitizeTestimonials($) {
  // Remove invented personal quotations; keep orbit UI with verified messaging.
  const verified =
    "Trusted by businesses for delivering reliable, high-quality digital services. Our clients value our commitment, creativity, and results-driven approach.";

  $(".pxl-testimonial, .pxl-testimonial-carousel, .elementor-testimonial").each(
    (_, el) => {
      $(el).find("p, .pxl-item--description, .pxl-blockquote, blockquote").text(verified);
      $(el).find("h3,h4,.pxl-item--title,.pxl-testimonial--title").text("4.9+ Client Ratings");
      $(el)
        .find(".pxl-item--position, .pxl-testimonial--position, .elementor-testimonial-job")
        .text("View All Reviews");
    }
  );
}

function updateFooter($) {
  // Newsletter: do not present as active signup
  $("form.mc4wp-form, .pxl-mailchimp, .newsletter").each((_, el) => {
    const note = $(
      '<p class="dtd-newsletter-note">Newsletter signup coming soon.</p>'
    );
    $(el).replaceWith(note);
  });

  // Common footer link labels
  const map = {
    "What We Offer": "Website Design & Development",
    "Case Studies": "Mobile App Development",
    "Blog & Insights": "Social Media Marketing",
    Resources: "Search Engine Optimization",
    FAQs: "Graphic Design",
    About: "About Us",
    Services: "Our Team",
    Testimonials: "Contact Us",
    Pricing: "Privacy Policy",
    "Deep learning": "Medical Billing",
    Development: "Accounting & Financial Management",
    "Data Science": "Website Design & Development",
    Prediction: "Mobile App Development",
  };
  $("a").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (map[t]) $(el).text(map[t]);
  });
}

function addMarqueeSeo($) {
  // Ensure SEO Services appears in marquee if Mobile App Development nodes exist
  $(".pxl-text-marquee, .pxl-text-carousel").each((_, el) => {
    const html = $(el).html() || "";
    if (html.includes("Mobile App Development") && !html.includes("SEO Services")) {
      $(el).html(
        html.replaceAll(
          "Mobile App Development",
          "Mobile App Development</span></div><div class=\"pxl-item--text\"><span>SEO Services"
        )
      );
    }
  });
}

function setButtonLabel($, oldLabel, newLabel) {
  // Handles letter-split buttons used by the theme
  $("a,button,.elementor-button").each((_, el) => {
    const full = $(el).text().replace(/\s+/g, " ").trim();
    if (full === oldLabel || full.replace(/\u00a0/g, " ") === oldLabel) {
      const spans = $(el).find("span").filter((_, s) => {
        const t = $(s).children().length === 0 && $(s).text().length <= 2;
        return t;
      });
      if (spans.length >= newLabel.replace(/\s/g, "").length) {
        // rebuild letter spans when theme splits characters
        const letters = newLabel.replace(/\u00a0/g, " ");
        // leave structure; plain replace already handled many cases
      }
      $(el).attr("aria-label", newLabel);
    }
  });
}

const page = JSON.parse(fs.readFileSync(PAGE, "utf8"));
let html = applyPlainReplacements(page.bodyHtml);

const $ = cheerio.load(html, { decodeEntities: false });

// Why-choose intro paragraph if present as empty sibling — inject near why heading
$("h1,h2").each((_, el) => {
  if ($(el).text().includes("Digital Solutions That Engage and Convert")) {
    const p = $(el).parent().find("p").first();
    if (p.length && /AI|strategy|roadmap/i.test(p.text())) {
      p.text(
        "We help brands stand out with impactful digital experiences that are both visually compelling and strategically driven. By combining creative design with performance-focused strategies, we deliver solutions that capture attention, build trust, and encourage action."
      );
    } else if (!p.length) {
      $(el).after(
        "<p>We help brands stand out with impactful digital experiences that are both visually compelling and strategically driven. By combining creative design with performance-focused strategies, we deliver solutions that capture attention, build trust, and encourage action.</p>"
      );
    }
  }
  if ($(el).text().includes("Digital Solutions to Grow Your Business")) {
    const p = $(el).parent().find("p").first();
    if (p.length) {
      p.text(
        "Explore our development, marketing, design, healthcare and financial services, tailored to support your business goals."
      );
    }
  }
  if ($(el).text().includes("Explore Our Recent Projects") || $(el).text().includes("Our Work")) {
    /* project heading handled via replacements / enrich */
  }
});

// Project section eyebrow/heading if still Auregon
html = $.html();
html = html
  .split("Shaping the Future of Your Business With Smart AI Strategies")
  .join("Explore Our Recent Projects");
const $2 = cheerio.load(html, { decodeEntities: false });

enrichServices($2);
enrichProjects($2);
enrichProcess($2);
sanitizeTestimonials($2);
updateFooter($2);
addMarqueeSeo($2);

// Trusted heading for testimonials area
$2("h1,h2,h3").each((_, el) => {
  const t = $2(el).text();
  if (/testimonial|what our clients|clients say/i.test(t)) {
    $2(el).text("Trusted by Businesses for Quality Digital Services");
  }
});

page.bodyHtml = $2("body").length ? $2("body").html() : $2.root().html();
page.title = "Home AI Consulting – DigiTechDev";
page.description =
  "DigiTechDev delivers smart, reliable digital solutions that help businesses grow and scale across web, app, marketing, healthcare and financial services.";
page.mirroredAt = new Date().toISOString();

fs.writeFileSync(PAGE, JSON.stringify(page));
console.log("Updated", PAGE, "body length", page.bodyHtml.length);
