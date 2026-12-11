# TyreGo — 24/7 mobile tyre service landing page

Bilingual (Ukrainian / Russian) landing page for **TyreGo**, a 24/7 mobile tyre fitting and roadside assistance service in Kyiv and the Kyiv region. Live at **[tyrego.kyiv.ua](https://tyrego.kyiv.ua)**.

A fully static [Astro](https://astro.build) site. Every lead lands in Telegram, and visitors can save the company's Telegram bot for one-tap emergency calls. Search engines and AI assistants get rich structured data.

---

## Features

### For visitors
- **One-tap contact.** Call, Telegram and Viber buttons in the hero, header and a sticky mobile bar.
- **Lead forms → Telegram.** Three forms (urgent callback, seasonal tyre change booking, fleet service) send leads straight to a Telegram chat through a small PHP handler.
- **Telegram bot.** A dedicated section promotes [@tyrego_service_bot](https://t.me/tyrego_service_bot). The QR code is generated at build time, and each form's success state offers to add the bot.
- **Transparent pricing.** Roadside and mobile tyre fitting price tables, with tabs for cars, crossovers and trucks.
- **Google reviews slider.** Real review screenshots from Google Maps, in an accessible scroll-snap carousel with no library.
- **Service area map.** A Leaflet + OpenStreetMap polygon of the call-out area, lazy-loaded near the footer.
- **FAQ.** Native `<details>`, mirrored into `FAQPage` JSON-LD.
- **Privacy policy and localized 404.** Both are `noindex` and excluded from the sitemap.

### Under the hood
- **Static output.** `npm run build` produces a `dist/` folder ready for any shared hosting.
- **i18n.** Ukrainian at `/`, Russian at `/ru/`. One markup for both languages, with texts in a typed dictionary. hreflang, `x-default` and per-language sitemap alternates are included.
- **Performance.**
  - Inlined CSS and AVIF/WebP images with responsive `srcset`.
  - Self-hosted fonts with metric-adjusted fallbacks.
  - Map and polyfills load only when needed.
- **Accessibility.**
  - Semantic landmarks, skip link and visible focus.
  - 44px touch targets, `prefers-reduced-motion` support and a WCAG-friendly tab pattern.
  - Carousel announcements for screen readers. Tested down to 320px width.
- **SEO and AI search.**
  - JSON-LD: `AutoRepair` + `EmergencyService`, `OfferCatalog` with prices, `GeoShape` service area, `FAQPage`, `HowTo`.
  - Open Graph image, sitemap and `robots.txt` with explicit AI crawler rules.
  - [`llms.txt`](https://llmstxt.org) and `llms-full.txt` in both languages.
- **Analytics.** Google Tag Manager in production builds only. Forms push a `form_success` event to `dataLayer` without any personal data.
- **Single source of truth.** Prices, FAQ and contacts live in `src/data/` and flow into the page, JSON-LD and `llms.txt` automatically.

## Tech stack

| | |
|---|---|
| Framework | Astro 7 (static) + TypeScript |
| Styling | Plain CSS with custom properties, no framework |
| Map | Leaflet 1.9 + OpenStreetMap tiles |
| Forms backend | PHP 8 → Telegram Bot API |
| Fonts | Roboto Condensed, IBM Plex Sans (`@fontsource`) |
| Other | `@astrojs/sitemap`, `qrcode`, `@microsoft/focusgroup-polyfill` |

## Getting started

Requires **Node.js 20+**.

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check .astro and .ts files
npm run build     # static build into dist/
npm run preview   # serve the production build locally
```

The build warns with `[placeholder-check]` if any mockup placeholders (for example `[ціна]`) are left in the HTML.

## Configuration

Almost everything business-related is configured in a few data files.

| File | What it controls |
|---|---|
| `src/data/site.ts` | Domain, brand, phone, Telegram username, Telegram bot, Viber, email, GTM ID, Google Maps link, service area cities |
| `src/data/prices.ts` | All prices. Numbers are shared, labels are given per language |
| `src/data/faq.ts` | FAQ in both languages |
| `src/data/reviews.ts` | Google review screenshots and their alt text |
| `src/data/service-area.ts` | Service area polygon for the map and JSON-LD (edit visually on [geojson.io](https://geojson.io)) |
| `src/i18n/ui.ts` | All page copy, Ukrainian and Russian |

**Adding a review.** Drop a PNG into `src/assets/images/reviews/` and add an entry to `src/data/reviews.ts`.

## Telegram integration

### Lead forms
The forms `POST` to `/send.php` (`public/send.php`). The handler validates the phone, drops bot submissions caught by the honeypot field, and forwards a formatted message to Telegram. The message includes the form type, phone, reason or number of vehicles, site language and Kyiv time.

1. Create a bot with [@BotFather](https://t.me/BotFather) and get its token.
2. Find the target chat id. Message the bot, then open `https://api.telegram.org/bot<TOKEN>/getUpdates`. Group chats have a negative id.
3. Copy `send-config.example.php` to `send-config.php` and fill in `telegram_token` and `telegram_chat_id`.
4. Upload `send-config.php` **one level above** the web root (next to `public_html/`). Alternatively, put it next to `send.php`, where `.htaccess` denies direct access.

> `send-config.php` is git-ignored. Never commit it.

The client treats a submission as successful only if the handler returns JSON `{"ok": true}`. If PHP is not executed on the host, the visitor sees an error, so leads are never lost silently. To use a different backend, point `SITE.formEndpoint` at it and return the same JSON.

### Customer bot
The bot username is set in `SITE.telegramBot`. The landing page links to it in the bot section, with a QR code for desktop visitors, and after a booking is submitted. The bot itself is a separate service and is not part of this repository.

## Analytics events

After the server confirms a submission, each form pushes one event:

```js
window.dataLayer.push({
  event: 'form_success',
  form_type: 'emergency' | 'season' | 'fleet',
  problem: 'Пробите колесо', // emergency form only, the selected option
  cars_count: 3,             // fleet form only, if filled in
  page_language: 'uk' | 'ru',
});
```

The event is not pushed on validation errors, server errors or honeypot hits, and a double click still produces one event. Phone numbers never reach `dataLayer`. In GTM, use a **Custom Event** trigger named `form_success` and Data Layer Variables for the parameters.

## Deployment

Upload the **contents** of `dist/` to the web root (`public_html/`, `www/`, …).

### Apache
`public/.htaccess` is included and covers:
- HTTPS redirect (proxy-aware, works behind nginx front ends);
- non-www canonical host and HSTS;
- localized 404 pages;
- long-term caching for hashed `_astro/` assets;
- gzip and UTF-8 for text files;
- denied access to `send-config.php`.

### Nginx

```nginx
charset utf-8;
charset_types text/plain application/xml application/manifest+json;
error_page 404 /404.html;
location /ru/ { error_page 404 /ru/404/index.html; }
location /_astro/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location ~* \.(html|txt|xml|webmanifest)$ { add_header Cache-Control "public, max-age=0, must-revalidate"; }
location = /send-config.php { deny all; }
```

### After launch
- Submit `sitemap-index.xml` to [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters). Bing powers ChatGPT Search and Copilot.
- Validate the structured data with the [Rich Results Test](https://search.google.com/test/rich-results) and [validator.schema.org](https://validator.schema.org).

## Project structure

```
src/
  assets/images/   photos and review screenshots (optimized at build time)
  components/      Landing, LeadForm, PriceTable, TireTabs, ReviewsSlider, PrivacyPage, NotFound, Icon
  data/            content (site, prices, faq, reviews, privacy, service-area) and generators (schema, llm)
  i18n/            language config and the UI dictionary
  layouts/         Base.astro: <head>, SEO meta, JSON-LD, GTM
  pages/           uk pages at the root, ru pages in ru/, robots.txt, llms*.txt, webmanifest
  scripts/         main.ts (tabs, forms, analytics, sticky bar, slider), area-map.ts (Leaflet)
  styles/          global.css (tokens, base, components), sections.css (page sections)
public/            .htaccess, send.php, favicons
```

## Content conventions

- **No colons in user-facing copy.** This applies to page texts, meta tags, FAQ, alt text, JSON-LD and `llms.txt`. It is a deliberate style rule of the brand.
- Reviews are shown in their original language on both language versions.
- Code comments are in English, and site copy is in Ukrainian and Russian.

## License

The source code is published for reference. The TyreGo name, logo, photos, texts and review screenshots belong to their respective owners and may not be reused without permission.
