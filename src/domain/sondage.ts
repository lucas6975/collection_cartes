// Sondage « Saison 2 des cartes ? » : vote le lundi 7 décembre 2026 (heure de Paris),
// résultat annoncé le mardi 8. Les dates sont vérifiées aussi par le serveur.
export const SONDAGE = 'saison2-2026';

/**
 * Sondage désactivé (décision du 6 décembre 2026) : il sera relancé une semaine avant le vrai
 * lancement de la Saison 2. Pour le relancer : passer à true, changer les dates ci-dessous et
 * celles de la fonction serveur sondage_voter (voir docs/SAISON2.md).
 */
export const SONDAGE_ACTIF = false;

// Lundi 7 décembre 2026, 00 h → mardi 8 décembre 00 h, heure de Paris (UTC+1 en hiver).
export const DEBUT_VOTE = Date.UTC(2026, 11, 6, 23, 0);
export const FIN_VOTE = Date.UTC(2026, 11, 7, 23, 0);
/** Les résultats restent affichés sur l'accueil jusqu'à la fin du mardi. */
export const FIN_AFFICHAGE = Date.UTC(2026, 11, 8, 23, 0);

export const voteOuvert = (now: Date) =>
  SONDAGE_ACTIF && now.getTime() >= DEBUT_VOTE && now.getTime() < FIN_VOTE;
export const sondageVisible = (now: Date) =>
  SONDAGE_ACTIF && now.getTime() >= DEBUT_VOTE && now.getTime() < FIN_AFFICHAGE;

/** Pourcentages arrondis qui font toujours 100 au total. */
export function pourcentages(a: number, b: number): [number, number] {
  const total = a + b;
  if (!total) return [0, 0];
  const pa = Math.round((a / total) * 100);
  return [pa, 100 - pa];
}
