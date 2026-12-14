import "server-only";

import { getDb } from "@/lib/db/supabase";

/**
 * Limiteur de débit.
 *
 * - Avec Supabase : compteur **partagé** entre toutes les instances via la
 *   fonction `consume_rate_limit` (fenêtre fixe, table `rate_limits`).
 * - Sans Supabase (ou en cas d'erreur) : repli sur un compteur mémoire,
 *   suffisant pour un seul processus Node.
 *
 * Renvoie `true` si la requête est autorisée.
 */

const hits = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);

  // Nettoyage opportuniste pour borner la mémoire.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }
  return true;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const db = getDb();

  if (db) {
    try {
      const { data, error } = await db.rpc("consume_rate_limit", {
        p_key: key,
        p_limit: limit,
        p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
      });

      if (!error && typeof data === "boolean") return data;

      console.warn("[rate-limit] repli mémoire", {
        code: error?.code,
        message: error?.message,
      });
    } catch (err) {
      console.warn("[rate-limit] repli mémoire (exception)", {
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return memoryLimit(key, limit, windowMs);
}
