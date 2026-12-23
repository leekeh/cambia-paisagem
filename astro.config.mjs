// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";

import cloudflare from "@astrojs/cloudflare";

import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.cambiatours.com",
  output: "static",
  // Astro 7 defaults to "jsx", which strips visible spaces between inline elements
  compressHTML: true,
  adapter: cloudflare({ imageService: "passthrough" }),
  devToolbar: { enabled: false },
  integrations: [
    react(),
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
  vite: {
    optimizeDeps: {
      include: [
        "@mantine/core",
        "@mantine/dates",
        "@mantine/form",
        "@mantine/hooks",
        "dayjs",
        "dayjs/locale/pt",
        "dayjs/locale/de",
      ],
    },
  },
  i18n: {
    defaultLocale: "en",
    locales: ["pt", "en", "de"],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
});
