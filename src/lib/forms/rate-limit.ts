import "server-only";

/**
 * Limiteur de débit en mémoire (fenêtre glissante).
 * Suffisant pour un seul processus Node (cf. docs/DEPLOIEMENT.md, scénario A).
 * Si le site passe en plusieurs instances, déplacer ce compteur vers une base
 * partagée (Supabase / Redis).
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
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
