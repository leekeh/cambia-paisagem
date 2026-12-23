import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "cambia-paisagem",
    compatibilityDate: "2026-12-01",
    observability: { enabled: true },
    env: {
      // Values are set in the Cloudflare dashboard. Deploys fail if one is missing.
      RESEND_API_KEY: bindings.secret(),
      FROM_EMAIL: bindings.secret(),
      CONTACT_EMAIL: bindings.secret(),
    },
  },
});
