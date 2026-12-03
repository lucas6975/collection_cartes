// Heure de référence : celle du serveur, pas celle du téléphone. Sinon, avancer la date du
// téléphone suffisait à ouvrir les cases suivantes du calendrier.
import { useSyncExternalStore } from 'react';
import { api } from './api';

let decalage = 0; // millisecondes à ajouter à l'horloge du téléphone
const abonnes = new Set<() => void>();
let enCours: Promise<void> | null = null;

export function synchroniserHeure(): Promise<void> {
  if (enCours) return enCours;
  enCours = (async () => {
    try {
      const avant = Date.now();
      const serveur = Date.parse(await api.heureServeur());
      const apres = Date.now();
      if (!Number.isNaN(serveur)) {
        decalage = serveur - (avant + apres) / 2;
        abonnes.forEach((f) => f());
      }
    } catch {
      // Hors ligne : on garde l'horloge du téléphone (le serveur refuse de toute façon une case fermée).
    }
  })();
  return enCours;
}

/** Date et heure actuelles d'après le serveur. */
export const maintenant = () => new Date(Date.now() + decalage);

/** Décalage entre le serveur et le téléphone (se met à jour une fois l'heure du serveur connue). */
export function useDecalageHorloge() {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      void synchroniserHeure();
      return () => abonnes.delete(f);
    },
    () => decalage,
  );
}
