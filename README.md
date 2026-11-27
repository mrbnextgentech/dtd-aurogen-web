# Auregon (Next.js)

Pixel-faithful Next.js mirror of the official Auregon WordPress demo at [auregon.bravisthemes.com](https://auregon.bravisthemes.com).

## What’s included

- **158 mirrored routes** (SSG build generates 161 app routes including not-found): all 14 homepage demos (multi + one-page), landing, inner pages, blog, portfolio, services, shop/cart/checkout/wishlist/products, taxonomies, and templates present on the live site
- Theme CSS/JS/fonts/images from the purchased package under `public/wp-content/themes/auregon/`
- Live demo HTML snapshots in `content/pages/*.json` (no invented copy or layouts)
- Next.js rewrites proxy `/wp-content/uploads`, `/wp-content/plugins`, and `/wp-includes` to the live demo when a file isn’t local

## Commands

```bash
npm run mirror   # re-scrape live demo into content/pages (requires network)
npm run build    # production SSG build
npm start        # http://localhost:3000
npm run dev      # local preview
```

See `content/manifest.json` for the full route list.

## Source of truth

Only content present on the live demo or in the theme package is included. The unlabeled “Coming Soon” homepage slot on the landing page has no public URL and is not mirrored.

Shop checkout / my-account are UI mirrors (WooCommerce server checkout is not reimplemented as a payment backend).
