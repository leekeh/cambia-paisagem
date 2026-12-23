import { Resend } from "resend";
import { env as cloudflareEnv } from "cloudflare:workers";

interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

interface MailEnv {
  resendApiKey?: string;
  fromEmail?: string;
  contactEmail?: string;
}

const env: MailEnv = {
  resendApiKey: cloudflareEnv.RESEND_API_KEY,
  fromEmail: cloudflareEnv.FROM_EMAIL,
  contactEmail: cloudflareEnv.CONTACT_EMAIL,
};
if (!env.resendApiKey || !env.fromEmail || !env.contactEmail) {
  console.warn(
    "⚠️ Mail environment variables are not fully configured. Emails will not be sent.",
  );
}

/**
 * Sends the request to the owner, then the auto-reply to the visitor.
 * Throws only if the owner's email fails: the request itself is then lost.
 */
export async function sendEmails(
  ownerMessage: OutgoingEmail,
  autoReply: OutgoingEmail,
): Promise<void> {
  if (!env.resendApiKey || !env.fromEmail || !env.contactEmail) {
    // return an error
    throw new Error("Missing environment variables for sending emails");
  }
  const resend = new Resend(env.resendApiKey);
  const from = env.fromEmail;

  const { error } = await resend.emails.send({ from, ...ownerMessage });
  if (error) throw new Error(error.message);

  const { error: autoReplyError } = await resend.emails.send({
    from,
    ...autoReply,
  });
  if (autoReplyError) console.error("Auto-reply failed:", autoReplyError);
}
