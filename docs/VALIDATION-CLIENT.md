# Validation client — avant mise en ligne

> Document de travail. Chaque ligne cochée doit être confirmée **par écrit**
> par HOSANA GROUP ENGINEERING. Tant que les points bloquants ne sont pas
> levés, le site reste en préproduction et le bandeau « contenus en attente »
> du pied de page doit rester affiché.

## 1. Identité et coordonnées

| Élément | Valeur actuelle | Statut |
| --- | --- | --- |
| Nom | HOSANA GROUP ENGINEERING | ✅ confirmé (logo) |
| NIU | `P21000000195306W` | ✅ confirmé |
| Siège | Enceinte Institut Thomas Sankara, Quartier OCH, Pointe-Noire | ⚠️ à confirmer (localisation exacte) |
| Téléphone | `+242 06 689 57 88` | ⚠️ plusieurs variantes sur les supports |
| WhatsApp | `+242 06 689 57 88` | ⚠️ idem |
| E-mail | `hosanage2000@gmail.com` | ⚠️ adresse professionnelle à créer |
| Coordonnées GPS | `-4.7924, 11.8639` | ⚠️ approximatives |
| Réseaux sociaux | masqués (URL vides) | ⚠️ fournir les URL réelles |
| Directeur de la publication | `[À COMPLÉTER]` | ❌ obligatoire (mentions légales) |
| Hébergeur (nom, adresse, contact) | `[À COMPLÉTER]` | ❌ obligatoire (mentions légales) |
| Autorité de protection des données | `[À COMPLÉTER]` | ❌ obligatoire (confidentialité) |

## 2. Chiffres et affirmation

| Élément | Valeur actuelle | Statut |
| --- | --- | --- |
| Domaines d'expertise | 14 (calculé depuis `src/content/expertises.ts`) | ✅ cohérent avec le contenu |
| Projets réalisés | retiré (« +50 » non justifié) | ✅ masqué |
| Capacité 24/7 | affichée | ⚠️ confirmer (astreinte réelle ?) |
| Engagement qualité 100 % | affiché | ⚠️ formulation marketing à valider |
| Effectif « 30 personnes » | non affiché | — |

## 3. Réalisations

- Les trois exemples du template (dragage portuaire, construction de quai,
  inspection sous-marine) ont été **retirés** : `src/content/realisations.ts`
  est vide et les pages basculent sur « références sur demande ».
- Pour publier : fournir 3 à 5 projets avec client ou mention « confidentiel »,
  lieu, période, volumes, périmètre, résultat, 2 à 4 photos dont les droits
  sont cédés, et l'autorisation de citation.

## 4. Photographies

- Les 4 photos maritimes réelles fournies par le client sont utilisées
  (voir `docs/CREDITS-PHOTOS.md`).
- Les 10 photos Pexels sont licites mais **ne montrent pas des chantiers
  HOSANA** : à remplacer en priorité par des photos internes, notamment
  `energie-solaire.jpg`, `ntic-cybersecurite.jpg` et
  `maintenance-mecanique-industrielle.jpg`.
- `hero-home.webp`, `about-team.webp`, `about/equipe*.webp` : vérifier l'origine
  et les droits, ou fournir des visuels internes.
- Toutes les images ont été **compressées** (WebP/mozjpeg, 15,4 Mo → 4,6 Mo) ;
  les originaux sont dans `_sources/media/` (non versionné).
- Vidéo `navire-deplace-1.mp4` : vérifier les droits et l'accord des personnes
  filmées ; l'embed YouTube est prévu à terme.

## 5. Contenus juridiques

Les pages `/mentions-legales` et `/confidentialite` sont rédigées et
affichées avec un bandeau « version de travail ». À compléter / valider :

- [ ] directeur de la publication ;
- [ ] hébergeur et contact support ;
- [ ] localisation des données Supabase / Resend ;
- [ ] durées de conservation (proposition : 3 ans prospects, 12 mois logs) ;
- [ ] autorité de contrôle compétente ;
- [ ] crédits photographiques ;
- [ ] relecture juridique finale.

## 6. Infrastructure et comptes

> **La mise en ligne est assurée par l'équipe projet** (build, hébergement,
> base, e-mails). Le client n'a qu'à valider les contenus et, si les comptes
> doivent être à son nom, fournir les accès ou donner son accord.

- [ ] Accord sur l'hébergement Node.js/VPS (O'dellya ou autre) — publication
  assurée par l'équipe projet ;
- [ ] domaine définitif choisi et réservé ;
- [ ] projet Supabase (base de données des demandes) créé, migrations
  `20260901000000_leads.sql` + `20260902000000_rate_limits.sql` appliquées ;
- [ ] e-mails de contact : compte Resend et adresse de réception réelle ;
- [ ] anti-robot Turnstile activé (clés créées) ;
- [ ] premier compte `staff` créé pour l'admin.
