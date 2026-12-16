// Règles des packs. Fonctions pures, testées. En production, le tirage est fait côté serveur
// (fonction open_daily_pack de supabase/migrations) pour qu'il ne puisse pas être manipulé.

import { SAISON_EN_COURS } from './saison';
import type { Card, PackOpening, Progress, Rarity } from './types';

export const CARTES_PAR_PACK = 5;

/** Probabilités de chaque rareté pour un emplacement normal (total = 100). */
export const PROBABILITES: Record<Rarity, number> = {
  commune: 52,
  'peu-commune': 27,
  rare: 12,
  epique: 5,
  legendaire: 4,
};

/** Le dernier emplacement garantit au moins une carte peu commune. */
export const PROBABILITES_GARANTIE: Record<Rarity, number> = {
  commune: 0,
  'peu-commune': 58,
  rare: 26,
  epique: 9,
  legendaire: 7,
};

/**
 * Jeudi fou (jeudi 19 novembre 2026 uniquement) : chances de carte légendaire ×3.
 * La part ajoutée est prise sur les cartes les plus courantes.
 */
export const JEUDIS_FOUS = ['2026-11-19', '2026-11-26'];
export const estJeudiFou = (now: Date) => JEUDIS_FOUS.includes(jourDe(now));

export const PROBABILITES_JEUDI_FOU: Record<Rarity, number> = {
  ...PROBABILITES,
  commune: PROBABILITES.commune - 2 * PROBABILITES.legendaire,
  legendaire: 3 * PROBABILITES.legendaire,
};
export const PROBABILITES_GARANTIE_JEUDI_FOU: Record<Rarity, number> = {
  ...PROBABILITES_GARANTIE,
  'peu-commune': PROBABILITES_GARANTIE['peu-commune'] - 2 * PROBABILITES_GARANTIE.legendaire,
  legendaire: 3 * PROBABILITES_GARANTIE.legendaire,
};

const ORDRE: Rarity[] = ['commune', 'peu-commune', 'rare', 'epique', 'legendaire'];

/**
 * Coup de pouce collection : à chaque pack, 1 chance sur 3 qu'une carte en double soit remplacée
 * par une carte qui manque encore (y compris légendaire). La carte est choisie selon les mêmes
 * proportions que les raretés : un débutant reçoit surtout des communes, un joueur à qui il ne
 * manque que des légendaires reçoit une légendaire.
 */
export const CHANCE_COUP_DE_POUCE = 1 / 3;

/**
 * Saison des cartes en cours (domain/saison.ts). Depuis la Saison 2, le boost ci-dessous est
 * arrêté et les packs sont redevenus normaux (doublons, coup de pouce…).
 */
export { SAISON_EN_COURS };

/**
 * Boost de fin de Saison 1 (uniquement) : à partir de ce jour et jusqu'au lancement de la
 * Saison 2, tant qu'il manque des cartes, chaque pack (du jour ou bonus) ne donne que des cartes
 * nouvelles, toutes différentes, légendaires comprises. Le tirage garde les proportions des
 * raretés : les communes manquantes sortent plus souvent. Quand il manque moins de 5 cartes, le
 * pack est complété par un tirage normal.
 */
export const DEBUT_QUE_DES_NOUVELLES = '2026-12-12';
export const queDesNouvelles = (now: Date, saison = SAISON_EN_COURS) =>
  saison === 1 && jourDe(now) >= DEBUT_QUE_DES_NOUVELLES;

/** Générateur pseudo-aléatoire déterministe : le même pack pour la même graine. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 2 ** 32;
  };
}

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Jour local (AAAA-MM-JJ) : le pack du jour change à minuit, heure du collaborateur. */
export const jourDe = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function tirerRarete(
  rand: () => number,
  table: Record<Rarity, number>,
  disponibles: Set<Rarity>,
): Rarity {
  const choix = ORDRE.filter((r) => disponibles.has(r) && table[r] > 0);
  const total = choix.reduce((s, r) => s + table[r], 0);
  let x = rand() * total;
  for (const r of choix) {
    x -= table[r];
    if (x < 0) return r;
  }
  return choix[choix.length - 1];
}

