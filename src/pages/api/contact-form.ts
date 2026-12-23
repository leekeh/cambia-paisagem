import { ownerContactTemplate } from "../../lib/email/templates";
import { createFormRoute, text } from "../../lib/formRoute";

export const prerender = false;

export const POST = createFormRoute({
  label: "Contact form",
  ownerTemplate: ownerContactTemplate,
  validate: (body) =>
    text(body.tour) || text(body.message) ? null : "Tour or message is required",
});
