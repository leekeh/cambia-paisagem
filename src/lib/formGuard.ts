import { env } from "cloudflare:workers";

/** Returns a 429 response when one visitor sends too many forms, null otherwise. */
export async function rejectTooManyRequests(
  request: Request,
): Promise<Response | null> {
  const key = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const { success } = await env.FORM_RATE_LIMIT.limit({ key });
  if (success) return null;
  return new Response(JSON.stringify({ error: "Too many requests" }), {
    status: 429,
  });
}
