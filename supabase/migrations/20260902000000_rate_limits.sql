-- ===================================================================
-- HOSANA GROUP ENGINEERING — limite de débit partagée
--
-- Compteur à fenêtre fixe, stocké en base pour être commun à toutes les
-- instances Node (VPS unique ou plusieurs conteneurs).
-- Appelé côté serveur uniquement, via la clé service_role :
--   rpc('consume_rate_limit', { p_key, p_limit, p_window_seconds })
-- ===================================================================

create table public.rate_limits (
  bucket       text not null,
  window_start timestamptz not null,
  hits         integer not null default 0 check (hits >= 0),
  primary key (bucket, window_start)
);

create index rate_limits_window_idx on public.rate_limits (window_start);

alter table public.rate_limits enable row level security;

-- Aucune politique : la table n'est accessible que par la fonction
-- ci-dessous (security definer) et par service_role.

create or replace function public.consume_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_window timestamptz;
  v_hits integer;
begin
  if p_limit <= 0 or p_window_seconds <= 0 then
    return false;
  end if;

  v_window := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );

  insert into public.rate_limits as rl (bucket, window_start, hits)
  values (left(p_key, 200), v_window, 1)
  on conflict (bucket, window_start)
    do update set hits = rl.hits + 1
  returning rl.hits into v_hits;

  -- Purge opportuniste des fenêtres anciennes (≈2 % des appels).
  if random() < 0.02 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public;
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.consume_rate_limit(text, integer, integer) to service_role';
  end if;
end $$;
