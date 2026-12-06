import { describe, expect, it } from 'vitest';
import { SONDAGE_ACTIF, sondageVisible, voteOuvert } from '../src/domain/sondage';

describe('sondage Saison 2', () => {
  it('ne s’ouvre pas tant qu’il est désactivé, même le jour du vote', () => {
    const lundi = new Date('2026-12-07T09:00:00Z');
    expect(voteOuvert(lundi)).toBe(SONDAGE_ACTIF);
    expect(sondageVisible(lundi)).toBe(SONDAGE_ACTIF);
    expect(SONDAGE_ACTIF).toBe(false);
  });
});
