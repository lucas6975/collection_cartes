-- Team Ulysse : annonces envoyées en notification à tous les téléphones abonnés
-- (fonction envoyer-rappels, appel { "annonces": true }). Une annonce ne part qu'une fois.
create table if not exists public.annonces_push (
  id uuid primary key default gen_random_uuid(),
  titre text not null,
  texte text not null,
  url text not null default './',
  cree_le timestamptz not null default now(),
  envoye_le timestamptz,
  envoyes int
);
alter table public.annonces_push enable row level security;
revoke all on public.annonces_push from anon, authenticated;
