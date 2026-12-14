import type { Realisation } from "./types";

/**
 * Réalisations publiées sur le site.
 *
 * ⚠️ VOLONTAIREMENT VIDE : les trois exemples du template (dragage portuaire,
 * construction de quai, inspection sous-marine) n'ont pas été validés par le
 * client et ne doivent pas être présentés comme des références réelles.
 *
 * Pour publier une réalisation, fournir par projet :
 *  - le client (ou « client confidentiel ») et l'autorisation de citation ;
 *  - la localisation, la période, les volumes et le périmètre exact ;
 *  - 2 à 4 photos dont les droits d'image sont cédés ;
 *  - une description vérifiable (contexte, mission, moyens, résultat).
 *
 * La page /realisations et l'aperçu de l'accueil basculent automatiquement
 * vers un état « références sur demande » tant que ce tableau est vide.
 */
export const realisations: Realisation[] = [];

export function getRealisation(slug: string) {
  return realisations.find((r) => r.slug === slug);
}
