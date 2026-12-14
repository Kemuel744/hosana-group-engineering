# Déploiement — Site HOSANA GROUP ENGINEERING

> Document de passation. Objectif : permettre à toute personne technique de
> déployer et maintenir le site sans connaissance implicite.
> Dernière mise à jour : septembre 2026.

---

## 1. Audit technique (état actuel)

### 1.1 Stack

| Couche | Détail |
| --- | --- |
| Frontend + rendu | **Next.js 16.5.1** (App Router), React 19.2, TypeScript 5. Toutes les pages sont **pré-générées au build (SSG)**. |
| Styles | Tailwind CSS v4 (`@tailwindcss/postcss`), tokens dans `src/app/globals.css`. |
| i18n | **next-intl v4** — FR par défaut (sans préfixe), `/en/*`. La détection de langue et la réécriture d'URL sont faites par **`src/proxy.ts` (middleware)**, exécuté à chaque requête. |
| Icônes | lucide-react. |
| Polices | `next/font/google` (Inter, Poppins) — téléchargées **au build**, puis auto‑hébergées. **Aucune dépendance Google au runtime.** |
| Contenu | Fichiers TypeScript typés `src/content/*.ts`. Les demandes contact/devis sont, elles, persistées dans **Supabase (Postgres)**. |

### 1.2 Base de données, auth et stockage

- **Schéma** : `supabase/migrations/20260901000000_leads.sql` — tables `leads` (contact + devis), `lead_attachments`, `staff` (comptes admin), bucket privé `leads`, RLS activée. À appliquer avec `supabase db push` ou via le SQL Editor.
- **Écriture** : `src/lib/db/leads.ts` (`saveLead`, `markLeadEmail`) via la clé **`service_role`** — jamais exposée au navigateur.
- **Fonctionnement sans Supabase** : `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` absentes → aucun stockage, les demandes passent uniquement par e-mail (comportement historique).
- **Panache** : la base est écrite **avant** l'e-mail. Si Resend échoue mais que la demande est enregistrée, le visiteur voit un succès (la demande est conservée pour l'admin) et l'incident est journalisé (`email_sent = false`).
- **Espace admin `/admin`** : non commencé ; les données et la RLS sont prêtes (rôles `admin`, `editor`, `viewer` dans `public.staff`).
- **Formulaires** `/contact` et `/devis` : **Server Actions** (`src/app/actions/forms.ts`) — validation Zod, honeypot, limite de débit en mémoire, Turnstile optionnel, e-mail via Resend (variables `RESEND_API_KEY`, `CONTACT_INBOX`, `MAIL_FROM`). **Sans clés Resend, l'envoi échoue en production** (par conception). Les Server Actions exigent un serveur Node : **incompatibles avec l'export statique** (scénario C1) ; `serverActions.bodySizeLimit` est réglé à 14 Mo pour les pièces jointes.
- Le reste du contenu (expertises, réalisations, équipements) reste en fichiers TS : il n'a pas vocation à être édité en ligne à ce stade.

### 1.3 API externes

- **Runtime (navigateur)** : iframe OpenStreetMap sur `/contact` ; liens réseaux sociaux ; bouton `wa.me`.
- **Runtime (serveur)** : **Supabase** (`*.supabase.co` — écriture des demandes + stockage des pièces jointes), e-mail transactionnel (Resend), anti-spam (Cloudflare Turnstile).
- **Build** : Google Fonts (via `next/font`).
- **À venir** : YouTube (embeds vidéo).

### 1.4 Variables d'environnement

- **`NEXT_PUBLIC_SITE_URL`** est lue par `src/lib/site.ts` (canonical, hreflang, sitemap, robots). Repli : `https://hosanagroupengineering.com`. Valeur inlinée au build → **rebuild** après modification.
- **`NEXT_PUBLIC_SUPABASE_URL`** + **`SUPABASE_SERVICE_ROLE_KEY`** : persistance des demandes (`src/lib/db/`) et limite de débit partagée (`consume_rate_limit`). Sans elles, aucune écriture en base (e-mail seul) et repli du limiteur en mémoire. La clé `service_role` est **strictement serveur**.
- **`TRUSTED_PROXY_HOPS`** : nombre de reverse proxies de confiance (défaut `1` pour un nginx unique ; `0` si le site est exposé directement). Détermine l'IP utilisée par le rate-limit et Turnstile.
- Formulaires : `RESEND_API_KEY`, `CONTACT_INBOX`, `MAIL_FROM`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (cf. `.env.example`).
- Modèle : `.env.example` (présent). `.env*` est **ignoré par Git** — aucune clé secrète dans le dépôt.