/** Tire les cartes d'un pack, triées de la plus commune à la plus rare (la meilleure à la fin). */
export function tirerPack(
  cards: Card[],
  seed: number,
  jeudiFou = false,
  /** Cartes déjà possédées : si le pack n'apporte rien de nouveau, une carte manquante est garantie. */
  possedees?: Set<string>,
  /** Boost Saison 2 : uniquement des cartes manquantes, tant qu'il en reste. */
  nouvellesSeulement = false,
): Card[] {
  const rand = rng(seed);
  const parRarete = new Map<Rarity, Card[]>();
  // Les cartes à débloquer (Ulysse) ne sortent jamais d'un pack.
  for (const c of cards.filter((x) => !x.deblocage))
    parRarete.set(c.rarete, [...(parRarete.get(c.rarete) ?? []), c]);
  const disponibles = new Set(parRarete.keys());
  const tirage: Card[] = [];
  for (let i = 0; i < CARTES_PAR_PACK; i++) {
    const derniere = i === CARTES_PAR_PACK - 1;
    const table = jeudiFou
      ? derniere
        ? PROBABILITES_GARANTIE_JEUDI_FOU
        : PROBABILITES_JEUDI_FOU
      : derniere
        ? PROBABILITES_GARANTIE
        : PROBABILITES;
    const rarete = tirerRarete(rand, table, disponibles);
    // Évite les doublons à l'intérieur d'un même pack quand c'est possible.
    const pool = parRarete.get(rarete)!;
    const libres = pool.filter((c) => !tirage.includes(c));
    const source = libres.length ? libres : pool;
    tirage.push(source[Math.floor(rand() * source.length)]);
  }
  // Au moins une nouvelle carte par pack, tant qu'il en manque (hors légendaires, qui restent rares).
  if (possedees && !tirage.some((c) => !possedees.has(c.id))) {
    const manquantes = cards.filter(
      (c) => !c.deblocage && c.rarete !== 'legendaire' && !possedees.has(c.id),
    );
    if (manquantes.length) {
      // Remplace la carte la plus courante du pack.
      const i = tirage.reduce(
        (m, c, k) => (ORDRE.indexOf(c.rarete) < ORDRE.indexOf(tirage[m].rarete) ? k : m),
        0,
      );
      tirage[i] = manquantes[Math.floor(rand() * manquantes.length)];
    }
  }
  if (possedees && nouvellesSeulement) {
    const manquantes = cards.filter((x) => !x.deblocage && !possedees.has(x.id));
    if (manquantes.length) {
      // Tirage sans remise, pondéré par la rareté.
      const choisies: Card[] = [];
      while (choisies.length < CARTES_PAR_PACK && manquantes.length) {
        const total = manquantes.reduce((t, x) => t + PROBABILITES[x.rarete], 0);
        let x = rand() * total;
        let k = manquantes.findIndex((m) => (x -= PROBABILITES[m.rarete]) < 0);
        if (k < 0) k = manquantes.length - 1;
        choisies.push(manquantes.splice(k, 1)[0]);
      }
      // Moins de 5 cartes manquantes : le reste du pack vient du tirage normal.
      const complement = tirage.filter((x) => !choisies.includes(x));
      const pack = [...choisies, ...complement].slice(0, CARTES_PAR_PACK);
      return pack.sort((a, b) => ORDRE.indexOf(a.rarete) - ORDRE.indexOf(b.rarete));
    }
  }
  if (possedees && rand() < CHANCE_COUP_DE_POUCE) {
    const manquantes = cards.filter(
      (c) => !c.deblocage && !possedees.has(c.id) && !tirage.includes(c),
    );
    // Carte en double à remplacer : déjà possédée ou présente deux fois dans le pack (la plus courante).
    const doublons = tirage
      .map((_, k) => k)
      .filter((k) => possedees.has(tirage[k].id) || tirage.indexOf(tirage[k]) !== k);
    if (manquantes.length && doublons.length) {
      const total = manquantes.reduce((t, c) => t + PROBABILITES[c.rarete], 0);
      let x = rand() * total;
      const choisie =
        manquantes.find((c) => (x -= PROBABILITES[c.rarete]) < 0) ??
        manquantes[manquantes.length - 1];
      const i = doublons.reduce((m, k) =>
        ORDRE.indexOf(tirage[k].rarete) < ORDRE.indexOf(tirage[m].rarete) ? k : m,
      );
      tirage[i] = choisie;
    }
  }
  return tirage.sort((a, b) => ORDRE.indexOf(a.rarete) - ORDRE.indexOf(b.rarete));
}

