-- Team Ulysse : lecture de la liste d'appel améliorée. Personnes déjà connues (inscrits, présents
-- des évacuations passées, SST) pour corriger les noms lus par la caméra. Réservé aux
-- destinataires (Lucas, Vincent) et à l'administrateur. Appliqué via la migration
-- « evacuation_noms_connus ».
create or replace function public.evacuation_noms_connus(p_jeton uuid default null, p_code text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform remontees_acces(p_jeton, p_code);
  return coalesce((
    select jsonb_agg(jsonb_build_object('prenom', prenom, 'nom', nom))
    from (
      select distinct on (lower(trim(prenom)), lower(trim(nom))) trim(prenom) as prenom, trim(nom) as nom
      from (
        select prenom, nom from participants
        union all select prenom, nom from evacuation_presents
        union all select prenom, nom from sst_contacts
      ) t
      where coalesce(trim(prenom), '') <> '' and coalesce(trim(nom), '') <> ''
        and lower(prenom) <> 'joueur'
    ) d), '[]');
end $$;
revoke execute on function public.evacuation_noms_connus(uuid, text) from public;
grant execute on function public.evacuation_noms_connus(uuid, text) to anon, authenticated;
