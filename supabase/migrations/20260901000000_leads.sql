-- ===================================================================
-- HOSANA GROUP ENGINEERING — socle de données (Supabase / Postgres)
--
-- Objet : conserver chaque demande de contact et de devis, ses pièces
-- jointes, et préparer l'espace d'administration (/admin).
--
-- À appliquer sur le projet Supabase :
--   supabase db push            (CLI liée au projet)
--   ou coller ce fichier dans le SQL Editor du tableau de bord.
--
-- Le site écrit avec la clé `service_role` (côté serveur uniquement) ;
-- la lecture est réservée au personnel déclaré dans `public.staff`.
-- ===================================================================

-- ---------- 1. Types ------------------------------------------------

create type public.lead_kind as enum ('contact', 'quote');
create type public.lead_status as enum (
  'new',        -- reçue, non traitée
  'in_progress',-- en cours d'analyse
  'quoted',     -- devis envoyé
  'won',        -- affaire gagnée
  'lost',       -- affaire perdue
  'archived'    -- archivée
);

-- ---------- 2. Demandes (contact + devis) ---------------------------

create table public.leads (
  id           uuid primary key default gen_random_uuid(),
  reference    text not null unique
               check (reference ~ '^HGE-[CD]-[0-9]{8}-[0-9A-F]{4}$'),
  kind         public.lead_kind not null,
  status       public.lead_status not null default 'new',
  locale       text not null default 'fr' check (locale in ('fr', 'en')),

  -- Identité du demandeur
  name         text not null check (length(name) between 1 and 160),
  contact_name text,
  email        text not null
               check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone        text,
  company      text,
  country      text,
  city         text,

  -- Qualification du projet (devis)
  project_type text,
  volume       text,
  depth        text,
  start_date   date,

  -- Message libre (contact) ou description du besoin (devis)
  message      text,
  consent      boolean not null default false,
  source       text not null default 'website',

  -- Suivi de l'envoi e-mail (Resend)
  email_sent   boolean not null default false,
  email_error  text,

  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.leads is
  'Demandes entrantes du site (contact et devis), source de vérité du back-office.';

create index leads_created_at_idx on public.leads (created_at desc);
create index leads_status_idx     on public.leads (status, created_at desc);
create index leads_kind_idx       on public.leads (kind, created_at desc);
create index leads_email_idx      on public.leads (lower(email));

-- ---------- 3. Pièces jointes ---------------------------------------

create table public.lead_attachments (
  id           uuid primary key default gen_random_uuid(),
  lead_id      uuid not null references public.leads (id) on delete cascade,
  file_name    text not null,
  mime_type    text not null default 'application/octet-stream',
  size_bytes   bigint not null check (size_bytes >= 0),
  storage_path text not null unique,
  created_at   timestamptz not null default now()
);

create index lead_attachments_lead_id_idx on public.lead_attachments (lead_id);

-- ---------- 4. Personnel autorisé (admin) ---------------------------

create table public.staff (
  user_id    uuid primary key,
  email      text,
  full_name  text,
  role       text not null default 'admin'
             check (role in ('admin', 'editor', 'viewer')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.staff is
  'Comptes autorisés à consulter les demandes. Renseigner user_id = auth.users.id.';

-- Rattachement à auth.users uniquement sur un projet Supabase (schéma auth).
do $$
begin
  if to_regclass('auth.users') is not null then
    alter table public.staff
      add constraint staff_user_id_fkey
      foreign key (user_id) references auth.users (id) on delete cascade;
  end if;
end $$;

-- ---------- 5. Fonctions utilitaires --------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger leads_touch_updated_at
  before update on public.leads
  for each row execute function public.touch_updated_at();

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = auth.uid() and s.active
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = auth.uid() and s.active and s.role = 'admin'
  );
$$;

-- ---------- 6. Sécurité (RLS) ---------------------------------------

alter table public.leads            enable row level security;
alter table public.lead_attachments enable row level security;
alter table public.staff            enable row level security;

-- Aucune politique d'INSERT pour anon/authenticated : les demandes sont
-- créées par le serveur Next avec la clé service_role, qui contourne RLS.

create policy leads_staff_read on public.leads
  for select to authenticated
  using (public.is_staff());

create policy leads_staff_update on public.leads
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

create policy leads_admin_delete on public.leads
  for delete to authenticated
  using (public.is_admin());

create policy lead_attachments_staff_read on public.lead_attachments
  for select to authenticated
  using (public.is_staff());

create policy staff_read on public.staff
  for select to authenticated
  using (user_id = auth.uid() or public.is_staff());

create policy staff_admin_write on public.staff
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- 7. Stockage des pièces jointes (Supabase Storage) --------

do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit)
    values ('leads', 'leads', false, 4194304)
    on conflict (id) do nothing;
  end if;

  if to_regclass('storage.objects') is not null then
    begin
      create policy leads_staff_read_files on storage.objects
        for select to authenticated
        using (bucket_id = 'leads' and public.is_staff());
    exception
      when duplicate_object then null;
    end;
  end if;
end $$;
