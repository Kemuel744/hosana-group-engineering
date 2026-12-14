import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase côté serveur.
 *
 * Utilise la clé `service_role` : elle contourne RLS et ne doit JAMAIS être
 * exposée au navigateur (pas de préfixe NEXT_PUBLIC_, aucun import client).
 *
 * Sans `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, le site
 * fonctionne comme avant : les demandes partent uniquement par e-mail.
 */

let cached: SupabaseClient | null = null;

function projectUrl(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.SUPABASE_URL?.trim() ||
    undefined
  );
}

function serviceKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(projectUrl() && serviceKey());
}

export function getDb(): SupabaseClient | null {
  const url = projectUrl();
  const key = serviceKey();
  if (!url || !key) return null;

  if (!cached) {
    cached = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { "x-application-name": "hosana-site" } },
    });
  }
  return cached;
}