### 1.5 Processus / cron

- **Aucune tâche cron / arrière-plan** requise aujourd'hui ni prévue (Supabase gère les tâches planifiées côté base ; les e-mails partent à la demande).
- Un seul processus long : le serveur autonome (`.next/standalone/server.js`).

### 1.6 Build & déploiement actuels

- **Hébergement actuel : Vercel**, relié au dépôt GitHub — chaque push sur `master` déploie automatiquement (cf. § 5.0). `output: "standalone"` y est désactivé automatiquement.
- Build : `npm ci && npm run build` (Next 16 → **Turbopack** par défaut). Sortie `.next/` (ignorée par Git).
  Builder avec `NODE_ENV=production` : un `NODE_ENV=development` ambiant fait échouer le prérendu.
- Lancement **en auto-hébergement** : `npm run build` puis `npm start` (= `node .next/standalone/server.js`, port 3000). Le script `postbuild` copie automatiquement `public/` et `.next/static/` dans `.next/standalone/` (il ne fait rien sur Vercel).
- **Runtime requis : Node.js ≥ 20.9** (exigence Next 16).
- `output: "standalone"` est activé hors Vercel : `next start` n'est alors plus supporté (avertissement explicite). Utiliser `npm start` ou `node .next/standalone/server.js`.
- En-têtes de sécurité émis par Next : CSP, HSTS (production uniquement), `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Dépendances : `npm audit` = **0 vulnérabilité** (vérifié le 14/12/2026, Next 16.5.1 / sharp 0.35.6). Relancer `npm audit --omit=dev` avant chaque déploiement.
- Médias : `public/media` ≈ **4,6 Mo** d'images (compressées le 14/12/2026, WebP/mozjpeg) + vidéo `navire-deplace-1.mp4` 9 Mo — **sera remplacée par un embed YouTube**. Les originaux sont dans `_sources/` (non versionné, non déployé).

---

## 2. Besoins d'infrastructure (cible, après mise en place de l'admin et des formulaires)

| Besoin | Fourni par | Sur le serveur d'hébergement ? |
| --- | --- | --- |
| Servir le site + l'admin `/admin` | Serveur **Node.js** exécutant le build `output: standalone` | **Oui** |
| Optimisation d'images `next/image` | Next.js runtime (`sharp`) | **Oui** (ou loader externe) |
| Détection de langue / routing i18n | `src/proxy.ts` (middleware) — **nécessite Node** | **Oui** |
| Traitement des formulaires (validation, e-mail, anti-spam, upload) | Route Handlers Next.js **ou** Edge Functions Supabase | Oui si Route Handlers |
| Base de données, Auth, Storage | **Supabase** (cloud externe) | **Non** |
| Envoi d'e-mails | **Resend** (API externe) | Non |
| Vidéos | **YouTube** (externe) | Non |
| Cron / tâches planifiées | — (aucune) | Non |
| Reverse proxy / TLS / rate-limiting | nginx/Apache **devant** Node (recommandation Next.js) | Oui |

**Conclusion :** le serveur doit pouvoir exécuter une **application Node.js (≥ 20.9) en processus permanent**, derrière un reverse proxy avec HTTPS.
Il n'a besoin **ni de PHP, ni de MySQL/PostgreSQL, ni de cron**.

---

## 3. Compatibilité avec l'hébergement O'dellya

> ⚠️ **Les caractéristiques réelles des offres O'dellya ne sont pas publiées.**
> Le site `odellya.cg` annonce « Hébergement », « Email .cg », « Applications web
> et mobiles », « Outils de collaboration », sans détails techniques ni tarifs.
> Ces informations **doivent être demandées au prestataire** (cf. §4).
> Les scénarios ci‑dessous couvrent les cas possibles — **aucune hypothèse non
> vérifiée ne doit être transformée en décision d'architecture.**

### Scénario A — Hébergement d'application Node.js, VPS ou cloud
**Compatible sans dégradation.** Cas idéal.
- Déploiement : `npm run build` puis `npm start` (serveur autonome), sous PM2/systemd, derrière nginx (TLS Let's Encrypt).
- Toutes les fonctions marchent (i18n proxy, optimisation d'images, futurs Route Handlers).
- **Aucune modification d'architecture.**

### Scénario B — Mutualisé cPanel/LiteSpeed **avec** « Node.js Selector » (Passenger)
**Compatible, avec contraintes.**
- Déploiement via l'interface Node du panel : dossier applicatif, `npm ci`, `npm run build`, point d'entrée.
- Points de vigilance : RAM/CPU serrés, pas d'accès root, `sharp` parfois à installer à la main, redémarrage manuel après déploiement, persistance du disque pour le cache Next.
- **À valider : version Node ≥ 20.9, mémoire disponible.**

### Scénario C — Mutualisé **PHP/Apache uniquement**, sans Node
**Non compatible en l'état.** Deux options :

**C1 — Export statique** (`output: 'export'`) : dossier `out/` de `.html` déployable sur tout Apache/nginx.
Ce qui est **perdu / à refactorer** :
- `src/proxy.ts` (middleware) **non supporté** → i18n à repasser en `localePrefix: 'always'` (URLs `/fr/...` et `/en/...`, plus de détection auto).
- `headers()` de `next.config.ts` **non appliqués** → en-têtes de sécurité à mettre dans `.htaccess`.
- Optimisation `next/image` par défaut **non supportée** → loader externe (Cloudinary/ImageKit) ou `images.unoptimized`.
- Formulaires : **tout le traitement côté Supabase** (Edge Functions), pas de Route Handlers.
- L'admin `/admin` (client‑side, parle directement à Supabase) **fonctionne** en statique.

**C2 — VPS séparé** : un VPS pour l'app Node (chez O'dellya s'il en propose, sinon ailleurs), en gardant O'dellya pour le domaine `.cg` + les e-mails.

### Recommandation
**Viser le Scénario A.** Demander explicitement à O'dellya une offre « hébergement d'application Node.js » ou un VPS.
Ne recourir à **C1 (export statique)** que si aucune option Node n'est disponible **et** que le budget exclut un VPS — en assumant la perte de la détection de langue et de l'optimisation d'images intégrée.

---

## 4. Informations à demander à O'dellya

À envoyer au prestataire (contact affiché sur le site : **+242 06 759 43 92**) :

1. **Type d'offre** retenue : mutualisé / VPS / cloud / dédié ?
2. **Node.js** : disponible ? quelles versions ? (**≥ 20.9 requis**). Via « Node.js Selector »/Passenger ou accès shell libre ?
3. **Processus permanent** : peut-on faire tourner un service Node en continu (PM2/systemd/Passenger) ? Redémarrage auto au reboot ?
4. **Accès** : SSH ? SFTP ? Panneau (cPanel/Plesk/maison) ? Accès root (VPS) ?
5. **Reverse proxy** : nginx/Apache/LiteSpeed frontal ? `proxy_pass` vers un port local possible ? **Streaming** supporté (buffering désactivable) ?
6. **TLS/SSL** : certificat inclus ? Let's Encrypt automatique ? Renouvellement ?
7. **Domaine** : enregistrement d'un **`.cg`** possible ? Au **nom du client** ? Gestion DNS complète (A/AAAA/CNAME/MX/TXT) accessible ?
8. **E-mail** (« Email .cg ») : nombre de boîtes, quotas, IMAP/SMTP, **SPF/DKIM/DMARC** configurables ?
9. **Ressources** : RAM et CPU garantis ? Espace disque ? Bande passante ? Limite de processus ?
10. **Disque persistant** entre redéploiements (cache Next.js sur disque) ?
11. **Sauvegardes** : fréquence, rétention, restauration à la demande ? (surtout la config serveur — les *données* sont chez Supabase.)
12. **Sortie réseau** : le serveur peut-il appeler des API HTTPS externes (Supabase, Resend) sans restriction ?
13. **CI/CD** : déploiement par `git pull` + build sur le serveur, ou upload d'artefact ? Webhook de déploiement ?
14. **Datacenter** (localisation) et **tarifs** (mensuel/annuel).

---

## 5. Déploiement — Vercel (hébergement actuel) puis auto-hébergement (Node)

### 5.0 Vercel (utilisé aujourd'hui)

Le dépôt `github.com/Kemuel744/hosana-group-engineering` est relié à Vercel :
**chaque push sur `master` déclenche un déploiement automatique** (URL actuelle :
`https://hosana-group-engineering.vercel.app`).

