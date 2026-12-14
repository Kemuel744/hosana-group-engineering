import "server-only";

import type { MailAttachment } from "@/lib/forms/mail";

import { getDb } from "./supabase";

/**
 * Persistance des demandes contact / devis.
 *
 * Philosophie : la base est la source de vérité, l'e-mail est une
 * notification. Une panne Supabase ne doit pas faire perdre la demande
 * (l'e-mail reste envoyé), et une panne Resend ne doit pas la faire
 * disparaître (elle reste consultable dans l'admin).
 */

export const ATTACHMENT_BUCKET = "leads";

export type LeadKind = "contact" | "quote";

export type NewLead = {
  reference: string;
  kind: LeadKind;
  locale: "fr" | "en";
  /** Nom de la société (devis) ou du demandeur (contact). */
  name: string;
  /** Interlocuteur au sein de la société. */
  contactName?: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  city?: string;
  projectType?: string;
  volume?: string;
  depth?: string;
  /** Date de démarrage souhaitée, au format AAAA-MM-JJ. */
  startDate?: string;
  /** Message (contact) ou description du besoin (devis). */
  message?: string;
  consent?: boolean;
  attachments?: MailAttachment[];
};

export type SaveLeadResult = {
  saved: boolean;
  /** `not-configured` : Supabase absent, comportement e-mail seul. */
  reason?: "not-configured" | "failed";
  storedAttachments: number;
};

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  dwg: "image/vnd.dwg",
};

function mimeFor(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[ext] ?? "application/octet-stream";
}

function nullable(value?: string): string | null {
  const v = value?.trim();
  return v ? v : null;
}

/** Chemin de stockage sûr : pas de séparateurs, nom court, préfixé par la référence. */
function storagePath(leadId: string, reference: string, filename: string): string {
  const safe = filename.replace(/[^\w.\-]+/g, "_").slice(-100);
  return `${leadId}/${reference}-${safe}`;
}

/**
 * Enregistre une demande et ses pièces jointes.
 *
 * N'échoue jamais bruyamment : renvoie `{ saved: false }` et journalise.
 * L'appelant décide de la réponse à afficher au visiteur.
 */
export async function saveLead(lead: NewLead): Promise<SaveLeadResult> {
  const supabase = getDb();
  if (!supabase) return { saved: false, reason: "not-configured", storedAttachments: 0 };

  try {
    return await insertLead(supabase, lead);
  } catch (err) {
    // Réseau, DNS, projet suspendu… : le formulaire ne doit jamais casser.
    console.error("[db] exception à l'enregistrement", {
      reference: lead.reference,
      message: err instanceof Error ? err.message : String(err),
    });
    return { saved: false, reason: "failed", storedAttachments: 0 };
  }
}

async function insertLead(
  supabase: NonNullable<ReturnType<typeof getDb>>,
  lead: NewLead,
): Promise<SaveLeadResult> {
  const { data, error } = await supabase
    .from("leads")
    .insert({
      reference: lead.reference,
      kind: lead.kind,
      locale: lead.locale,
      name: lead.name,
      contact_name: nullable(lead.contactName),
      email: lead.email,
      phone: nullable(lead.phone),
      company: nullable(lead.company),
      country: nullable(lead.country),
      city: nullable(lead.city),
      project_type: nullable(lead.projectType),
      volume: nullable(lead.volume),
      depth: nullable(lead.depth),
      start_date: nullable(lead.startDate),
      message: nullable(lead.message),
      consent: Boolean(lead.consent),
    })
    .select("id")
    .single();

  if (error) {
    // 23505 = référence déjà présente : l'insertion a déjà eu lieu.
    if (error.code === "23505") {
      return { saved: true, storedAttachments: 0 };
    }
    console.error("[db] demande non enregistrée", {
      reference: lead.reference,
      code: error.code,
      message: error.message,
    });
    return { saved: false, reason: "failed", storedAttachments: 0 };
  }

  const leadId = data.id as string;
  let stored = 0;

  for (const file of lead.attachments ?? []) {
    const path = storagePath(leadId, lead.reference, file.filename);
    const { error: uploadError } = await supabase.storage
      .from(ATTACHMENT_BUCKET)
      .upload(path, file.content, {
        contentType: mimeFor(file.filename),
        upsert: true,
      });

    if (uploadError) {
      console.error("[db] pièce jointe non stockée", {
        reference: lead.reference,
        filename: file.filename,
        message: uploadError.message,
      });
      continue;
    }

    const { error: rowError } = await supabase.from("lead_attachments").insert({
      lead_id: leadId,
      file_name: file.filename,
      mime_type: mimeFor(file.filename),
      size_bytes: file.content.byteLength,
      storage_path: path,
    });

    if (rowError) {
      console.error("[db] métadonnées de pièce jointe non enregistrées", {
        reference: lead.reference,
        filename: file.filename,
        message: rowError.message,
      });
      continue;
    }
    stored += 1;
  }

  return { saved: true, storedAttachments: stored };
}

/** Note le résultat de l'envoi e-mail (suivi dans l'admin). */
export async function markLeadEmail(
  reference: string,
  sent: boolean,
  errorMessage?: string,
): Promise<void> {
  const supabase = getDb();
  if (!supabase) return;

  const { error } = await supabase
    .from("leads")
    .update({
      email_sent: sent,
      email_error: sent ? null : (errorMessage ?? "unknown").slice(0, 500),
    })
    .eq("reference", reference);

  if (error) {
    console.warn("[db] statut e-mail non mis à jour", {
      reference,
      message: error.message,
    });
  }
}
