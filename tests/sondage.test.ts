import { describe, expect, it } from 'vitest';
import { SONDAGE_ACTIF, sondageVisible, voteOuvert } from '../src/domain/sondage';

describe('sondage Saison 2', () => {
  it('le vote est ouvert du mercredi 9 décembre 18 h au jeudi 10 minuit (Paris)', () => {
    expect(SONDAGE_ACTIF).toBe(true);
    expect(voteOuvert(new Date('2026-12-09T16:59:00Z'))).toBe(false);
    expect(voteOuvert(new Date('2026-12-09T17:00:00Z'))).toBe(true);
    expect(voteOuvert(new Date('2026-12-10T22:59:00Z'))).toBe(true);
    expect(voteOuvert(new Date('2026-12-10T23:00:00Z'))).toBe(false);
  });

  it('les résultats restent visibles jusqu’à la fin du vendredi', () => {
    expect(sondageVisible(new Date('2026-12-11T10:00:00Z'))).toBe(true);
    expect(sondageVisible(new Date('2026-12-11T23:00:00Z'))).toBe(false);
  });
});
