-- Team Ulysse : chronomètre du recensement. Lucas ou Vincent le déclenche quand la dernière
-- personne est sortie et l'arrête quand le recensement est fini ; le chronomètre global, lui,
-- tourne depuis l'alarme jusqu'à la fin de l'exercice.
-- À copier dans Supabase › SQL Editor › Run (peut être relancé).

alter table public.evacuations add column if not exists recensement_debut timestamptz;
alter table public.evacuations add column if not exists recensement_fin timestamptz;

-- p_action : 'debut' (dernière personne sortie), 'fin' (recensement terminé), 'annuler'.
create or replace function public.evacuation_recensement(
  p_id uuid, p_action text, p_jeton uuid default null, p_code text default null
) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform remontees_acces(p_jeton, p_code);
  if p_action = 'debut' then
    update evacuations set recensement_debut = now(), recensement_fin = null
    where id = p_id and recensement_debut is null;
  elsif p_action = 'fin' then
    update evacuations set recensement_fin = now()
    where id = p_id and recensement_debut is not null and recensement_fin is null;
  elsif p_action = 'annuler' then
    update evacuations set recensement_debut = null, recensement_fin = null where id = p_id;
  end if;
end $$;
revoke execute on function public.evacuation_recensement(uuid, text, uuid, text) from public;
grant execute on function public.evacuation_recensement(uuid, text, uuid, text) to anon, authenticated;

-- Fin de l'exercice : le recensement en cours s'arrête aussi.
create or replace function public.evacuation_terminer(p_id uuid, p_jeton uuid default null, p_code text default null)
returns void
language plpgsql security definer set search_path = public as $$
begin
  perform remontees_acces(p_jeton, p_code);
  update evacuations set fin = now(),
    recensement_fin = case when recensement_debut is not null and recensement_fin is null
                           then now() else recensement_fin end
  where id = p_id and fin is null;
end $$;

create or replace function public.evacuation_suivi(p_id uuid default null, p_jeton uuid default null, p_code text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid := coalesce(p_id, evacuation_active());
begin
  perform remontees_acces(p_jeton, p_code);
  return jsonb_build_object(
    'active', evacuation_active(),
    'abonnes', (select count(*) from rappels_abonnes),
    'evacuation', (select jsonb_build_object('id', id, 'debut', debut, 'fin', fin,
        'lance_par', lance_par, 'effectif_liste', effectif_liste, 'test', test,
        'liste_appel', liste_appel,
        'recensement_debut', recensement_debut, 'recensement_fin', recensement_fin)
      from evacuations where id = v_id),
    'presents', coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'prenom', prenom, 'nom', nom, 'statut', statut, 'societe', societe,
        'appli', participant_id is not null, 'ajoute_par', ajoute_par, 'pointe', pointe,
        'heure', cree_le) order by upper(nom), upper(prenom))
      from evacuation_presents where evacuation_id = v_id), '[]'),
    'historique', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'debut', e.debut,
        'fin', e.fin, 'test', e.test,
        'total', (select count(*) from evacuation_presents p where p.evacuation_id = e.id))
        order by e.debut desc) from (select * from evacuations order by debut desc limit 30) e), '[]')
  );
end $$;
