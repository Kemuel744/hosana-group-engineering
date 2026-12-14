import { z } from "zod";

/**
 * Schémas de validation partagés (client + serveur).
 * Les messages d'erreur sont des CODES (traduits côté interface via i18n).
 */

export const MAX_FILES = 3;
/**
 * 1 Mo par fichier.
 *
 * Contrainte de plateforme : Vercel limite le corps d'une requête (Server
 * Action) à 4,5 Mo. Avec 3 fichiers, 1 Mo chacun laisse la marge nécessaire
 * (multipart + champs texte). Pour autoriser des fichiers plus lourds, il faut
 * un envoi direct vers Supabase Storage (URL signée), cf. docs/DEPLOIEMENT.md.
 */
export const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1 Mo / fichier
export const MAX_TOTAL_BYTES = MAX_FILES * MAX_FILE_BYTES; // 3 Mo au total
export const ALLOWED_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "dwg",
] as const;

const text = (max: number) => z.string().trim().max(max, "tooLong");
const required = (max: number) => text(max).min(1, "required");
const optional = (max: number) => text(max).optional().default("");

const email = z.string().trim().max(200, "tooLong").pipe(z.email("email"));
// Téléphone permissif : chiffres, espaces, + ( ) . -
const phone = z
  .string()
  .trim()
  .max(30, "tooLong")
  .regex(/^[+\d][\d\s().-]{5,}$/, "phone");

export const localeSchema = z.enum(["fr", "en"]).catch("fr");

export const contactSchema = z.object({
  name: required(120),
  manager: optional(120),
  email,
  phone: text(30)
    .optional()
    .default("")
    .refine((v) => v === "" || phone.safeParse(v).success, "phone"),
  location: optional(120),
  message: required(4000).min(10, "tooShort"),
  consent: z.literal("on", "consent"),
});

export const quoteSchema = z.object({
  company: required(120),
  manager: required(120),
  role: optional(120),
  email,
  phone,
  country: optional(80),
  city: optional(80),
  projectType: required(160),
  description: required(6000).min(20, "tooShort"),
  volume: optional(60),
  depth: optional(60),
  startDate: optional(20).refine(
    (v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "date",
  ),
  consent: z.literal("on", "consent"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type QuoteInput = z.infer<typeof quoteSchema>;

export type FormErrorCode =
  | "required"
  | "tooLong"
  | "tooShort"
  | "email"
  | "phone"
  | "date"
  | "consent"
  | "files";

export type FormState =
  | { status: "idle" }
  | { status: "success"; reference: string }
  | {
      status: "error";
      /** Erreur globale (pas liée à un champ). */
      code?: "rateLimited" | "captcha" | "unavailable" | "invalid";
      fields?: Record<string, FormErrorCode>;
    };

export const initialFormState: FormState = { status: "idle" };
