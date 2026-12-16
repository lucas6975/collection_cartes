-- Team Ulysse : Ulysscoins et Marché des transferts (Saison 2), lancés le 16 décembre 2026.
-- Plan : docs/SAISON2.md. Peut être relancé sans risque.
--
-- • Les Ulysscoins sont un registre (une ligne par gain ou dépense, motif unique) : un même gain
--   ne peut jamais être compté deux fois. Le solde est la somme du registre.
-- • Prime de bienvenue : 20 + 2 par pack du jour ouvert avant le 16 décembre + 5 par case du
--   calendrier réussie avant le lancement. Ensuite : +10 par pack du jour, +15 par case réussie.
-- • Marché : on ne vend que ses doublons de la Saison 2, au plus à la valeur de la carte
--   (commune 10, peu commune 20, rare 40, épique 80, légendaire 200). La carte et les pièces
--   changent de main dans la même transaction.

create table if not exists public.cartes_s2 (
  id text primary key,
  rarete text not null,
  deblocage boolean not null default false
);
insert into public.cartes_s2 (id, rarete, deblocage) values
  ('s2-accueil-securite', 'commune', false),
  ('s2-autorisation-conduite', 'commune', false),
  ('s2-habilitation-h0b0', 'peu-commune', false),
  ('s2-recyclage-sst', 'rare', false),
  ('s2-travail-hauteur', 'epique', false),
  ('s2-caces-r489', 'legendaire', false),
  ('s2-bac-carton', 'commune', false),
  ('s2-benne-bois', 'commune', false),
  ('s2-tri-5-flux', 'peu-commune', false),
  ('s2-dechets-dangereux', 'rare', false),
  ('s2-bac-retention', 'epique', false),
  ('s2-responsable-dechet', 'legendaire', false),
  ('s2-ceinture', 'commune', false),
  ('s2-telephone-volant', 'commune', false),
  ('s2-distance-securite', 'peu-commune', false),
  ('s2-fatigue-pause', 'rare', false),
  ('s2-alcool-stupefiants', 'epique', false),
  ('s2-risque-routier', 'legendaire', false),
  ('s2-stress', 'commune', false),
  ('s2-deconnexion', 'commune', false),
  ('s2-6-familles-rps', 'peu-commune', false),
  ('s2-harcelement-moral', 'rare', false),
  ('s2-sexisme-harcelement-sexuel', 'epique', false),
  ('s2-sante-physique-mentale', 'legendaire', false),
  ('s2-accueil-intervenants', 'commune', false),
  ('s2-zone-balisee', 'commune', false),
  ('s2-icp', 'peu-commune', false),
  ('s2-permis-feu', 'rare', false),
  ('s2-protocole-chargement', 'epique', false),
  ('s2-plan-prevention', 'legendaire', false),
  ('s2-iso-9001', 'legendaire', false),
  ('s2-iso-14001', 'legendaire', false),
  ('s2-iso-45001', 'legendaire', false),
  ('s2-iso-50001', 'legendaire', false),
  ('s2-mase', 'legendaire', false),
  ('s2-ulysse-capitaine', 'legendaire', true)
on conflict (id) do update set rarete = excluded.rarete, deblocage = excluded.deblocage;
alter table public.cartes_s2 enable row level security;
revoke all on public.cartes_s2 from anon, authenticated;

create or replace function public.valeur_carte(p_rarete text) returns int
language sql immutable as $$
  select case p_rarete when 'commune' then 10 when 'peu-commune' then 20 when 'rare' then 40
    when 'epique' then 80 when 'legendaire' then 200 else 0 end;
$$;

create table if not exists public.ulysscoins (
  participant_id uuid not null references public.participants(id) on delete cascade,
  motif text not null,
  montant int not null,
  libelle text not null,
  cree_le timestamptz not null default now(),
  primary key (participant_id, motif)
);
alter table public.ulysscoins enable row level security;
revoke all on public.ulysscoins from anon, authenticated;

