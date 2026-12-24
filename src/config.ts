export const phoneNumber = "+351 913 321 494";
export const emailAddress = "bookcambia@gmail.com";

/** Tours on the home page, in this order. Use the slugs from src/content/tours. */
export const featuredTourSlugs = ["sintra", "evora", "fado"];

/** PLACEHOLDER: replace with the link to Nuno's own GetYourGuide page. */
export const getYourGuideUrl = "https://www.getyourguide.com/";

export function whatsappUrl(message?: string): string {
  const url = `https://wa.me/${phoneNumber.replace(/\D/g, "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
