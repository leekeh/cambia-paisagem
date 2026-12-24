import assert from "node:assert/strict";
import { test } from "node:test";
import { parseTemplate } from "./templateEngine.ts";
import {
  ownerBookingTemplate,
  ownerContactTemplate,
  ownerTransferTemplate,
} from "./templates.ts";

const visitor = { name: "Ana", email: "ana@example.com", phone: "+351 911" };

// For each form: the submitted values, and the table cells the owner must see.
const forms = [
  {
    form: "contact",
    template: ownerContactTemplate,
    values: { ...visitor, tour: "sintra", message: "Hello", lang: "en" },
    cells: ["sintra", "inglês"],
  },
  {
    form: "booking",
    template: ownerBookingTemplate,
    values: {
      ...visitor,
      tour: "Sintra",
      date: "2026-12-30",
      guests: 7,
      notes: "Wheelchair\nTwo | children",
      lang: "de",
    },
    cells: [
      "Sintra",
      "30 de dezembro de 2026",
      "7",
      "Wheelchair Two / children",
      "alemão",
    ],
  },
  {
    form: "transfer",
    template: ownerTransferTemplate,
    values: {
      ...visitor,
      type: "Private Taxi",
      pickup: "Airport",
      dropoff: "Hotel",
      date: "2026-12-30",
      time: "10:15",
      people: 3,
      note: "Two bags\nOne dog",
      lang: "pt",
    },
    cells: [
      "Private Taxi",
      "Airport",
      "Hotel",
      "30 de dezembro de 2026",
      "10:15",
      "3",
      "Two bags One dog",
      "português",
    ],
  },
];

for (const { form, template, values, cells } of forms) {
  test(`the ${form} email shows every field in the table`, () => {
    const { html } = parseTemplate(template, values);
    for (const cell of [...Object.values(visitor), ...cells]) {
      assert.ok(html.includes(`<td>${cell}</td>`), `missing cell: ${cell}`);
    }
    assert.ok(!html.includes("---"), "the divider row must not show");
    assert.ok(!html.includes("| Nota"), "the note must stay in the table");
  });
}

test("the contact email shows the message and escapes HTML", () => {
  const { html } = parseTemplate(ownerContactTemplate, {
    ...visitor,
    message: "<b>Hello</b>",
  });
  assert.ok(html.includes("&lt;b&gt;Hello&lt;/b&gt;"));
});
