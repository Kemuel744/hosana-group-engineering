import { notFound } from "next/navigation";

/**
 * Toute URL inconnue sous une locale valide doit passer par le `not-found`
 * localisé (header, footer, traduction) au lieu de la 404 générique de Next.
 */
export default function CatchAllPage() {
  notFound();
}
