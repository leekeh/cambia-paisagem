declare module "cloudflare:workers" {
  export const env: {
    RESEND_API_KEY: string;
    FROM_EMAIL: string;
    CONTACT_EMAIL: string;
    FORM_RATE_LIMIT: {
      limit(options: { key: string }): Promise<{ success: boolean }>;
    };
  };
}
