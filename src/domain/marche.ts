// Marché des transferts (Saison 2) : valeur marchande des cartes. Le vendeur peut seulement
// baisser le prix. Ces règles sont aussi vérifiées par la base (supabase/maj-marche.sql).
import type { Card, Rarity } from './types';

export const VALEUR: Record<Rarity, number> = {
  commune: 10,
  'peu-commune': 20,
  rare: 40,
  epique: 80,
  legendaire: 200,
};

export const MAX_ANNONCES = 10;

/** Prix accepté pour une carte : un entier entre 1 et sa valeur marchande. */
export const prixValide = (c: Card, prix: number) =>
  Number.isInteger(prix) && prix >= 1 && prix <= VALEUR[c.rarete];

/** Une carte se vend si c'est un doublon de la Saison 2 (jamais la carte Ulysse à débloquer). */
export const vendable = (c: Card, exemplaires: number) =>
  c.saison === 2 && !c.deblocage && exemplaires >= 2;
