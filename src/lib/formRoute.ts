import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { sendEmails } from "./email/sender";
import { parseTemplate } from "./email/templateEngine";
import { getUserAutoReplyTemplate } from "./email/templates";
import { validateEmail, validateName, validatePhone } from "./validators";

type FormBody = Record<string, unknown>;

interface FormRouteOptions {
  /** Name of the form in the error log */
  label: string;
  /** Template of the email to the owner */
  ownerTemplate: string;
  /** Extra check for this form. Returns an error message, or null if valid. */
  validate?: (body: FormBody) => string | null;
  /** Values for the owner's template, if they differ from the submitted ones */
  toOwnerValues?: (body: FormBody) => FormBody;
}

/** Returns the trimmed text of a submitted field, or "" if it is not text. */
export function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function json(body: object, status: number): Response {
  return new Response(JSON.stringify(body), { status });
}

/** Creates the POST handler that all the form APIs share. */
export function createFormRoute({
  label,
  ownerTemplate,
  validate,
  toOwnerValues = (body) => body,
}: FormRouteOptions): APIRoute {
  return async ({ request }) => {
    try {
      const { success } = await env.FORM_RATE_LIMIT.limit({
        key: request.headers.get("CF-Connecting-IP") ?? "unknown",
      });
      if (!success) return json({ error: "Too many requests" }, 429);

      const body: FormBody = (await request.json()) ?? {};
      const name = text(body.name);
      const email = text(body.email);

      const error =
        (!name && "Name is required") ||
        (!email && "Email is required") ||
        validateName(name) ||
        validateEmail(email) ||
        validatePhone(text(body.phone)) ||
        validate?.(body);
      if (error) return json({ error }, 400);

      const ownerMessage = parseTemplate(ownerTemplate, toOwnerValues(body));
      const autoReply = parseTemplate(
        getUserAutoReplyTemplate(text(body.lang)),
        { name },
      );

      await sendEmails(
        {
          to: env.CONTACT_EMAIL,
          subject: ownerMessage.subject,
          html: ownerMessage.html,
          replyTo: email,
        },
        { to: email, subject: autoReply.subject, html: autoReply.html },
      );

      return json({ ok: true }, 200);
    } catch (error) {
      console.error(`${label} error:`, error);
      return json({ error: "Internal server error" }, 500);
    }
  };
}