- **Build** : `npm run build` (Next 16.5.1). `output: "standalone"` est
  automatiquement désactivé quand la variable `VERCEL` est présente ; le script
  `postbuild` ne fait alors rien. Rien à modifier.
- **Optimisation d'images** : assurée par Vercel (AVIF/WebP). Le traçage de
  `sharp` n'est pas activé sur Vercel (inutile, la plateforme fournit son
  runtime).
- **Variables à définir dans Vercel → Settings → Environment Variables**
  (environnement *Production*, puis redéployer) :
  - `NEXT_PUBLIC_SITE_URL` = URL réellement servie (actuellement
    `https://hosana-group-engineering.vercel.app`, ou le domaine définitif) ;
  - `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (écriture des
    demandes + rate-limit partagé) ;
  - `RESEND_API_KEY`, `CONTACT_INBOX`, `MAIL_FROM` (e-mails des formulaires) ;
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` (anti-robot) ;
  - `TRUSTED_PROXY_HOPS=1` (défaut).
- **Base Supabase** : appliquer les migrations `20260901000000_leads.sql` puis
  `20260902000000_rate_limits.sql` (SQL Editor ou `supabase db push`).
- **Pièces jointes** : Vercel limite le corps d'une requête à **4,5 Mo**. Les
  pièces jointes du devis sont donc plafonnées à **3 fichiers × 1 Mo** (3 Mo au
  total, `src/lib/forms/schemas.ts`). Pour accepter des fichiers plus lourds, il
  faut passer à un envoi direct navigateur → Supabase Storage (URL signée) : la
  Server Action ne reçoit alors que les chemins des fichiers.