create table if not exists public.marche_annonces (
  id uuid primary key default gen_random_uuid(),
  vendeur uuid not null references public.participants(id) on delete cascade,
  carte text not null references public.cartes_s2(id),
  prix int not null check (prix > 0),
  etat text not null default 'en_vente' check (etat in ('en_vente', 'vendue', 'retiree')),
  acheteur uuid references public.participants(id) on delete set null,
  cree_le timestamptz not null default now(),
  fin_le timestamptz
);
create index if not exists marche_annonces_etat on public.marche_annonces (etat, cree_le desc);
create index if not exists marche_annonces_vendeur on public.marche_annonces (vendeur);
alter table public.marche_annonces enable row level security;
revoke all on public.marche_annonces from anon, authenticated;

-- Met à jour le registre d'une personne : prime de bienvenue, packs du jour, cases réussies.
create or replace function public.ulysscoins_maj(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  lancement constant timestamptz := timestamptz '2026-12-16 15:00:00+00';
  packs jsonb := coalesce((select s.packs from packs_suivi s where s.participant_id = p_id), '[]');
  aujourdhui date := (now() at time zone 'Europe/Paris')::date;
  n_packs int;
  n_cases int;
begin
  select count(distinct x ->> 'jour') into n_packs
    from jsonb_array_elements(packs) x where (x ->> 'jour') < '2026-12-16';
  select count(*) into n_cases from resultats_avent
    where participant_id = p_id and etoiles >= 1 and premier_le < lancement;
  insert into ulysscoins (participant_id, motif, montant, libelle)
  values (p_id, 'bienvenue', 20 + 2 * n_packs + 5 * n_cases, 'Prime de bienvenue')
  on conflict do nothing;
  -- +10 par pack du jour à partir du 16 décembre (jamais dans le futur).
  insert into ulysscoins (participant_id, motif, montant, libelle)
  select distinct p_id, 'pack-' || (x ->> 'jour'), 10, 'Pack du jour'
    from jsonb_array_elements(packs) x
    where (x ->> 'jour') >= '2026-12-16' and (x ->> 'jour') <= aujourdhui::text
      and (x ->> 'jour') ~ '^\d{4}-\d{2}-\d{2}$'
  on conflict do nothing;
  -- +15 par case du calendrier réussie après le lancement.
  insert into ulysscoins (participant_id, motif, montant, libelle)
  select p_id, 'avent-' || jour, 15, 'Case du calendrier ' || jour || ' réussie'
    from resultats_avent
    where participant_id = p_id and etoiles >= 1 and premier_le >= lancement
  on conflict do nothing;
end $$;
revoke execute on function public.ulysscoins_maj(uuid) from public, anon, authenticated;

create or replace function public.ulysscoins_solde_de(p_id uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(montant), 0)::int from ulysscoins where participant_id = p_id;
$$;
revoke execute on function public.ulysscoins_solde_de(uuid) from public, anon, authenticated;

-- Mon solde et mes derniers mouvements.
create or replace function public.ulysscoins_solde(p_jeton uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
begin
  if moi is null then raise exception 'Inscris-toi pour avoir des Ulysscoins'; end if;
  perform ulysscoins_maj(moi);
  return jsonb_build_object(
    'solde', ulysscoins_solde_de(moi),
    'mouvements', coalesce((select jsonb_agg(jsonb_build_object(
        'libelle', libelle, 'montant', montant, 'le', cree_le) order by cree_le desc)
      from (select * from ulysscoins where participant_id = moi
            order by cree_le desc limit 30) m), '[]'));
end $$;
revoke execute on function public.ulysscoins_solde(uuid) from public;
grant execute on function public.ulysscoins_solde(uuid) to anon, authenticated;

-- Le marché : cartes en vente (les plus récentes d'abord) et mes annonces.
create or replace function public.marche_lister(p_jeton uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
begin
  if moi is null then raise exception 'Inscris-toi pour accéder au marché'; end if;
  perform ulysscoins_maj(moi);
  return jsonb_build_object(
    'solde', ulysscoins_solde_de(moi),
    'en_vente', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'carte', a.carte, 'prix', a.prix, 'le', a.cree_le,
        'vendeur', case when coalesce(s.masque, false) then 'Joueur anonyme'
                        else p.prenom || ' ' || upper(left(p.nom, 1)) || '.' end,
        'moi', a.vendeur = moi) order by a.cree_le desc)
      from marche_annonces a join participants p on p.id = a.vendeur
      left join packs_suivi s on s.participant_id = a.vendeur
      where a.etat = 'en_vente'), '[]'),
    'mes_annonces', coalesce((select jsonb_agg(jsonb_build_object(
        'id', a.id, 'carte', a.carte, 'prix', a.prix, 'etat', a.etat, 'le', a.cree_le,
        'fin_le', a.fin_le) order by a.cree_le desc)
      from (select * from marche_annonces where vendeur = moi
            order by cree_le desc limit 50) a), '[]'));
