import { describe, expect, it } from 'vitest';
import {
  LIVRETS,
  estComplete,
  estJuste,
  pagesDuLivret,
  quizDuLivret,
  score,
} from '../src/domain/accueilSecurite';
import { existsSync } from 'node:fs';

describe('Accueil sécurité', () => {
  it('chaque page de chaque livret existe', () => {
    for (const l of LIVRETS)
      for (const lg of l.langues)
        for (const p of pagesDuLivret(l.id, lg)) expect(existsSync(`public/${p}`), p).toBe(true);
  });

  it('les quiz ont des bonnes réponses valides', () => {
    for (const l of LIVRETS)
      for (const lg of l.langues) {
        const qs = quizDuLivret(l.id, lg);
        expect(qs.length).toBeGreaterThan(0);
        for (const q of qs) {
          if (q.type === 'tri') {
            expect(q.bonnes).toHaveLength(q.elements.length);
            q.bonnes.forEach((b) => expect(b).toBeLessThan(q.bacs.length));
          } else {
            expect(q.bonnes.length).toBeGreaterThan(0);
            q.bonnes.forEach((b) => expect(b).toBeLessThan(q.choix.length));
            if (q.type === 'unique') expect(q.bonnes).toHaveLength(1);
          }
        }
      }
  });

  it('une réponse multiple doit être exacte', () => {
    const q = quizDuLivret('transporteurs', 'fr')[1];
    expect(estJuste(q, [3, 0, 2])).toBe(true);
    expect(estJuste(q, [0, 2])).toBe(false);
    expect(estJuste(q, [0, 1, 2, 3])).toBe(false);
  });

  it('le tri doit être complet et juste', () => {
    const q = quizDuLivret('visiteurs', 'fr')[4];
    expect(estComplete(q, [0, 0, 1, 1])).toBe(false);
    expect(estComplete(q, [0, 0, 1, 1, 2])).toBe(true);
    expect(estJuste(q, [0, 0, 1, 1, 2])).toBe(true);
    expect(estJuste(q, [0, 1, 1, 1, 2])).toBe(false);
  });

  it('il faut 80 % pour réussir (5 sur 6 pour les transporteurs)', () => {
    const qs = quizDuLivret('transporteurs', 'en');
    const justes = qs.map((q) => (q.type === 'tri' ? q.bonnes : q.bonnes));
    expect(score(qs, justes)).toMatchObject({ justes: 6, reussi: true });
    expect(score(qs, [[0], ...justes.slice(1)])).toMatchObject({ justes: 5, reussi: true });
    expect(score(qs, [[0], [1], ...justes.slice(2)])).toMatchObject({ justes: 4, reussi: false });
  });
});