- **Domaine personnalisé** : Vercel → Domains → ajouter le domaine, puis
  renseigner `NEXT_PUBLIC_SITE_URL` et redéployer (le canonical, le sitemap et
  les balises Open Graph utilisent cette URL).
- **Vérifications après déploiement** : `/`, `/contact`, `/devis`,
  `/mentions-legales`, `/confidentialite`, `/en/...` en 200 ; une URL inconnue
  en 404 localisée ; en-têtes CSP et HSTS présents ; image OG servie.

### 5bis. Auto-hébergement Node (VPS) — si l'on quitte Vercel

Chaîne cible : **Code → Build → Hébergement → Domaine .cg → DNS → SSL → Tests → Production**

### 5.1 Pré-requis

- Node.js ≥ 20.9 sur le serveur ; accès SSH ou interface Node du panel.
- Accès au dépôt privé `github.com/<org-client>/hosana-group-engineering`.
- Nom de domaine `.cg` **confirmé avec le client** + accès DNS.
- Projets **Supabase** (prod) et **Resend** créés **au nom du client**, clés récupérées.

### 5.2 Étapes

**1) Code**
- `git clone` du dépôt sur le serveur (ou pipeline CI produisant un artefact).
- Créer `/.env.production` sur le serveur (**jamais dans Git**) :
  ```
  NEXT_PUBLIC_SITE_URL=https://hosana.cg        # domaine réel confirmé
  NEXT_PUBLIC_SUPABASE_URL=...
  NEXT_PUBLIC_SUPABASE_ANON_KEY=...
  SUPABASE_SERVICE_ROLE_KEY=...                 # secret serveur uniquement
  RESEND_API_KEY=...
  CONTACT_INBOX=commercial@hosana.cg
  NEXT_PUBLIC_TURNSTILE_SITE_KEY=...
  TURNSTILE_SECRET_KEY=...
  ```

