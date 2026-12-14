import "server-only";

import { isIP } from "node:net";
import { headers } from "next/headers";

/**
 * Adresse IP du visiteur, derrière un reverse proxy.
 *
 * `x-forwarded-for` est fourni par le client : il n'est fiable que si un
 * proxy de confiance **remplace** ou **complète** l'en-tête. On ne retient
 * donc que l'adresse située `TRUSTED_PROXY_HOPS` positions avant la fin de
 * la chaîne (1 = un nginx devant Next.js).
 *
 * - `TRUSTED_PROXY_HOPS=1` (défaut) : un proxy de confiance ;
 * - `TRUSTED_PROXY_HOPS=0` : site exposé directement, en-tête ignoré ;
 * - maximum 5, valeurs invalides ramenées à 1.
 *
 * Le proxy doit être configuré pour **écraser** l'en-tête entrant :
 *   proxy_set_header X-Forwarded-For $remote_addr;
 *   proxy_set_header X-Real-IP $remote_addr;
 */
function trustedHops(): number {
  const raw = process.env.TRUSTED_PROXY_HOPS?.trim();
  if (!raw) return 1;
  const hops = Number.parseInt(raw, 10);
  return Number.isInteger(hops) && hops >= 0 && hops <= 5 ? hops : 1;
}

function validIp(value: string | undefined | null): string | null {
  if (!value) return null;
  const candidate = value.trim().replace(/^\[|\]$/g, "");
  return isIP(candidate) ? candidate : null;
}

export async function clientIp(): Promise<string | null> {
  const hops = trustedHops();
  if (hops === 0) return null;

  const h = await headers();
  const chain = (h.get("x-forwarded-for") ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (chain.length === 0) {
    return validIp(h.get("x-real-ip"));
  }

  return validIp(chain[Math.max(0, chain.length - hops)]);
}
