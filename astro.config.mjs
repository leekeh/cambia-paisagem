// @ts-check
import { defineConfig } from "astro/config";

import cloudflare from "@astrojs/cloudflare";

import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.cambiatours.com",
  output: "static",
  // Astro 7 defaults to "jsx", which strips visible spaces between inline elements
  compressHTML: true,
  adapter: cloudflare({ imageService: "compile" }),
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          pt: "pt-PT",
          de: "de-DE",
        },
      },
    }),
  ],
  i18n: {
    defaultLocale: "en",
    locales: ["pt", "en", "de"],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});