**2) Build**
- `npm ci` puis `npm run build` (le script `postbuild` prépare `.next/standalone`).
- Le build a besoin d'un **accès Internet** (Google Fonts). Si le serveur est hors-ligne : builder sur une machine CI et transférer le résultat.
- `output: 'standalone'` est activé : `server.js` autonome ; `public/` et `.next/static/` sont copiés automatiquement par `postbuild`.

**3) Hébergement (processus)**
- Lancer : `npm start` (= `node .next/standalone/server.js`) sur un port local (ex. 3000, variable `PORT`), sous **PM2** (`pm2 start npm --name hosana -- start && pm2 save && pm2 startup`) ou **systemd** (`ExecStart=/usr/bin/node /srv/hosana/.next/standalone/server.js`, `Restart=always`, `EnvironmentFile=/.env.production`).
- Vérifier la reprise automatique après reboot.

**4) Domaine `.cg` + DNS**
- Domaine enregistré **au nom du client**.
- Enregistrements :
  - `A` (+ `AAAA` si IPv6) `hosana.cg` → IP serveur.
  - `www` → `hosana.cg` (`CNAME` ou `A`) ; redirection `www` → apex (ou l'inverse) au niveau nginx.
  - `MX` + `TXT` SPF, `TXT` `_dmarc`, DKIM → selon l'offre e-mail O'dellya.
  - `TXT` de vérification éventuels (Google Search Console…).

**5) Reverse proxy + SSL**
```nginx
server {
  listen 443 ssl http2;
  server_name hosana.cg www.hosana.cg;
  ssl_certificate     /etc/letsencrypt/live/hosana.cg/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/hosana.cg/privkey.pem;

  location /_next/static/ { alias /var/www/hosana/.next/static/; expires 1y; add_header Cache-Control "public, immutable"; }
  location /media/        { alias /var/www/hosana/public/media/;  expires 30d; }

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;   # écraser, ne pas compléter
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_buffering off;                 # streaming Next.js
  }
}
server { listen 80; server_name hosana.cg www.hosana.cg; return 301 https://hosana.cg$request_uri; }
```
- SSL : Let's Encrypt (`certbot --nginx`) + renouvellement auto. **HSTS** est émis par l'application en production (`max-age=31536000; includeSubDomains`) : ne l'activer au niveau nginx qu'en double sécurité.
- **CSP** : émise par l'application (`next.config.ts`) — `self`, `challenges.cloudflare.com` (Turnstile), `www.openstreetmap.org` (carte). Si YouTube intégré ou CDN d'images ajouté, étendre `frame-src` / `img-src` en conséquence.
- **IP réelle** : `TRUSTED_PROXY_HOPS=1` (défaut) correspond à un nginx unique qui écrase `X-Forwarded-For`. Ajouter Cloudflare → `TRUSTED_PROXY_HOPS=2`. Site exposé en direct → `0`.

**6) Tests (préproduction — `staging.hosana.cg`)**
- Toutes les routes FR + EN → 200 ; page 404 OK.
- Bascule de langue, menu, ancres (`#vision`, `#equipe`…).
- Formulaires contact + devis : enregistrement Supabase + e-mail d'accusé + anti-spam actif + upload de pièce jointe.
- `/admin` : connexion, CRUD d'un contenu, rôles, déconnexion.
- Images `next/image` en AVIF/WebP ; vidéo YouTube au clic.
- `robots.txt`, `sitemap.xml`, `manifest.webmanifest` corrects (bonne URL de domaine).
- Lighthouse mobile (réseau throttlé) : perf ≥ 90, SEO / a11y visés à 100.
- En-têtes de sécurité (`curl -I`, securityheaders.com) ; certificat SSL (chaîne complète) ; redirections HTTP→HTTPS et `www`→apex.

