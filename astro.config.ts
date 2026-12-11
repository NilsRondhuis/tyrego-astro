import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { SITE } from "./src/data/site";

/** After the build, warns if the HTML still contains mockup placeholders ([Назва], [Telegram], [ціна]...). */
const placeholderCheck = () => ({
  name: "placeholder-check",
  hooks: {
    "astro:build:done": ({ dir, logger }: { dir: URL; logger: { warn: (m: string) => void } }) => {
      // Both language versions
      const html = ["index.html", "ru/index.html"]
        .map((p) => readFileSync(fileURLToPath(new URL(p, dir)), "utf8"))
        .join("\n");
      const found = [...new Set(html.match(/\[(Назва|Telegram|ціна|QR-код бота)\]/g) ?? [])];
      if (found.length)
        logger.warn(
          `У сторінці лишились заглушки: ${found.join(", ")}. Заповніть src/data/site.ts і src/data/prices.ts.`,
        );
      if (SITE.url.includes("example.com"))
        logger.warn(
          "SITE.url = example.com. Вкажіть справжній домен у src/data/site.ts (canonical, sitemap, Open Graph).",
        );
    },
  },
});

export default defineConfig({
  site: SITE.url,
  output: "static",
  trailingSlash: "ignore",
  devToolbar: { enabled: false },
  // Languages: Ukrainian at the root (/), Russian under /ru/
  i18n: {
    locales: ["uk", "ru"],
    defaultLocale: "uk",
    routing: { prefixDefaultLocale: false },
  },
  build: {
    format: "directory",
    // Single page: inline CSS removes a render-blocking request and speeds up LCP.
    inlineStylesheets: "always",
  },
  integrations: [
    sitemap({
      // 404 and the privacy policy are not indexed
      filter: (page) => !/\/(404|privacy)\/?$/.test(page),
      changefreq: "weekly",
      priority: 1,
      lastmod: new Date(),
      // In the sitemap every page links to its other-language version (xhtml:link hreflang)
      i18n: { defaultLocale: "uk", locales: { uk: "uk-UA", ru: "ru-UA" } },
    }),
    placeholderCheck(),
  ],
});
