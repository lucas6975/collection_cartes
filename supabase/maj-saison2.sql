-- Team Ulysse : lancement de la Saison 2 des cartes (16 décembre 2026).
-- • Le classement ne compte plus que les cartes de la Saison 2 (tout le monde repart à zéro).
-- • « Qui l'a ? » : sur une carte manquante, la liste des collègues qui l'ont en double.
-- Peut être relancé sans risque.

-- Saison des chiffres envoyés (1 = ancienne version de l'appli) et doublons de la Saison 2.
alter table public.packs_suivi add column if not exists saison int not null default 1;
alter table public.packs_suivi add column if not exists doublons jsonb not null default '{}';

drop function if exists public.envoyer_packs(uuid, jsonb, int, int, boolean, boolean);
create or replace function public.envoyer_packs(
  p_jeton uuid, p_packs jsonb, p_cartes int,
  p_legendaires int default 0, p_admin boolean default false, p_masque boolean default false,
  p_saison int default 1, p_doublons jsonb default null
) returns void
language plpgsql security definer set search_path = public as $$
declare
  pid uuid := (select id from participants where jeton = p_jeton);
  d jsonb := '{}';
begin
  if pid is null then return; end if;
  if jsonb_typeof(p_packs) <> 'array' or jsonb_array_length(p_packs) > 1000 then
    raise exception 'Historique invalide';
  end if;
  -- Doublons : { "id-de-carte": nombre d'exemplaires } (au plus 100 cartes, ids courts).
  if p_doublons is not null and jsonb_typeof(p_doublons) = 'object' then
    select coalesce(jsonb_object_agg(k, least(greatest(round(v::numeric)::int, 0), 999)), '{}') into d
    from (
      select key as k, value #>> '{}' as v
      from jsonb_each(p_doublons)
      where length(key) <= 60 and jsonb_typeof(value) = 'number'
      limit 100
    ) x
    where round(v::numeric) >= 2;
  end if;
  insert into packs_suivi (participant_id, packs, cartes, legendaires, hors_classement, masque,
                           saison, doublons, vu_le)
  values (pid, p_packs, greatest(0, least(coalesce(p_cartes, 0), 1000)),
          greatest(0, least(coalesce(p_legendaires, 0), 1000)),
          coalesce(p_admin, false), coalesce(p_masque, false),
          coalesce(p_saison, 1), d, now())
  on conflict (participant_id) do update set
    packs = excluded.packs, cartes = excluded.cartes, legendaires = excluded.legendaires,
    hors_classement = excluded.hors_classement, masque = excluded.masque,
    saison = excluded.saison, doublons = excluded.doublons, vu_le = now();
end $$;
revoke execute on function public.envoyer_packs(uuid, jsonb, int, int, boolean, boolean, int, jsonb) from public;
grant execute on function public.envoyer_packs(uuid, jsonb, int, int, boolean, boolean, int, jsonb) to anon, authenticated;

-- Classement : uniquement les cartes de la Saison 2 (base du classement et des montées /
-- descentes, voir maj-classement-evolution.sql).
create or replace function public.classement_rangs()
returns table(participant_id uuid, cartes integer, legendaires integer, echanges integer,
              masque boolean, rang_cartes integer, rang_echanges integer)
language sql stable security definer set search_path = public as $$
  with b as (
    select p.id, s.cartes, s.legendaires, s.masque,
      (select count(*) from echanges e where e.etat = 'accepte'
        and (lower(e.nom_a) = lower(p.prenom || ' ' || p.nom)
          or lower(e.nom_b) = lower(p.prenom || ' ' || p.nom)))::int as echanges
    from packs_suivi s join participants p on p.id = s.participant_id
    where not s.hors_classement and s.saison = 2 and s.cartes > 0
  )
  select id, cartes, legendaires, echanges, masque,
    (rank() over (order by cartes desc, legendaires desc))::int,
    (rank() over (order by echanges desc))::int
  from b;
$$;
revoke execute on function public.classement_rangs() from public, anon, authenticated;

-- Les flèches de montée / descente ne comparent qu'avec une photo de la Saison 2
-- (la première est prise le 17 décembre à 00 h 05).
create or replace function public.classement(p_jeton uuid default null, p_code text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
  v_jour date := (select max(jour) from classement_photos where jour >= date '2026-12-17');
begin
  if moi is null then
    if p_code is null then raise exception 'Inscris-toi pour voir le classement'; end if;
    perform verifier_code(p_code);
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'cle', substr(md5(p.id::text), 1, 10),
      'prenom', case when r.masque then 'Joueur' else p.prenom end,
      'nom', case when r.masque then 'anonyme' else upper(left(p.nom, 1)) || '.' end,
      'cartes', r.cartes,
      'legendaires', r.legendaires,
      'echanges', r.echanges,
      'moi', p.id is not distinct from moi,
      'avant_cartes', ph.rang_cartes,
      'avant_echanges', ph.rang_echanges,
      'photo', v_jour is not null
    ) order by r.cartes desc, r.legendaires desc, p.inscrit_le)
    from classement_rangs() r
    join participants p on p.id = r.participant_id
    left join classement_photos ph on ph.participant_id = r.participant_id and ph.jour = v_jour), '[]');
end $$;
revoke execute on function public.classement(uuid, text) from public;
grant execute on function public.classement(uuid, text) to anon, authenticated;

-- « Qui l'a ? » : les collègues qui ont cette carte en double (prénom + initiale, nombre
-- d'exemplaires). Ceux qui masquent leur nom et les comptes de test n'apparaissent pas.
create or replace function public.qui_la(p_jeton uuid, p_carte text)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
begin
  if moi is null then raise exception 'Inscris-toi pour voir qui a cette carte'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'prenom', p.prenom,
      'nom', upper(left(p.nom, 1)) || '.',
      'exemplaires', (s.doublons ->> p_carte)::int
    ) order by (s.doublons ->> p_carte)::int desc, p.prenom)
    from packs_suivi s join participants p on p.id = s.participant_id
    where s.saison = 2 and not s.masque and not s.hors_classement and p.id <> moi
      and (s.doublons ->> p_carte)::int >= 2), '[]');
end $$;
revoke execute on function public.qui_la(uuid, text) from public;
grant execute on function public.qui_la(uuid, text) to anon, authenticated;
