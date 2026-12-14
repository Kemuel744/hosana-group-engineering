"use server";

import { randomBytes } from "node:crypto";

import { markLeadEmail, saveLead, type NewLead } from "@/lib/db/leads";
import {
  ALLOWED_EXTENSIONS,
  MAX_FILE_BYTES,
  MAX_FILES,
  MAX_TOTAL_BYTES,
  contactSchema,
  localeSchema,
  quoteSchema,
  type FormErrorCode,
  type FormState,
} from "@/lib/forms/schemas";
import {
  escapeHtml,
  inboxAddress,
  oneLine,
  sendMail,
  type MailAttachment,
} from "@/lib/forms/mail";
import { rateLimit } from "@/lib/forms/rate-limit";
import { verifyTurnstile } from "@/lib/forms/turnstile";
import { clientIp } from "@/lib/http/client-ip";
import { site } from "@/lib/site";

type Locale = "fr" | "en";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function makeReference(prefix: "C" | "D"): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `HGE-${prefix}-${ymd}-${randomBytes(2).toString("hex").toUpperCase()}`;
}

function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

function fieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, FormErrorCode> {
  const out: Record<string, FormErrorCode> = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "");
    if (key && !(key in out)) out[key] = i.message as FormErrorCode;
  }
  return out;
}

/** Anti-spam commun : honeypot silencieux, débit, Turnstile. */
async function guard(
  fd: FormData,
  scope: string,
): Promise<
  | { ok: true }
  | { ok: false; state: FormState; silent?: boolean }
> {
  // Honeypot : un bot remplit ce champ. On répond « succès » sans rien envoyer.
  if (str(fd, "company_website") !== "") {
    return { ok: false, silent: true, state: { status: "error" } };
  }
  const ip = await clientIp();
  if (!(await rateLimit(`${scope}:${ip ?? "unknown"}`, MAX_PER_WINDOW, WINDOW_MS))) {
    return { ok: false, state: { status: "error", code: "rateLimited" } };
  }
  const token = str(fd, "cf-turnstile-response") || null;
  if (!(await verifyTurnstile(token, ip))) {
    return { ok: false, state: { status: "error", code: "captcha" } };
  }
  return { ok: true };
}

/** Valide les pièces jointes (taille, extension, nombre) et les lit en mémoire. */
async function readAttachments(
  fd: FormData,
): Promise<{ files: MailAttachment[] } | { error: true }> {
  const raw = fd
    .getAll("attachments")
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (raw.length > MAX_FILES) return { error: true };
  if (raw.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) {
    return { error: true };
  }

  const files: MailAttachment[] = [];
  for (const f of raw) {
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (
      f.size > MAX_FILE_BYTES ||
      !(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)
    ) {
      return { error: true };
    }
    // Nom nettoyé : pas de chemin, caractères sûrs uniquement.
    const safe = f.name.replace(/[^\w.\- ]+/g, "_").slice(-100);
    files.push({ filename: safe, content: Buffer.from(await f.arrayBuffer()) });
  }
  return { files };
}

