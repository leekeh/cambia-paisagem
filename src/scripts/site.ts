// Runs once per visit: <ClientRouter /> keeps scripts alive between pages.
// Listeners are therefore on the document, and "astro:page-load" sets up a page.
import { validateEmail, validatePhone } from "../lib/validators";

// ─── Dialogs ────────────────────────────────────────────────────

function openDialog(id: string): HTMLDialogElement | null {
  const dialog = document.getElementById(id);
  if (!(dialog instanceof HTMLDialogElement)) return null;
  dialog.showModal();
  return dialog;
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const { target } = event;

  const opener = target.closest<HTMLElement>("[data-open]");
  if (opener) openDialog(opener.dataset.open!);

  // The dialog itself is only the target when the backdrop is clicked
  if (target.closest("[data-close]") || target.matches("dialog")) {
    target.closest("dialog")?.close();
  }

  // A link to a section of the same page does not close the mobile menu
  if (target.closest("#menu a")) {
    const menu = document.getElementById("menu");
    if (menu?.matches(":popover-open")) menu.hidePopover();
  }
});

// "close" does not bubble, so catch it on the way down
document.addEventListener(
  "close",
  (event) => {
    if (!(event.target instanceof HTMLDialogElement)) return;
    const form = event.target.querySelector("form");
    if (!form) return;
    form.reset();
    form.querySelectorAll("input").forEach((input) => showError(input, ""));
    showResult(form, "idle");
  },
  true,
);

// ─── Forms ──────────────────────────────────────────────────────

function showError(input: HTMLInputElement, message: string) {
  const error = document.getElementById(`${input.id}-error`);
  if (!error) return;
  error.textContent = message;
  error.hidden = !message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function getError(input: HTMLInputElement): string {
  const texts = document.getElementById(`${input.id}-error`)?.dataset;
  const value = input.value.trim();
  if (input.required && !value && !input.validity.badInput) {
    return texts?.required ?? input.validationMessage;
  }
  if (
    (input.type === "email" && validateEmail(value)) ||
    (input.type === "tel" && validatePhone(value))
  ) {
    return texts?.invalid ?? input.validationMessage;
  }
  // Limits of dates and numbers. The browser has a text for these.
  return input.validationMessage;
}

function validate(form: HTMLFormElement): boolean {
  const inputs = [...form.querySelectorAll("input")];
  for (const input of inputs) showError(input, getError(input));
  form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  return !form.querySelector('[aria-invalid="true"]');
}

function showResult(form: HTMLFormElement, result: "idle" | "error" | "success") {
  const success =
    form.parentElement?.querySelector<HTMLElement>("[data-success]");
  form.hidden = result === "success";
  form.querySelector<HTMLElement>("[data-error]")!.hidden = result !== "error";
  if (!success) return;
  success.hidden = result !== "success";
  if (result === "success") success.focus();
}

async function send(form: HTMLFormElement) {
  const button = form.querySelector<HTMLButtonElement>("[type=submit]")!;
  const body = JSON.stringify({
    ...Object.fromEntries(new FormData(form)),
    lang: document.documentElement.lang,
  });
  button.disabled = true;
  try {
    const response = await fetch(form.dataset.endpoint!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (!response.ok) {
      throw new Error(`Status ${response.status}: ${await response.text()}`);
    }
    showResult(form, "success");
  } catch (error) {
    console.error("Form submit failed:", error);
    showResult(form, "error");
  } finally {
    button.disabled = false;
  }
}

// Captured, to run before <ClientRouter /> handles the submit as a page load
document.addEventListener("submit", onSubmit, true);

function onSubmit(event: SubmitEvent) {
  const form = event.target as HTMLFormElement;

  // A short form on the page: continue in the dialog with the same values
  if (form.dataset.continueIn) {
    event.preventDefault();
    const target = openDialog(form.dataset.continueIn)?.querySelector("form");
    for (const [name, value] of new FormData(form)) {
      const field = target?.elements.namedItem(name);
      if (value && field && "value" in field) field.value = String(value);
    }
    return;
  }

  if (!form.dataset.endpoint) return;
  event.preventDefault();
  if (!validate(form)) return;

  // The contact form needs a tour or a message
  const eitherError = form.querySelector<HTMLElement>("[data-either-error]");
  if (eitherError) {
    const data = new FormData(form);
    eitherError.hidden = Boolean(
      data.get("tour") || String(data.get("message")).trim(),
    );
    if (!eitherError.hidden) return;
  }
  send(form);
}

function setUpForms() {
  for (const form of document.querySelectorAll("form")) form.noValidate = true;

  const isoDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const today = new Date();
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  for (const input of document.querySelectorAll<HTMLInputElement>(
    "input[type=date]",
  )) {
    input.min = isoDate(today);
    input.max = isoDate(nextYear);
  }
}

// ─── Theme song ─────────────────────────────────────────────────

// Not part of the page, so it keeps playing when the visitor opens another one
const song = new Audio();
song.loop = true;

function playSong(src: string) {
  if (song.src !== new URL(src, location.href).href) song.src = src;
  song.play().catch((error) => {
    console.error("Song failed to play:", error);
    showSongState();
  });
}

function showSongState() {
  const button = document.querySelector<HTMLElement>("[data-song]");
  if (!button) return;
  const label = song.paused ? button.dataset.play! : button.dataset.pause!;
  button.toggleAttribute("data-playing", !song.paused);
  button.setAttribute("aria-label", label);
  button.querySelector("span")!.textContent = label;
}

song.addEventListener("play", showSongState);
song.addEventListener("pause", showSongState);

document.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLElement>("[data-song]");
  if (!button) return;
  if (song.paused) playSong(button.dataset.song!);
  else song.pause();
});

function setUpSong() {
  const button = document.querySelector<HTMLElement>("[data-song]");
  if (!song.paused) {
    // Each language has its own song
    if (button) playSong(button.dataset.song!);
    else song.pause();
  }
  showSongState();
}

// ─── Video ──────────────────────────────────────────────────────

function setUpVideo() {
  const video = document.querySelector<HTMLVideoElement>("video[data-src]");
  const button = document.querySelector<HTMLElement>("[data-video-toggle]");
  if (!video || !button) return;

  const toggle = () => {
    if (!video.src) video.src = video.dataset.src!;
    if (video.paused) video.play().catch(showState);
    else video.pause();
  };
  const showState = () => {
    button.toggleAttribute("data-playing", !video.paused);
    button.setAttribute(
      "aria-label",
      video.paused ? button.dataset.play! : button.dataset.pause!,
    );
  };
  video.addEventListener("play", showState);
  video.addEventListener("pause", showState);
  button.addEventListener("click", toggle);

  const { connection } = navigator as { connection?: { saveData?: boolean } };
  const quiet =
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    connection?.saveData;
  if (!quiet) toggle();
}

document.addEventListener("astro:page-load", () => {
  setUpForms();
  setUpSong();
  setUpVideo();
});
