-- Accueil sécurité : qui fait le livret (nom, prénom, société, plaque pour les transporteurs),
-- sa progression en direct, et la page « poste de garde » qui suit tout ça en temps réel.
-- La clé du poste de garde est générée ici, côté serveur : elle n'est jamais dans le dépôt.

create table if not exists public.accueil_sessions (
  id uuid primary key default gen_random_uuid(),
  jeton uuid not null default gen_random_uuid(),
  livret text not null check (livret in ('intervenants', 'visiteurs', 'transporteurs')),
  langue text not null default 'fr' check (langue in ('fr', 'en', 'es')),
  prenom text not null check (char_length(prenom) between 1 and 60),
  nom text not null check (char_length(nom) between 1 and 60),
  societe text not null check (char_length(societe) between 1 and 80),
  plaque text check (plaque is null or char_length(plaque) between 1 and 20),
  debut timestamptz not null default now(),
  maj timestamptz not null default now(),
  progression int not null default 0 check (progression between 0 and 100),
  chapitre text,
  statut text not null default 'en_cours' check (statut in ('en_cours', 'quiz', 'reussi', 'echoue')),
  score int,
  score_total int
);
alter table public.accueil_sessions enable row level security;
create index if not exists accueil_sessions_debut on public.accueil_sessions (debut desc);

create table if not exists public.accueil_config (
  id int primary key default 1 check (id = 1),
  cle text not null default replace(gen_random_uuid()::text, '-', '')
);
alter table public.accueil_config enable row level security;
insert into public.accueil_config (id) values (1) on conflict do nothing;

-- Démarrer : uniquement depuis le téléphone de Lucas, Vincent ou un administrateur.
create or replace function public.accueil_demarrer(
  p_livret text, p_langue text, p_prenom text, p_nom text, p_societe text, p_plaque text,
  p_jeton uuid default null, p_code text default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare r accueil_sessions;
begin
  perform remontees_acces(p_jeton, p_code);
  -- Données personnelles : on ne garde pas plus de 30 jours.
  delete from accueil_sessions where debut < now() - interval '30 days';
  insert into accueil_sessions (livret, langue, prenom, nom, societe, plaque)
  values (p_livret, p_langue, trim(p_prenom), upper(trim(p_nom)), trim(p_societe),
          nullif(upper(trim(coalesce(p_plaque, ''))), ''))
  returning * into r;
  return jsonb_build_object('id', r.id, 'jeton', r.jeton);
end $$;
revoke execute on function public.accueil_demarrer(text, text, text, text, text, text, uuid, text) from public;
grant execute on function public.accueil_demarrer(text, text, text, text, text, text, uuid, text) to anon, authenticated;

-- Avancer : la session prouve qu'elle est la bonne avec son jeton secret.
create or replace function public.accueil_avancer(
  p_id uuid, p_jeton uuid, p_progression int, p_chapitre text, p_statut text,
  p_score int default null, p_score_total int default null
) returns void language plpgsql security definer set search_path = public as $$
begin
  update accueil_sessions set
    progression = greatest(0, least(100, p_progression)),
    chapitre = left(p_chapitre, 80),
    statut = p_statut,
    score = coalesce(p_score, score),
    score_total = coalesce(p_score_total, score_total),
    maj = now()
  where id = p_id and jeton = p_jeton;
end $$;
revoke execute on function public.accueil_avancer(uuid, uuid, int, text, text, int, int) from public;
grant execute on function public.accueil_avancer(uuid, uuid, int, text, text, int, int) to anon, authenticated;

-- Poste de garde : les accueils du jour (heure de Paris), avec la clé secrète du QR code.
create or replace function public.poste_garde_liste(p_cle text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if p_cle is null or not exists (select 1 from accueil_config where cle = p_cle) then
    raise exception 'acces refuse';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', id, 'livret', livret, 'langue', langue, 'prenom', prenom, 'nom', nom,
      'societe', societe, 'plaque', plaque, 'debut', debut, 'maj', maj,
      'progression', progression, 'chapitre', chapitre, 'statut', statut,
      'score', score, 'score_total', score_total
    ) order by debut desc)
    from accueil_sessions
    where (debut at time zone 'Europe/Paris')::date = (now() at time zone 'Europe/Paris')::date
  ), '[]');
end $$;
revoke execute on function public.poste_garde_liste(text) from public;
grant execute on function public.poste_garde_liste(text) to anon, authenticated;

-- Le poste de garde peut retirer une personne de la liste (ex. : tests).
create or replace function public.poste_garde_supprimer(p_cle text, p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_cle is null or not exists (select 1 from accueil_config where cle = p_cle) then
    raise exception 'acces refuse';
  end if;
  delete from accueil_sessions where id = p_id;
end $$;
revoke execute on function public.poste_garde_supprimer(text, uuid) from public;
grant execute on function public.poste_garde_supprimer(text, uuid) to anon, authenticated;
