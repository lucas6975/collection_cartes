// Annonces des gagnants du calendrier, publiées par l'administrateur (supabase/maj-annonces-gagnants.sql).
import { useCallback, useEffect, useState } from 'react';
import { api, type AnnonceGagnant } from './api';

let cache: AnnonceGagnant[] | null = null;

export function useAnnoncesGagnants() {
  const [annonces, setAnnonces] = useState<AnnonceGagnant[] | null>(cache);
  const charger = useCallback(async () => {
    try {
      cache = await api.annoncesGagnants();
      setAnnonces(cache);
    } catch {
      /* hors ligne : on garde ce qu'on a */
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void charger();
    const t = setInterval(() => void charger(), 5 * 60_000);
    return () => clearInterval(t);
  }, [charger]);
  return { annonces, recharger: charger };
}
