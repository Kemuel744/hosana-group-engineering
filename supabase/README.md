# Base de données — HOSANA GROUP ENGINEERING

Supabase (Postgres + Storage). Le site écrit les demandes **contact** et
**devis** dans `public.leads` ; les pièces jointes vont dans le bucket privé
`leads`. La lecture est réservée au personnel listé dans `public.staff`
(RLS), donc à l'admin à venir.

## Mise en place

1. Créer un projet Supabase **au nom du client**.
2. Appliquer les migrations :
   - CLI liée au projet : `supabase db push` ;
   - ou SQL Editor : coller successivement
     `migrations/20260901000000_leads.sql` (demandes) puis
     `migrations/20260902000000_rate_limits.sql` (limite de débit partagée).
3. Renseigner dans `.env.production` (jamais dans Git) :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
   La clé `service_role` est strictement serveur. Rebuild nécessaire.
4. Créer le premier administrateur : dans le tableau de bord Supabase,
   *Authentication → Users → Add user*, puis :
   ```sql
   insert into public.staff (user_id, email, full_name, role)
   select id, email, 'Nom Prénom', 'admin' from auth.users where email = '...';
   ```
   Rôles : `admin` (tout, y compris suppression), `editor`, `viewer`.

## Sans Supabase

Si les deux variables sont absentes, `src/lib/db/leads.ts` ne fait rien :
les demandes continuent de partir par e-mail (Resend), comme avant. Aucun
crash, aucun blocage du formulaire.

## Garanties

- `reference` unique (`HGE-C-…` / `HGE-D-…`), e-mail et longueurs validés
  par contraintes SQL en plus de Zod.
- Base écrite **avant** l'e-mail : une panne Resend ne perd pas la demande
  (`email_sent = false` dans l'admin).
- Pièces jointes : 4 Mo max (bucket + validation applicative), 3 fichiers
  max, extensions contrôlées.
- Suppression d'une demande → suppression en cascade des métadonnées de
  pièces jointes. Les objets du bucket restent à nettoyer (tâche admin).

## Limite de débit

`public.consume_rate_limit(clé, plafond, fenêtre_en_secondes)` compte les
requêtes par fenêtre fixe dans `public.rate_limits`, de façon atomique et
partagée entre instances. Exécutable uniquement par `service_role`.
Le site retombe sur un compteur mémoire si la base est injoignable.
