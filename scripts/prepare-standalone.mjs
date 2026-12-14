import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Prépare la sortie `output: "standalone"` après `next build`.
 *
 * Next ne copie pas `public/` ni `.next/static/` dans `.next/standalone`.
 * Sans ces fichiers, le serveur autonome renvoie des 404 sur les styles,
 * images et polices.
 *
 * Sur Vercel, `output: standalone` est désactivé (la plateforme gère son
 * propre bundle) : le dossier n'existe pas et le script ne fait rien.
 */

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.log("[standalone] sortie absente (plateforme gérée, ex. Vercel) — rien à copier");
  process.exit(0);
}

cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), {
  recursive: true,
});

console.log("[standalone] public/ et .next/static/ copiés");
