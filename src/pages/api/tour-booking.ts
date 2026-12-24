import { ownerBookingTemplate } from "../../lib/email/templates";
import { createFormRoute } from "../../lib/formRoute";

export const prerender = false;

export const POST = createFormRoute({
  label: "Tour booking",
  ownerTemplate: ownerBookingTemplate,
});
