import { describe, expect, it } from 'vitest';
import { queDesNouvelles as qdn } from '../src/domain/packs';
import { CARDS_SAISON_1 as CARDS, CARDS_SAISON_2 } from '../src/content/cards';
import {
  CARTES_PAR_PACK,
  PackIndisponible,
  carteADebloquer,
  PROBABILITES,
  PROBABILITES_GARANTIE,
  ouvrirPack,
  packDuJourOuvert,
  progressionVide,
  serie,
  tirerPack,
} from '../src/domain/packs';

const now = new Date(2026, 10, 9, 10, 0);
const RANG = { commune: 1, 'peu-commune': 2, rare: 3, epique: 4, legendaire: 5 } as const;

describe('tirage', () => {
  it('les tables de probabilités totalisent 100', () => {
    expect(Object.values(PROBABILITES).reduce((a, b) => a + b)).toBe(100);
    expect(Object.values(PROBABILITES_GARANTIE).reduce((a, b) => a + b)).toBe(100);
  });

  it('un pack contient 5 cartes, dont au moins une peu commune ou mieux', () => {
    for (let seed = 1; seed < 500; seed++) {
      const pack = tirerPack(CARDS, seed);
      expect(pack).toHaveLength(CARTES_PAR_PACK);
      expect(Math.max(...pack.map((c) => RANG[c.rarete]))).toBeGreaterThanOrEqual(2);
    }
  });

  it('est déterministe pour une même graine', () => {
    expect(tirerPack(CARDS, 42).map((c) => c.id)).toEqual(tirerPack(CARDS, 42).map((c) => c.id));
  });

  it('respecte approximativement les probabilités', () => {
    const counts: Record<string, number> = {};
    const N = 4000;
    for (let seed = 1; seed <= N; seed++) {
      // Les 4 premiers emplacements suivent la table normale.
      for (const c of tirerPack(CARDS, seed * 7919).slice(0, 4))
        counts[c.rarete] = (counts[c.rarete] ?? 0) + 1;
    }
    // Tri du pack : les 4 premières sont les moins rares, donc on vérifie seulement des bornes larges.
    expect(counts.commune / (N * 4)).toBeGreaterThan(0.4);
    expect((counts.legendaire ?? 0) / (N * 4)).toBeLessThan(0.07);
  });

  it('ne tire jamais Ulysse, qui se débloque autrement', () => {
    for (let seed = 1; seed < 3000; seed++)
      expect(tirerPack(CARDS, seed).some((c) => c.id === 'ulysse')).toBe(false);
  });
});

describe('pack du jour', () => {
  it('ne peut être ouvert qu’une fois par jour, et les packs bonus restent possibles', () => {
    const a = ouvrirPack(CARDS, progressionVide('u'), now);
    expect(packDuJourOuvert(a.progress, now)).toBe(true);
    expect(() => ouvrirPack(CARDS, a.progress, now)).toThrow(PackIndisponible);
    const b = ouvrirPack(CARDS, a.progress, now, true);
    expect(b.progress.packs).toHaveLength(2);
  });

  it('a un contenu fixe pour un joueur et un jour donnés', () => {
    const a = ouvrirPack(CARDS, progressionVide('u'), now);
    const b = ouvrirPack(CARDS, progressionVide('u'), new Date(2026, 10, 9, 18, 30));
    expect(a.cards.map((c) => c.id)).toEqual(b.cards.map((c) => c.id));
  });

  it('compte les doublons sans les ajouter deux fois à la collection', () => {
    let p = progressionVide('u');
    let exemplaires = 0;
    for (let d = 0; d < 20; d++) {
      p = ouvrirPack(CARDS, p, new Date(2026, 9, 1 + d, 9)).progress;
      exemplaires += CARTES_PAR_PACK;
    }
    expect(new Set(p.cards.map((c) => c.cardId)).size).toBe(p.cards.length);
    expect(p.cards.reduce((s, c) => s + c.count, 0)).toBe(exemplaires);
  });

  it('débloque Ulysse quand les 5 règles qui sauvent la vie sont réunies', () => {
    const lsr = CARDS.filter((c) => c.categorie === 'lsr').map((c) => c.id);
    expect(carteADebloquer(CARDS, new Set(lsr.slice(0, 4)))).toBeNull();
    expect(carteADebloquer(CARDS, new Set(lsr))?.id).toBe('ulysse');
    expect(carteADebloquer(CARDS, new Set([...lsr, 'ulysse']))).toBeNull();

    // Ouverture d'un pack : il manque une seule LSR, que le pack apporte.
    const manquante = lsr[4];
    const cartes = lsr.slice(0, 4).map((id) => ({ cardId: id, count: 1, firstAt: '' }));
    let d = 0;
    let res;
    do {
      const p = { ...progressionVide(`u${d}`), cards: cartes };
      res = ouvrirPack(CARDS, p, new Date(2026, 10, 9, 9));
      d++;
    } while (!res.cards.some((c) => c.id === manquante) && d < 5000);
    expect(res.debloquee?.id).toBe('ulysse');
    expect(res.progress.cards.some((c) => c.cardId === 'ulysse')).toBe(true);
  });

  it('calcule la série de jours consécutifs', () => {
    let p = progressionVide('u');
    for (const d of [5, 6, 7, 8]) p = ouvrirPack(CARDS, p, new Date(2026, 10, d, 9)).progress;
    expect(serie(p, now)).toBe(4); // jusqu'à hier (le 8), aujourd'hui pas encore ouvert
    p = ouvrirPack(CARDS, p, now).progress;
    expect(serie(p, now)).toBe(5);
    expect(serie(p, new Date(2026, 10, 12, 9))).toBe(0);
  });
});

