import { cpSync } from "node:fs";
import { join } from "node:path";

/**
 * Prépare la sortie `output: "standalone"` après `next build`.
 *
 * Next ne copie pas `public/` ni `.next/static/` dans `.next/standalone`.
 * Sans ces fichiers, le serveur autonome renvoie des 404 sur les styles,
 * images et polices.
 */

const root = process.cwd();
const standalone = join(root, ".next", "standalone");

cpSync(join(root, "public"), join(standalone, "public"), { recursive: true });
cpSync(join(root, ".next", "static"), join(standalone, ".next", "static"), {
  recursive: true,
});

console.log("[standalone] public/ et .next/static/ copiés");