export const packDuJourOuvert = (p: Progress, now: Date) =>
  p.packs.some((x) => !x.bonus && x.jour === jourDe(now));

export class PackIndisponible extends Error {}

export interface PackResult {
  progress: Progress;
  cards: Card[];
  /** Pour chaque carte du pack : vrai si elle est nouvelle dans la collection. */
  nouvelles: boolean[];
  /** Carte secrète débloquée grâce à ce pack (Ulysse, quand les 5 LSR sont réunies). */
  debloquee: Card | null;
}

/**
 * Les cartes Ulysse se débloquent dès que leur série est complète : les 5 règles qui sauvent la
 * vie (Saison 1) ou les 5 normes de la Team (Saison 2).
 */
export function carteADebloquer(cards: Card[], possedees: Set<string>): Card | null {
  for (const secrete of cards.filter((c) => c.deblocage)) {
    if (possedees.has(secrete.id)) continue;
    const serie = cards.filter(
      (c) => c.categorie === (secrete.deblocage === 'toutes-les-normes' ? 'normes' : 'lsr'),
    );
    if (serie.length && serie.every((c) => possedees.has(c.id))) return secrete;
  }
  return null;
}

/**
 * Ouvre un pack et ajoute ses cartes à la collection. Le pack du jour est unique par jour ;
 * sa graine dépend du joueur et de la date, donc recharger la page ne change pas son contenu.
 */
export function ouvrirPack(
  cards: Card[],
  progress: Progress,
  now: Date,
  bonus = false,
): PackResult {
  if (!bonus && packDuJourOuvert(progress, now)) {
    throw new PackIndisponible('Le pack du jour a déjà été ouvert.');
  }
  const jour = jourDe(now);
  const n = progress.packs.length;
  const seed = hash(`${progress.userId}|${jour}|${bonus ? `bonus-${n}` : 'jour'}`);
  const tirage = tirerPack(
    cards,
    seed,
    estJeudiFou(now),
    new Set(progress.cards.map((c) => c.cardId)),
    queDesNouvelles(now),
  );

  const owned = new Map(progress.cards.map((c) => [c.cardId, { ...c }]));
  const at = now.toISOString();
  const nouvelles = tirage.map((c) => {
    const o = owned.get(c.id);
    if (o) {
      o.count++;
      return false;
    }
    owned.set(c.id, { cardId: c.id, count: 1, firstAt: at });
    return true;
  });
  const debloquee = carteADebloquer(cards, new Set(owned.keys()));
  if (debloquee) owned.set(debloquee.id, { cardId: debloquee.id, count: 1, firstAt: at });
  const pack: PackOpening = { jour, at, cardIds: tirage.map((c) => c.id), bonus };
  return {
    progress: { ...progress, cards: [...owned.values()], packs: [...progress.packs, pack] },
    cards: tirage,
    nouvelles,
    debloquee,
  };
}

/** Nombre de jours consécutifs (jusqu'à aujourd'hui ou hier) où le pack du jour a été ouvert. */
export function serie(p: Progress, now: Date): number {
  const jours = new Set(p.packs.filter((x) => !x.bonus).map((x) => x.jour));
  const d = new Date(now);
  if (!jours.has(jourDe(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (jours.has(jourDe(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const progressionVide = (userId: string): Progress => ({ userId, cards: [], packs: [] });
