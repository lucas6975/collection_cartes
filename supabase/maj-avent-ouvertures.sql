-- Team Ulysse : statistiques du calendrier de l'Avent. Chaque ouverture d'une case par un inscrit
-- est notée (une ligne par personne et par case, avec le nombre d'ouvertures), pour savoir qui
-- ouvre les cases, qui les termine et qui les réussit (Admin › Résultats).
-- À copier dans Supabase › SQL Editor › Run (peut être relancé).

create table if not exists public.avent_ouvertures (
  participant_id uuid not null references public.participants (id) on delete cascade,
  jour int not null check (jour between 1 and 24),
  premiere timestamptz not null default now(),
  derniere timestamptz not null default now(),
  nb int not null default 1,
  primary key (participant_id, jour)
);
alter table public.avent_ouvertures enable row level security;
revoke all on public.avent_ouvertures from anon, authenticated;

create or replace function public.noter_ouverture_case(p_jeton uuid, p_jour int) returns void
language plpgsql security definer set search_path = public as $$
declare v_id uuid := (select id from participants where jeton = p_jeton);
begin
  if v_id is null or p_jour not between 1 and 24 then return; end if;
  insert into avent_ouvertures (participant_id, jour) values (v_id, p_jour)
  on conflict (participant_id, jour) do update
    set derniere = now(), nb = avent_ouvertures.nb + 1;
end $$;
revoke execute on function public.noter_ouverture_case(uuid, int) from public;
grant execute on function public.noter_ouverture_case(uuid, int) to anon, authenticated;

create or replace function public.admin_stats_avent(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform verifier_code(p_code);
  return jsonb_build_object(
    'inscrits', (select count(*) from participants),
    'ouvreurs_total', (select count(distinct participant_id) from (
        select participant_id from avent_ouvertures union select participant_id from resultats_avent) u),
    'jours', coalesce((
      select jsonb_agg(jsonb_build_object(
        'jour', j,
        'ouvreurs', (select count(*) from (
            select participant_id from avent_ouvertures where jour = j
            union select participant_id from resultats_avent where jour = j) u),
        'ouvertures', coalesce((select sum(nb) from avent_ouvertures where jour = j), 0),
        'termines', (select count(*) from resultats_avent where jour = j),
        'reussis', (select count(*) from resultats_avent where jour = j and etoiles > 0),
        'etoiles_moy', (select round(avg(etoiles)::numeric, 1) from resultats_avent where jour = j)
      ) order by j)
      from generate_series(1, 24) j), '[]'));
end $$;
revoke execute on function public.admin_stats_avent(text) from public;
grant execute on function public.admin_stats_avent(text) to anon, authenticated;
