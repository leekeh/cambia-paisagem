import { ownerTransferTemplate } from "../../lib/email/templates";
import { createFormRoute, text } from "../../lib/formRoute";

export const prerender = false;

const typeLabels: Record<string, string> = {
  "private-taxi": "Private Taxi",
  "airport-cruise-transfer": "Airport/Cruise Transfer",
};

export const POST = createFormRoute({
  label: "Transfer request",
  ownerTemplate: ownerTransferTemplate,
  toOwnerValues: (body) => ({
    ...body,
    type: typeLabels[text(body.type)] ?? "Transfer",
  }),
});
