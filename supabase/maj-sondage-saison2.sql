-- Team Ulysse : sondage « Saison 2 des cartes ? » (un vote par inscrit, résultats en direct).
-- Vote ouvert le lundi 7 décembre 2026, de minuit à minuit (heure de Paris).
-- À copier dans Supabase › SQL Editor › Run (peut être relancé).

create table if not exists public.sondage_votes (
  sondage text not null,
  participant_id uuid not null references public.participants (id) on delete cascade,
  choix text not null check (choix in ('saison2', 'album')),
  vote_le timestamptz not null default now(),
  primary key (sondage, participant_id)
);
alter table public.sondage_votes enable row level security;
revoke all on public.sondage_votes from anon, authenticated;

create or replace function public.sondage_resultats(p_sondage text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'saison2', (select count(*) from sondage_votes where sondage = p_sondage and choix = 'saison2'),
    'album', (select count(*) from sondage_votes where sondage = p_sondage and choix = 'album'));
$$;
revoke execute on function public.sondage_resultats(text) from public;
grant execute on function public.sondage_resultats(text) to anon, authenticated;

-- Vote (ou nouveau choix de la même personne pendant le vote) ; renvoie les résultats et son vote.
create or replace function public.sondage_voter(p_jeton uuid, p_sondage text, p_choix text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := (select id from participants where jeton = p_jeton);
  v_paris timestamp := now() at time zone 'Europe/Paris';
begin
  if v_id is null then raise exception 'Inscription introuvable' using errcode = '22023'; end if;
  if p_sondage <> 'saison2-2026' or p_choix not in ('saison2', 'album') then
    raise exception 'Vote invalide' using errcode = '22023';
  end if;
  if v_paris < timestamp '2026-12-09 18:00' or v_paris >= timestamp '2026-12-11 00:00' then
    raise exception 'Le vote est fermé' using errcode = '22023';
  end if;
  insert into sondage_votes (sondage, participant_id, choix) values (p_sondage, v_id, p_choix)
  on conflict (sondage, participant_id) do update set choix = excluded.choix, vote_le = now();
  return sondage_resultats(p_sondage) || jsonb_build_object('moi', p_choix);
end $$;
revoke execute on function public.sondage_voter(uuid, text, text) from public;
grant execute on function public.sondage_voter(uuid, text, text) to anon, authenticated;

-- Mon vote (pour retrouver le résultat sur un autre téléphone).
create or replace function public.sondage_mon_vote(p_jeton uuid, p_sondage text) returns text
language sql stable security definer set search_path = public as $$
  select v.choix from sondage_votes v join participants p on p.id = v.participant_id
  where p.jeton = p_jeton and v.sondage = p_sondage;
$$;
revoke execute on function public.sondage_mon_vote(uuid, text) from public;
grant execute on function public.sondage_mon_vote(uuid, text) to anon, authenticated;

-- Chiffres de la Team (anonymes) pour l'annonce « 1 mois de Team Ulysse ».
create or replace function public.stats_team()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'joueurs', (select count(*) from participants),
    'packs', (select coalesce(sum(jsonb_array_length(packs)), 0) from packs_suivi
              where jsonb_typeof(packs) = 'array' and not coalesce(hors_classement, false)),
    'cartes', (select coalesce(sum(cartes), 0) from packs_suivi
               where not coalesce(hors_classement, false))
  );
$$;
revoke execute on function public.stats_team() from public;
grant execute on function public.stats_team() to anon, authenticated;

-- Admin : qui a voté quoi (prénom, nom), protégé par le code administrateur.
create or replace function public.admin_sondage_votes(p_code text, p_sondage text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform verifier_code(p_code);
  return coalesce((
    select jsonb_agg(jsonb_build_object('prenom', p.prenom, 'nom', p.nom, 'choix', v.choix,
                                        'vote_le', v.vote_le) order by v.vote_le desc)
    from sondage_votes v join participants p on p.id = v.participant_id
    where v.sondage = p_sondage), '[]');
end $$;
revoke execute on function public.admin_sondage_votes(text, text) from public;
grant execute on function public.admin_sondage_votes(text, text) to anon, authenticated;