describe('Jeudi fou', () => {
  it('ne concerne que les jeudis 19 et 26 novembre 2026', async () => {
    const { estJeudiFou } = await import('../src/domain/packs');
    expect(estJeudiFou(new Date(2026, 10, 19, 0, 1))).toBe(true);
    expect(estJeudiFou(new Date(2026, 10, 19, 23, 59))).toBe(true);
    expect(estJeudiFou(new Date(2026, 10, 18, 23, 59))).toBe(false);
    expect(estJeudiFou(new Date(2026, 10, 20, 0, 1))).toBe(false);
    expect(estJeudiFou(new Date(2026, 10, 26, 10))).toBe(true);
    expect(estJeudiFou(new Date(2026, 10, 27, 10))).toBe(false);
  });

  it('multiplie par 3 les chances de légendaire (tables à 100)', async () => {
    const m = await import('../src/domain/packs');
    const somme = (t: Record<string, number>) => Object.values(t).reduce((a, b) => a + b, 0);
    expect(somme(m.PROBABILITES_JEUDI_FOU)).toBe(100);
    expect(somme(m.PROBABILITES_GARANTIE_JEUDI_FOU)).toBe(100);
    expect(m.PROBABILITES_JEUDI_FOU.legendaire).toBe(3 * m.PROBABILITES.legendaire);
    expect(m.PROBABILITES_GARANTIE_JEUDI_FOU.legendaire).toBe(
      3 * m.PROBABILITES_GARANTIE.legendaire,
    );
  });

  it('donne beaucoup plus de packs avec une légendaire', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    const avec = (fou: boolean) => {
      let n = 0;
      for (let s = 1; s <= 4000; s++)
        if (tirerPack(CARDS, s * 2654435761, fou).some((c) => c.rarete === 'legendaire')) n++;
      return n / 4000;
    };
    const normal = avec(false);
    const fou = avec(true);
    expect(normal).toBeGreaterThan(0.15);
    expect(normal).toBeLessThan(0.27);
    expect(fou).toBeGreaterThan(0.45);
    expect(fou).toBeLessThan(0.6);
  });
});

describe('au moins une nouvelle carte par pack', () => {
  it('garantit une carte manquante quand le pack n’apporte rien de nouveau', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    // Il ne manque qu'une seule carte « rare » : chaque pack doit la contenir.
    const manquante = CARDS.find((c) => c.rarete === 'rare' && !c.deblocage)!;
    const possedees = new Set(CARDS.filter((c) => c.id !== manquante.id).map((c) => c.id));
    for (let s = 1; s <= 300; s++)
      expect(tirerPack(CARDS, s * 7919, false, possedees).map((c) => c.id)).toContain(manquante.id);
  });

  it('ne force jamais une légendaire', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    const leg = CARDS.find((c) => c.rarete === 'legendaire' && !c.deblocage)!;
    const possedees = new Set(CARDS.filter((c) => c.id !== leg.id).map((c) => c.id));
    let force = 0;
    for (let s = 1; s <= 300; s++)
      if (tirerPack(CARDS, s * 7919, false, possedees).some((c) => c.id === leg.id)) force++;
    expect(force).toBeLessThan(300 * 0.4);
  });

  it('ne change rien quand le pack a déjà une nouvelle carte', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    for (let s = 1; s <= 100; s++)
      expect(tirerPack(CARDS, s, false, new Set()).map((c) => c.id)).toEqual(
        tirerPack(CARDS, s).map((c) => c.id),
      );
  });
});

