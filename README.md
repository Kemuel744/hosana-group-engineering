# HOSANA GROUP ENGINEERING — site web corporate

Site vitrine bilingue (FR / EN) pour HOSANA GROUP ENGINEERING : ingénierie
maritime, dragage, travaux sous-marins, bathymétrie, construction navale, BTP et
services industriels — République du Congo & Afrique centrale.

## Stack

| Couche | Choix |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Langage | TypeScript |
| UI | Tailwind CSS v4 (design system dans `src/app/globals.css`) |
| Typo | Poppins (titres) + Inter (texte) via `next/font` |
| i18n | next-intl (FR par défaut sans préfixe, `/en/…`) |
| Icônes | lucide-react |

## Design

L'UI suit le **template validé par le client** (maquette d'accueil fournie
sept. 2026) : barre utilitaire, header à menus déroulants + recherche, hero
plein cadre avec bandeau de stats, sections « Qui sommes-nous / Domaines
d'expertise / Moyens opérationnels / Réalisations / Partenaires », pied de page
5 colonnes avec carte d'Afrique. Palette bleu marine / bleu vif / blanc, coins
arrondis. Tokens dans `src/app/globals.css` (`@theme`).

### Images

Aucune photo réelle n'étant disponible, les emplacements image affichent un
aplat dégradé bleu + icône via `<MediaSlot>`. Pour intégrer les vraies photos :
déposer les fichiers dans `public/media/` et renseigner la prop `src` de
`<MediaSlot>` (hero, cartes expertises/moyens/réalisations, portrait équipe).
La bascule vers `next/image` optimisé est automatique.

## Démarrage

```bash
npm install
cp .env.example .env.local
npm run dev          # http://localhost:3000
```

Autres scripts : `npm run build`, `npm start`, `npm run lint`.

## Structure

```
src/
  app/[locale]/           Pages (accueil, à-propos, expertises[/slug],
                          équipements, secteurs, réalisations, documentation,
                          actualités, contact, devis)
  app/sitemap.ts          Sitemap FR/EN + hreflang
  app/robots.ts | manifest.ts
  i18n/                   routing (locales fr/en), navigation, request
  proxy.ts                middleware next-intl (Next 16 = « proxy »)
  content/                Couche de données typée (source : affiches + template) —
                          expertises, équipements, réalisations, secteurs,
                          partenaires, valeurs
  lib/site.ts             Constantes entreprise (nom, contacts, réseaux, NIU)
  components/             ui/ · layout/ · cards/ · blocks/ · forms/
messages/                 fr.json · en.json (chaînes d'interface)
reference/                Cahier des charges, proposition, logo, affiches (sources)
```

## Contenu = données, pas HTML

Tout le contenu métier vit dans `src/content/*` et `src/lib/site.ts`, en objets
`{ fr, en }` typés. Objectif : migration directe vers un CMS headless ou Supabase
sans toucher aux composants (cf. proposition §10–11).

## Nom retenu

**HOSANA GROUP ENGINEERING** — graphie du logo, confirmée par le client.
Les plaquettes commerciales portent « HOSANNA » (2 N) : à corriger sur les
futurs supports.

## ⚠️ À valider avec le client avant mise en ligne

Repris des affiches, **non confirmé** :

- **Nom de domaine** à réserver (`hosanagroupengineering.com`).
- **Téléphones** : plusieurs variantes sur les supports — un seul jeu retenu
  dans `src/lib/site.ts`.
- **E-mail professionnel** (`contact@…`) au lieu du Gmail actuel.
- **Chiffres clés** (« 30 collaborateurs », « 16+ domaines »…) — `src/lib/site.ts`.
- **Caractéristiques des équipements** : marquées « à confirmer » dans
  `src/content/equipements.ts` — aucun chiffre ne doit être inventé.
- **Logos clients / partenaires** : affichés en toutes lettres (le template les
  montre) dans `src/content/partenaires.ts` avec `authorized: true` — mais les
  **autorisations écrites restent à obtenir**. « Bolloré Transport &
  Logistics » : activité cédée à MSC, nom à actualiser. Déposer les vrais logos
  dans `public/brand/partners/`.
- **Réalisations** : les 3 projets de `src/content/realisations.ts` sont repris
  du template — contexte, dates, volumes et photos réels à fournir (une étude de
  cas par projet, cf. cahier des charges §6-7).
- **Photos réelles** de chantiers / équipements / réalisations / équipe.
  Ne pas présenter d'images d'illustration comme des réalisations.
- **Traductions EN** : à faire relire par un traducteur technique.
- **Secteurs d'activité / Documentation** : retirés du menu principal pour
  coller au template ; pages toujours accessibles par URL (`/secteurs`,
  `/documentation`).

## Reste à faire (phase développement)

- Back-office / CMS (contenus, médias, rôles) — cf. proposition §11.
- Formulaires **contact** et **devis** : le traitement serveur est en place
  (`src/app/actions/forms.ts` : Zod, honeypot, limite de débit, Turnstile
  optionnel, référence automatique, e-mail interne + accusé via Resend, pièces
  jointes jointes à l'e-mail). **Reste** : compte Resend + variables d'env
  (`.env.example`), enregistrement en base (Supabase) et tableau de suivi.
- Études de cas / réalisations, documentation téléchargeable, actualités.
- Google Business Profile, analytics + suivi des conversions.
- Politique de confidentialité, mentions légales, conformité loi congolaise
  n° 29-2019 sur les données personnelles.
- Provisionnement des comptes cloud **au nom du client** (domaine, hébergeur,
  base de données, e-mail, dépôt Git).
