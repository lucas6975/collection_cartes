import { describe, expect, it } from 'vitest';
import { LIVRETS, estComplete, estJuste, quizDuLivret, score } from '../src/domain/accueilSecurite';
import { existsSync } from 'node:fs';
import { chapitresDuLivret, type Bloc } from '../src/domain/livretsAccueil';
import { ICONES } from '../src/components/accueil/Parcours';

describe('Accueil sécurité', () => {
  it('chaque livret a ses chapitres, ses pictos et ses images', () => {
    const icones = (b: Bloc): string[] =>
      b.k === 'cartes'
        ? b.items.map((c) => c.icone)
        : b.k === 'regle'
          ? [b.icone]
          : b.k === 'pas'
            ? b.colonnes.map((c) => c.icone)
            : b.k === 'bacs'
              ? b.autres.map((a) => a.icone)
              : [];
    for (const l of LIVRETS)
      for (const lg of l.langues) {
        const chs = chapitresDuLivret(l.id, lg);
        expect(chs.length).toBeGreaterThan(5);
        // Le dernier chapitre demande de s'engager avant le quiz.
        expect(chs.at(-1)!.blocs.some((b) => b.k === 'engagement')).toBe(true);
        expect(new Set(chs.map((c) => c.id)).size).toBe(chs.length);
        for (const c of chs) {
          expect(ICONES[c.icone], c.icone).toBeDefined();
          expect(existsSync(`public/${c.image}`), c.image).toBe(true);
          for (const b of c.blocs) {
            for (const i of icones(b)) expect(ICONES[i], `${c.id} ${i}`).toBeDefined();
            if (b.k === 'image') expect(existsSync(`public/${b.src}`), b.src).toBe(true);
            // Les vrais pictogrammes (ISO 7010) existent bien dans public/pictos.
            const pictos =
              b.k === 'cartes' ? b.items.map((x) => x.picto) : b.k === 'alerte' ? [b.picto] : [];
            for (const p of pictos)
              if (p)
                expect(existsSync(`public/pictos/${p.includes('.') ? p : `${p}.webp`}`), p).toBe(
                  true,
                );
            if (b.k === 'plan') expect(b.legende).toHaveLength(8);
          }
        }
      }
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
