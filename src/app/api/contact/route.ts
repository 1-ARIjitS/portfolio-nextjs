import { createTransport } from "nodemailer";
import { z } from "zod";

const contact = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email().max(200),
  subject: z.string().trim().max(300),
  message: z.string().trim().min(1).max(10_000),
});

/** Delivers the contact form to a Gmail inbox, sent through that same account, so no outside service reads it. Needs
    GMAIL_ADDRESS and GMAIL_APP_PASSWORD, a Google "app password" (see README). Replying to the mail answers the visitor. */
export async function POST(request: Request) {
  const { data } = contact.safeParse(await request.json().catch(() => null));
  if (!data) return new Response(null, { status: 400 });

  const { GMAIL_ADDRESS: inbox = "", GMAIL_APP_PASSWORD: pass } = process.env;
  try {
    await createTransport({ service: "gmail", auth: { user: inbox, pass } }).sendMail({
      from: { name: data.name, address: inbox },
      replyTo: { name: data.name, address: data.email },
      to: inbox,
      subject: data.subject || "Portfolio Contact Form",
      text: `${data.message}\n\n${data.name}\n${data.email}`,
    });
  } catch (error) {
    console.error("Contact form:", error);
    return new Response(null, { status: 502 });
  }
  return new Response(null, { status: 204 });
}
