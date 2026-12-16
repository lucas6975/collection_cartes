// Marché des transferts et Ulysscoins : l'état vient de la base (supabase/maj-marche.sql). La
// collection reste sur le téléphone : un doublon mis en vente la quitte, et une carte achetée
// (ou une annonce retirée) y revient.
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, type EtatMarche } from './api';
import { useIdentite } from './identite';
import { game } from './store';

const message = (e: unknown) =>
  e instanceof ApiError || e instanceof Error ? e.message : 'Une erreur est survenue.';

export function useMarche() {
  const { identite } = useIdentite();
  const jeton = identite?.jeton ?? null;
  const [etat, setEtat] = useState<EtatMarche | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    if (!jeton) return;
    try {
      setEtat(await api.marcheLister(jeton));
      setErreur(null);
    } catch (e) {
      setErreur(message(e));
    }
  }, [jeton]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void charger();
    const t = setInterval(() => void charger(), 30_000);
    return () => clearInterval(t);
  }, [charger]);

  const vendre = async (carte: string, prix: number) => {
    if (!jeton) throw new Error('Inscris-toi pour vendre une carte.');
    // Vérifié avant l'envoi : on ne vend que ses doublons.
    const c = game.getState().progress.cards.find((x) => x.cardId === carte);
    if (!c || c.count < 2) throw new Error('Tu ne peux vendre que tes doublons.');
    try {
      await api.marcheVendre(jeton, carte, prix);
    } catch (e) {
      throw new Error(message(e), { cause: e });
    }
    game.retirerDoublon(carte);
    await charger();
  };

  const retirer = async (id: string) => {
    if (!jeton) return;
    let carte: string;
    try {
      carte = await api.marcheRetirer(jeton, id);
    } catch (e) {
      throw new Error(message(e), { cause: e });
    }
    game.recevoirCarte(carte);
    await charger();
  };

  const acheter = async (id: string) => {
    if (!jeton) throw new Error('Inscris-toi pour acheter une carte.');
    let res: { carte: string; prix: number; solde: number };
    try {
      res = await api.marcheAcheter(jeton, id);
    } catch (e) {
      await charger();
      throw new Error(message(e), { cause: e });
    }
    const r = game.recevoirCarte(res.carte);
    await charger();
    return { ...res, nouvelle: r.nouvelle, debloquee: r.debloquee };
  };

  return { inscrit: !!jeton, etat, erreur, charger, vendre, retirer, acheter };
}