describe('coup de pouce collection', () => {
  it('aide un joueur à qui il ne manque que des légendaires', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    const { CARDS } = await import('../src/content/cards');
    const manquantes = CARDS.filter((c) => c.rarete === 'legendaire' && !c.deblocage).slice(0, 5);
    const possedees = new Set(CARDS.filter((c) => !manquantes.includes(c)).map((c) => c.id));
    let avecNouvelle = 0;
    for (let s = 1; s <= 2000; s++)
      if (tirerPack(CARDS, s * 7919, false, possedees).some((c) => !possedees.has(c.id)))
        avecNouvelle++;
    // Sans coup de pouce : ~11 % des packs ; avec : environ 1 sur 3 au moins.
    expect(avecNouvelle / 2000).toBeGreaterThan(0.33);
    expect(avecNouvelle / 2000).toBeLessThan(0.55);
  });
});

describe('boost Saison 2 : que des cartes nouvelles', () => {
  const pochette = CARDS.filter((c) => !c.deblocage);

  it('donne 5 cartes manquantes, toutes différentes', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    const possedees = new Set(pochette.slice(0, 10).map((c) => c.id));
    for (let s = 1; s <= 200; s++) {
      const ids = tirerPack(CARDS, s * 7919, false, possedees, true).map((c) => c.id);
      expect(ids).toHaveLength(5);
      expect(new Set(ids).size).toBe(5);
      for (const id of ids) expect(possedees.has(id)).toBe(false);
    }
  });

  it('donne toutes les cartes manquantes quand il en reste moins de 5, légendaires comprises', async () => {
    const { tirerPack } = await import('../src/domain/packs');
    const manquantes = [
      pochette.find((c) => c.rarete === 'legendaire')!,
      pochette.find((c) => c.rarete === 'commune')!,
    ];
    const possedees = new Set(pochette.filter((c) => !manquantes.includes(c)).map((c) => c.id));
    for (let s = 1; s <= 100; s++) {
      const ids = tirerPack(CARDS, s * 7919, false, possedees, true).map((c) => c.id);
      expect(ids).toHaveLength(5);
      for (const m of manquantes) expect(ids).toContain(m.id);
    }
  });

  it('est arrêté depuis le lancement de la Saison 2', () => {
    expect(qdn(new Date(2026, 11, 16, 9))).toBe(false);
  });

  it('ne concerne que la Saison 1 : en Saison 2, les packs redeviennent normaux', async () => {
    const { queDesNouvelles } = await import('../src/domain/packs');
    const jour = new Date(2026, 11, 20, 9);
    expect(queDesNouvelles(jour, 1)).toBe(true);
    expect(queDesNouvelles(jour, 2)).toBe(false);
    expect(queDesNouvelles(new Date(2026, 11, 11, 9), 1)).toBe(false);
  });
});

describe('Saison 2', () => {
  it('les packs ne donnent que des cartes de la Saison 2', async () => {
    const { CARDS_EN_COURS } = await import('../src/content/cards');
    const { ouvrirPack: ouvrir, progressionVide: vide } = await import('../src/domain/packs');
    const res = ouvrir(CARDS_EN_COURS, vide('s2'), new Date(2026, 11, 16, 9));
    expect(res.cards.every((c) => c.saison === 2)).toBe(true);
  });

  it('Ulysse Capitaine se débloque avec les 5 normes', async () => {
    const { carteADebloquer } = await import('../src/domain/packs');
    const normes = CARDS_SAISON_2.filter((c) => c.categorie === 'normes').map((c) => c.id);
    expect(normes).toHaveLength(5);
    expect(carteADebloquer(CARDS_SAISON_2, new Set(normes))?.id).toBe('s2-ulysse-capitaine');
    expect(carteADebloquer(CARDS_SAISON_2, new Set(normes.slice(1)))).toBeNull();
  });
});
