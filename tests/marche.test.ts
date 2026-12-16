import { describe, expect, it } from 'vitest';
import { CARDS_SAISON_1, CARDS_SAISON_2 } from '../src/content/cards';
import { VALEUR, prixValide, vendable } from '../src/domain/marche';

const carte = (id: string) => CARDS_SAISON_2.find((c) => c.id === id)!;

describe('marché des transferts', () => {
  it('prix plafonné à la valeur de la carte', () => {
    const c = carte('s2-ceinture');
    expect(VALEUR[c.rarete]).toBe(10);
    expect(prixValide(c, 10)).toBe(true);
    expect(prixValide(c, 1)).toBe(true);
    expect(prixValide(c, 11)).toBe(false);
    expect(prixValide(c, 0)).toBe(false);
    expect(prixValide(carte('s2-mase'), 200)).toBe(true);
  });

  it('seuls les doublons de la Saison 2 se vendent, jamais Ulysse', () => {
    expect(vendable(carte('s2-ceinture'), 2)).toBe(true);
    expect(vendable(carte('s2-ceinture'), 1)).toBe(false);
    expect(vendable(carte('s2-ulysse-capitaine'), 3)).toBe(false);
    expect(vendable(CARDS_SAISON_1[0], 5)).toBe(false);
  });
});