function rows(entries: [string, string][]): { text: string; html: string } {
  const filled = entries.filter(([, v]) => v.trim() !== "");
  return {
    text: filled.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html:
      `<table cellpadding="6" style="border-collapse:collapse;font:14px Arial,sans-serif">` +
      filled
        .map(
          ([k, v]) =>
            `<tr><td style="color:#555;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td>` +
            `<td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
        )
        .join("") +
      `</table>`,
  };
}

const ACK: Record<Locale, { subject: (ref: string) => string; body: (name: string, ref: string, kind: "C" | "D") => string }> = {
  fr: {
    subject: (ref) => `Votre demande a bien été reçue (${ref})`,
    body: (name, ref, kind) =>
      `Bonjour ${name},\n\nNous avons bien reçu ${kind === "D" ? "votre demande de devis" : "votre message"}. ` +
      `Notre équipe vous répondra dans les meilleurs délais.\n\nRéférence : ${ref}\n` +
      `Merci de la rappeler dans vos échanges.\n\nCordialement,\n${site.name}\n${site.contact.phones[0] ?? ""}`,
  },
  en: {
    subject: (ref) => `We have received your request (${ref})`,
    body: (name, ref, kind) =>
      `Hello ${name},\n\nWe have received your ${kind === "D" ? "quote request" : "message"}. ` +
      `Our team will get back to you shortly.\n\nReference: ${ref}\n` +
      `Please quote it in any further correspondence.\n\nKind regards,\n${site.name}\n${site.contact.phones[0] ?? ""}`,
  },
};

async function deliver(opts: {
  kind: "C" | "D";
  locale: Locale;
  subject: string;
  entries: [string, string][];
  replyTo: string;
  name: string;
  attachments?: MailAttachment[];
  /** Champs persistés en base (hors référence, type et locale calculés ici). */
  lead: Omit<NewLead, "reference" | "kind" | "locale" | "attachments">;
}): Promise<FormState> {
  const reference = makeReference(opts.kind);

  // 1. La base d'abord : une demande ne doit jamais être perdue.
  const stored = await saveLead({
    ...opts.lead,
    reference,
    kind: opts.kind === "D" ? "quote" : "contact",
    locale: opts.locale,
    attachments: opts.attachments,
  });
  const { text, html } = rows([["Référence", reference], ...opts.entries]);

  // 2. Notification interne.
  try {
    await sendMail({
      to: inboxAddress() || "dev@localhost",
      subject: `[${reference}] ${opts.subject}`,
      text,
      html,
      replyTo: opts.replyTo,
      attachments: opts.attachments,
    });
  } catch (err) {
    console.error("[forms] échec d'envoi", err);
    if (stored.saved) {
      // La demande est conservée et visible dans l'admin : la réponse au
      // visiteur reste positive, mais l'incident doit être surveillé.
      await markLeadEmail(reference, false, err instanceof Error ? err.message : String(err));
      return { status: "success", reference };
    }
    return { status: "error", code: "unavailable" };
  }
  await markLeadEmail(reference, true);

  // Accusé de réception : un échec ici ne doit pas faire échouer la demande.
  try {
    const ack = ACK[opts.locale];
    const body = ack.body(opts.name, reference, opts.kind);
    await sendMail({
      to: opts.replyTo,
      subject: ack.subject(reference),
      text: body,
      html: `<div style="font:14px Arial,sans-serif;white-space:pre-wrap">${escapeHtml(body)}</div>`,
    });
  } catch (err) {
    console.warn("[forms] accusé de réception non envoyé", err);
  }

  return { status: "success", reference };
}

export async function submitContact(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const g = await guard(fd, "contact");
  if (!g.ok) {
    return g.silent ? { status: "success", reference: "HGE-C-0" } : g.state;
  }

  const locale = localeSchema.parse(str(fd, "locale"));
  const parsed = contactSchema.safeParse({
    name: str(fd, "name"),
    manager: str(fd, "manager"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    location: str(fd, "location"),
    message: str(fd, "message"),
    consent: str(fd, "consent"),
  });
  if (!parsed.success) {
    return { status: "error", code: "invalid", fields: fieldErrors(parsed.error.issues) };
  }
  const d = parsed.data;

  return deliver({
    kind: "C",
    locale,
    subject: `Contact — ${oneLine(d.name)}`,
    entries: [
      ["Nom / Société", d.name],
      ["Responsable", d.manager],
      ["E-mail", d.email],
      ["Téléphone", d.phone],
      ["Pays / Ville", d.location],
      ["Langue du site", locale],
      ["Message", d.message],
    ],
    replyTo: d.email,
    name: d.manager || d.name,
    lead: {
      name: d.name,
      contactName: d.manager,
      email: d.email,
      phone: d.phone,
      city: d.location,
      message: d.message,
      consent: true,
    },
  });
}

export async function submitQuote(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const g = await guard(fd, "quote");
  if (!g.ok) {
    return g.silent ? { status: "success", reference: "HGE-D-0" } : g.state;
  }

  const locale = localeSchema.parse(str(fd, "locale"));
  const parsed = quoteSchema.safeParse({
    company: str(fd, "company"),
    manager: str(fd, "manager"),
    role: str(fd, "role"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    country: str(fd, "country"),
    city: str(fd, "city"),
    projectType: str(fd, "projectType"),
    description: str(fd, "description"),
    volume: str(fd, "volume"),
    depth: str(fd, "depth"),
    startDate: str(fd, "startDate"),
    consent: str(fd, "consent"),
  });
  if (!parsed.success) {
    return { status: "error", code: "invalid", fields: fieldErrors(parsed.error.issues) };
  }

  const att = await readAttachments(fd);
  if ("error" in att) {
    return { status: "error", code: "invalid", fields: { attachments: "files" } };
  }
  const d = parsed.data;

  return deliver({
    kind: "D",
    locale,
    subject: `Devis — ${oneLine(d.company)} — ${oneLine(d.projectType)}`,
    entries: [
      ["Société", d.company],
      ["Responsable", d.manager],
      ["Fonction", d.role],
      ["E-mail", d.email],
      ["Téléphone", d.phone],
      ["Pays", d.country],
      ["Ville", d.city],
      ["Type de projet", d.projectType],
      ["Volume estimatif", d.volume],
      ["Profondeur souhaitée", d.depth],
      ["Démarrage souhaité", d.startDate],
      ["Langue du site", locale],
      ["Pièces jointes", att.files.map((f) => f.filename).join(", ")],
      ["Description", d.description],
    ],
    replyTo: d.email,
    name: d.manager,
    attachments: att.files,
    lead: {
      name: d.company,
      contactName: d.manager,
      email: d.email,
      phone: d.phone,
      company: d.company,
      country: d.country,
      city: d.city,
      projectType: d.projectType,
      volume: d.volume,
      depth: d.depth,
      startDate: d.startDate,
      message: d.description,
      consent: true,
    },
  });
}