**7) Mise en production**
- Abaisser le TTL DNS 1 h avant, puis basculer vers l'IP de prod.
- `NEXT_PUBLIC_SITE_URL` = domaine réel → **rebuild** (l'URL est inlinée au build).
- Soumettre `sitemap.xml` à Google Search Console ; créer la fiche Google Business Profile.
- Sauvegarde initiale : `supabase db dump` + archive de la config serveur (nginx, unit systemd, `.env.production` chiffré hors-ligne).
- Surveillance : uptime (UptimeRobot…), logs PM2/systemd, alerte disque.

**8) Rollback**
- App : conserver `releases/<hash>` + symlink `current` → revenir au précédent + `pm2 restart`.
- Données : restauration Supabase (sauvegarde quotidienne de l'offre Pro, ou dump manuel).

---

## 6. Procédure de déploiement — Scénario C1 (export statique, dégradé)

À n'utiliser **que si aucun runtime Node n'est disponible**.

Modifications de code préalables (à valider séparément, **non faites**) :
- `next.config.ts` : `output: 'export'`, `images.unoptimized: true` (ou loader externe), retirer `headers()` (→ `.htaccess`).
- `src/i18n/routing.ts` : `localePrefix: 'always'`, `localeDetection: false` ; **supprimer `src/proxy.ts`**.
- Formulaires : POST vers une **Edge Function Supabase** (validation + Turnstile + insert + e-mail).
- `generateStaticParams` déjà présent pour `[locale]` et `expertises/[slug]` → OK.

Déploiement :
- `npm ci && npm run build` → dossier `out/`.
- Transfert `out/` en SFTP vers la racine web O'dellya.
- `.htaccess` : forcer HTTPS, gérer `www`, en-têtes de sécurité, `ErrorDocument 404 /404.html`, `Options -Indexes`.
- DNS / SSL / tests : idem §5 étapes 4, 6, 7 (sans reverse proxy Node).

---

## 7. Propriété & accès

| Élément | Propriétaire | Accès technique (dév / agence) |
| --- | --- | --- |
| Nom de domaine `.cg` | **Client HOSANA** (compte registrar au nom du client) | Gestion DNS déléguée |
| Hébergement / serveur | **Client HOSANA** (compte O'dellya au nom du client) | SSH / panel pour déployer & maintenir |
| Dépôt de code | **Client HOSANA** (organisation GitHub du client — *à transférer*, actuellement `Kemuel744`) | Push / PR |
| Base de données, Auth, Storage | **Client HOSANA** (organisation Supabase au nom du client) | Accès projet |
| Comptes e-mail `@hosana.cg` | **Client HOSANA** | Configuration initiale |
| Sauvegardes & données | **Client HOSANA** | Exécution / restauration |
| Secrets (`.env.production`, `service_role` Supabase, Resend, Turnstile) | **Client HOSANA** (coffre-fort) | Utilisation au déploiement |

Aucun élément critique sur un compte **personnel** du développeur.
À la livraison : remise de tous les identifiants + ce document + session de passation.

---

## 8. Checklist « production-ready »

- [ ] `NEXT_PUBLIC_SITE_URL` renseignée sur le serveur (repli intégré dans `src/lib/site.ts`)
- [ ] `.env.production` sur le serveur, jamais dans Git (`.env*` déjà ignoré ✔)
- [ ] Aucune clé secrète dans le code (✔ à ce jour)
- [ ] `output: 'standalone'` (Node) ou `'export'` (statique) selon la réponse d'O'dellya
- [ ] Domaine `.cg` confirmé + DNS + `www` ↔ apex
- [ ] HTTPS (Let's Encrypt) + renouvellement auto + HSTS
- [ ] En-têtes de sécurité + CSP
- [ ] `robots.txt` / `sitemap.xml` / `manifest` avec la bonne URL
- [ ] Favicon définitif ; métadonnées et image OpenGraph en place (`public/brand/og-image.png`)
- [ ] Vidéo → embed YouTube (retirer le `.mp4` de `public/`)
- [ ] Optimisation images vérifiée (AVIF/WebP)
- [ ] Sauvegarde Supabase + restauration testée
- [ ] Superviseur de process (PM2/systemd) + reprise au reboot
- [ ] Surveillance uptime + logs
- [ ] Ce document à jour + passation effectuée
