const urls = [
  "https://digitechdev.com.au/services/marketing/social-media-marketing/",
  "https://digitechdev.com.au/services/digital-marketing/social-media-marketing/",
  "https://digitechdev.com.au/services/development/website-design-development/",
  "https://digitechdev.com.au/services/development/mobile-app-development/",
  "https://digitechdev.com.au/services/design/graphics-designing/",
  "https://digitechdev.com.au/services/marketing/search-engine-optimization/",
  "https://digitechdev.com.au/services/digital-marketing/search-engine-optimization/",
  "https://digitechdev.com.au/services/healthcare/medical-billing/",
  "https://digitechdev.com.au/services/financial/accounting-financial-management/",
  "https://digitechdev.com.au/services/",
];

for (const url of urls) {
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "Mozilla/5.0" } });
    console.log(res.status, res.url === url ? "ok" : "-> " + res.url, url);
  } catch (e) {
    console.log("ERR", url, e.message);
  }
}
