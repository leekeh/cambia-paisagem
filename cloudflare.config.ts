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
      // Each visitor can send 5 forms per minute.
      FORM_RATE_LIMIT: bindings.rateLimit({
        namespace: "1001",
        simple: { limit: 5, period: 60 },
      }),
    },
  },
});
