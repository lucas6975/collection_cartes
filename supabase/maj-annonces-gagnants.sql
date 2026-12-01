-- Team Ulysse : annonce du gagnant de chaque case, visible par tous (accueil et page de la case).
-- Les tirages sont faits à l'avance : rien n'est affiché tant que l'administrateur n'a pas publié
-- l'annonce du jour (Admin › Tirage › « Annoncer à tout le monde »).
-- À copier dans Supabase › SQL Editor › Run (peut être relancé).

create table if not exists public.annonces_gagnants (
  jour int primary key check (jour between 1 and 24),
  nom text not null check (char_length(trim(nom)) between 2 and 80),
  publie_le timestamptz not null default now()
);
alter table public.annonces_gagnants enable row level security;
revoke all on public.annonces_gagnants from anon, authenticated;

-- Annonces publiées (pour tout le monde).
create or replace function public.annonces_gagnants_liste() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('jour', jour, 'nom', nom, 'publie_le', publie_le)
    order by jour), '[]') from annonces_gagnants;
$$;
revoke execute on function public.annonces_gagnants_liste() from public;
grant execute on function public.annonces_gagnants_liste() to anon, authenticated;

-- Publier (ou corriger) / retirer l'annonce d'un jour : administrateur seulement.
create or replace function public.admin_annoncer_gagnant(p_code text, p_jour int, p_nom text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  perform verifier_code(p_code);
  if p_nom is null or trim(p_nom) = '' then
    delete from annonces_gagnants where jour = p_jour;
  else
    insert into annonces_gagnants (jour, nom) values (p_jour, trim(p_nom))
    on conflict (jour) do update set nom = excluded.nom, publie_le = now();
  end if;
end $$;
revoke execute on function public.admin_annoncer_gagnant(text, int, text) from public;
grant execute on function public.admin_annoncer_gagnant(text, int, text) to anon, authenticated;