end $$;
revoke execute on function public.marche_lister(uuid) from public;
grant execute on function public.marche_lister(uuid) to anon, authenticated;

-- Mettre un doublon en vente (au plus 10 annonces à la fois).
create or replace function public.marche_vendre(p_jeton uuid, p_carte text, p_prix int)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
  c cartes_s2;
  v_id uuid;
begin
  if moi is null then raise exception 'Inscris-toi pour vendre une carte'; end if;
  select * into c from cartes_s2 where id = p_carte;
  if c.id is null or c.deblocage then raise exception 'Cette carte ne peut pas être vendue'; end if;
  if p_prix is null or p_prix < 1 or p_prix > valeur_carte(c.rarete) then
    raise exception 'Prix invalide : entre 1 et % Ulysscoins', valeur_carte(c.rarete);
  end if;
  if (select count(*) from marche_annonces where vendeur = moi and etat = 'en_vente') >= 10 then
    raise exception 'Tu as déjà 10 cartes en vente : retires-en une ou attends une vente';
  end if;
  insert into marche_annonces (vendeur, carte, prix) values (moi, p_carte, p_prix)
  returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.marche_vendre(uuid, text, int) from public;
grant execute on function public.marche_vendre(uuid, text, int) to anon, authenticated;

-- Retirer une annonce pas encore vendue : la carte revient au vendeur.
create or replace function public.marche_retirer(p_jeton uuid, p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
  v_carte text;
begin
  update marche_annonces set etat = 'retiree', fin_le = now()
    where id = p_id and vendeur = moi and etat = 'en_vente'
    returning carte into v_carte;
  if v_carte is null then raise exception 'Cette carte a déjà été vendue ou retirée'; end if;
  return v_carte;
end $$;
revoke execute on function public.marche_retirer(uuid, uuid) from public;
grant execute on function public.marche_retirer(uuid, uuid) to anon, authenticated;

-- Acheter : la carte et les Ulysscoins changent de main en même temps.
create or replace function public.marche_acheter(p_jeton uuid, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  moi uuid := (select id from participants where jeton = p_jeton);
  a marche_annonces;
begin
  if moi is null then raise exception 'Inscris-toi pour acheter une carte'; end if;
  select * into a from marche_annonces where id = p_id for update;
  if a.id is null or a.etat <> 'en_vente' then
    raise exception 'Trop tard : cette carte vient d’être vendue ou retirée';
  end if;
  if a.vendeur = moi then raise exception 'C’est ta propre annonce'; end if;
  perform ulysscoins_maj(moi);
  if ulysscoins_solde_de(moi) < a.prix then
    raise exception 'Pas assez d’Ulysscoins pour cette carte';
  end if;
  update marche_annonces set etat = 'vendue', acheteur = moi, fin_le = now() where id = a.id;
  insert into ulysscoins (participant_id, motif, montant, libelle)
  values (moi, 'achat-' || a.id, -a.prix, 'Achat au marché'),
         (a.vendeur, 'vente-' || a.id, a.prix, 'Vente au marché');
  return jsonb_build_object('carte', a.carte, 'prix', a.prix,
    'solde', ulysscoins_solde_de(moi));
end $$;
revoke execute on function public.marche_acheter(uuid, uuid) from public;
grant execute on function public.marche_acheter(uuid, uuid) to anon, authenticated;

-- « Qui l'a ? » signale aussi les cartes en vente au marché.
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
      'exemplaires', (s.doublons ->> p_carte)::int,
      'en_vente', exists (select 1 from marche_annonces a where a.vendeur = p.id
                          and a.carte = p_carte and a.etat = 'en_vente')
    ) order by (s.doublons ->> p_carte)::int desc, p.prenom)
    from packs_suivi s join participants p on p.id = s.participant_id
    where s.saison = 2 and not s.masque and not s.hors_classement and p.id <> moi
      and (s.doublons ->> p_carte)::int >= 2), '[]');
end $$;
