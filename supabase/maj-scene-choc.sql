-- Team Ulysse : scène choc du 17 décembre 2026. Le QR « SST » de la scène ouvre la fiche
-- contact du sauveteur secouriste référent, sans inscription. Seule cette fiche est publique ;
-- la liste complète des SST reste réservée à l'Espace Sécurité.
-- À copier dans Supabase › SQL Editor › Run (peut être relancé).

create or replace function public.scene_sst() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('prenom', prenom, 'nom', nom, 'telephone', telephone, 'role', role,
                            'lieu', lieu)
  from sst_contacts
  where upper(nom) = 'MILLET' and upper(prenom) = 'LUDOVIC'
  limit 1;
$$;
revoke execute on function public.scene_sst() from public;
grant execute on function public.scene_sst() to anon, authenticated;
