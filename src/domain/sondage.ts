// Sondage « Saison 2 des cartes ? » : vote le lundi 7 décembre 2026 (heure de Paris),
// résultat annoncé le mardi 8. Les dates sont vérifiées aussi par le serveur.
export const SONDAGE = 'saison2-2026';

/**
 * Sondage relancé le 9 décembre 2026 au soir (1 mois de l'appli). Les dates ci-dessous doivent
 * rester identiques à celles de la fonction serveur sondage_voter.
 */
export const SONDAGE_ACTIF = true;

// Mercredi 9 décembre 2026, 18 h → vendredi 11 décembre 00 h, heure de Paris (UTC+1 en hiver).
export const DEBUT_VOTE = Date.UTC(2026, 11, 9, 17, 0);
export const FIN_VOTE = Date.UTC(2026, 11, 10, 23, 0);
/** Les résultats restent affichés sur l'accueil jusqu'à la fin du vendredi. */
export const FIN_AFFICHAGE = Date.UTC(2026, 11, 11, 23, 0);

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
