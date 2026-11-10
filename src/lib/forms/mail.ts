import "server-only";

/**
 * Envoi d'e-mails via l'API Resend (fetch, aucune dépendance).
 *
 * Variables : RESEND_API_KEY, CONTACT_INBOX (destinataire interne),
 * MAIL_FROM (expéditeur, domaine vérifié chez Resend).
 *
 * Sans configuration :
 *  - développement → le message est affiché dans la console du serveur ;
 *  - production    → échec explicite (jamais de faux « envoyé »).
 */

export type MailAttachment = { filename: string; content: Buffer };

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
  attachments?: MailAttachment[];
};

export class MailNotConfiguredError extends Error {}

export function isMailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_INBOX);
}

export function inboxAddress(): string {
  return process.env.CONTACT_INBOX ?? "";
}

/** Retire les retours à la ligne (anti-injection d'en-têtes). */
export function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendMail(msg: MailMessage): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key || !process.env.CONTACT_INBOX) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[mail:dev] À: ${msg.to}\nSujet: ${msg.subject}\n${msg.text}\n` +
          `Pièces jointes: ${msg.attachments?.map((a) => a.filename).join(", ") || "aucune"}`,
      );
      return;
    }
    throw new MailNotConfiguredError("RESEND_API_KEY / CONTACT_INBOX manquants");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.MAIL_FROM ?? "HOSANA GROUP ENGINEERING <onboarding@resend.dev>",
      to: [msg.to],
      subject: oneLine(msg.subject),
      text: msg.text,
      html: msg.html,
      reply_to: msg.replyTo,
      attachments: msg.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content.toString("base64"),
      })),
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
}
