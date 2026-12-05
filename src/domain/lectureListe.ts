// Lecture « pro » d'une liste d'appel photographiée : à partir des mots lus par l'OCR (texte,
// position, confiance), on garde les colonnes Nom / Prénom, on corrige chaque ligne grâce aux
// personnes déjà connues (inscrits, présents des évacuations passées, SST) et aux prénoms
// courants, et on signale les lignes douteuses. Fonctions pures, testées sans navigateur.
import { distance, mots, proches, ressemblants, sansAccent } from './appel';
import { PRENOMS_COURANTS } from './prenoms';

export interface MotLu {
  texte: string;
  /** Bord gauche et droit du mot sur l'image (pixels). */
  x0: number;
  x1: number;
  /** Confiance de l'OCR, de 0 à 100. */
  conf: number;
}
export type LigneOcr = MotLu[];

export interface Personne {
  prenom: string;
  nom: string;
}

export type Statut = 'reconnu' | 'corrige' | 'lu' | 'douteux';

export interface NomLu {
  /** « NOM Prénom », prêt à comparer et à afficher. */
  nom: string;
  statut: Statut;
  /** Ce que la caméra a lu (pour montrer la correction). */
  lu: string;
}

export interface Colonnes {
  x0: number;
  x1: number;
  /** Limite entre la colonne Nom et la colonne Prénom, et laquelle est à gauche. */
  separation: number;
  nomAGauche: boolean;
}

const cle = (s: string) =>
  sansAccent(s)
    .toUpperCase()
    .replace(/[^A-Z]/g, '');

/** « dupont » → « DUPONT » ; « jean-marc » → « Jean-Marc ». */
export const formatNom = (s: string) => s.toUpperCase();
export const formatPrenom = (s: string) =>
  s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());

/**
 * Colonnes Nom et Prénom repérées grâce à la ligne d'en-tête (« Nom », « Prénom ») : on garde la
 * zone entre la colonne d'avant (Société, Badge, N°…) et celle d'après (Arrivée, Société…).
 */
export function colonnesNomPrenom(lignes: LigneOcr[]): Colonnes | null {
  for (const l of lignes) {
    const c = l.map((m) => cle(m.texte));
    const iNom = c.findIndex((x) => x === 'NOM' || x === 'NOMS');
    const iPre = c.findIndex((x) => x === 'PRENOM' || x === 'PRENOMS');
    if (iNom < 0 || iPre < 0) continue;
    const debut = Math.min(iNom, iPre);
    const fin = Math.max(iNom, iPre);
    const avant = debut > 0 ? l[debut - 1] : null;
    const apres = fin < l.length - 1 ? l[fin + 1] : null;
    const largeur = l[fin].x1 - l[debut].x0;
    return {
      x0: avant ? (avant.x1 + l[debut].x0) / 2 : l[debut].x0 - largeur,
      x1: apres ? (l[fin].x1 + apres.x0) / 2 : l[fin].x1 + largeur * 2,
      separation: (l[debut].x1 + l[fin].x0) / 2,
      nomAGauche: iNom < iPre,
    };
  }
  return null;
}

// ── Dictionnaires ──

export interface Dictionnaire {
  personnes: { p: Personne; mots: string[]; nom: string[] }[];
  /** Prénom sans accent en majuscules → prénom bien écrit. */
  prenoms: Map<string, string>;
}

export function dictionnaire(personnes: Personne[]): Dictionnaire {
  const prenoms = new Map<string, string>();
  // Si un prénom existe avec et sans accent (« Ines », « Inès »), on garde la version accentuée.
  const accents = (x: string) => x.length - sansAccent(x).length + (x === sansAccent(x) ? 0 : 1);
  const ajouter = (k: string, v: string) => {
    const deja = prenoms.get(k);
    if (!deja || accents(v) > accents(deja)) prenoms.set(k, v);
  };
  for (const p of PRENOMS_COURANTS) ajouter(cle(p), p);
  const vus = new Set<string>();
  const liste: Dictionnaire['personnes'] = [];
  for (const p of personnes) {
    const nom = mots(p.nom);
    const tous = [...nom, ...mots(p.prenom)];
    if (!nom.length || tous.length < 2) continue;
    const k = [...tous].sort().join(' ');
    if (vus.has(k)) continue;
    vus.add(k);
    liste.push({ p, mots: tous, nom });
    for (const [k, v] of mots(p.prenom).map(
      (m, i) => [m, p.prenom.split(/[\s]+/)[i] ?? m] as const,
    ))
      ajouter(k, formatPrenom(v));
  }
  return { personnes: liste, prenoms };
}

/** Prénom courant le plus proche d'un mot lu (null si aucun ne ressemble assez). */
function prenomProche(
  mot: string,
  prenoms: Map<string, string>,
): { prenom: string; exact: boolean } | null {
  const exact = prenoms.get(mot);
  if (exact) return { prenom: exact, exact: true };
  if (mot.length < 3) return null;
  let meilleur: { prenom: string; d: number } | null = null;
  let ex = false;
  for (const [k, v] of prenoms) {
    if (k[0] !== mot[0] || Math.abs(k.length - mot.length) > 1) continue;
    const d = distance(k, mot);
    const max = mot.length >= 6 ? 2 : 1;
    if (d > max && !(mot.length >= 4 && ressemblants(mot, k) && d <= Math.ceil(mot.length * 0.4)))
      continue;
    if (!meilleur || d < meilleur.d) {
      meilleur = { prenom: v, d };
      ex = false;
    } else if (d === meilleur.d && v !== meilleur.prenom) ex = true;
  }
  // Deux prénoms à égalité (« Mari » → Marie ? Mario ?) : on ne choisit pas.
  return meilleur && !ex ? { prenom: meilleur.prenom, exact: false } : null;
}

/** La personne connue qui correspond à ces mots lus, si une seule correspond clairement. */
function personneConnue(lus: string[], dico: Dictionnaire): { p: Personne; exact: boolean } | null {
  let meilleur: { p: Personne; score: number; exact: boolean } | null = null;
  let egalite = false;
  for (const c of dico.personnes) {
    const restants = [...lus];
    let score = 0;
    let exact = true;
    let ok = true;
    let solide = false;
    for (const m of c.mots) {
      let points = 0;
      let i = restants.findIndex((r) => r === m);
      if (i >= 0) points = 3;
      else {
        exact = false;
        i = restants.findIndex((r) => proches(m, r));
        if (i >= 0) points = 2;
        else {
          i = restants.findIndex((r) => ressemblants(m, r));
          if (i >= 0) points = 1;
        }
      }
      if (i < 0) {
        ok = false;
        break;
      }
      score += points;
      if (c.nom.includes(m) && points >= 2) solide = true;
      restants.splice(i, 1);
    }
    // Il faut tous les mots de la personne, et un nom de famille bien lu (pas seulement ressemblant).
    if (!ok || !solide) continue;
    if (!meilleur || score > meilleur.score) {
      meilleur = { p: c.p, score, exact };
      egalite = false;
    } else if (score === meilleur.score) egalite = true;
  }
  return meilleur && !egalite ? { p: meilleur.p, exact: meilleur.exact } : null;
}

/**
 * Transforme les lignes lues en noms propres : colonnes Nom / Prénom seulement (si repérées),
 * correction par les personnes connues puis par les prénoms courants, et niveau de confiance.
 */
export function lireNoms(
  lignes: LigneOcr[],
  dico: Dictionnaire,
  colonnes?: Colonnes | null,
): NomLu[] {
  const zone = colonnes === undefined ? colonnesNomPrenom(lignes) : colonnes;
  const resultat: NomLu[] = [];
  const vus = new Set<string>();
  for (const ligne of lignes) {
    const gardes = zone
      ? ligne.filter((m) => {
          const centre = (m.x0 + m.x1) / 2;
          return centre >= zone.x0 && centre <= zone.x1;
        })
      : ligne;
    // Mots utiles (lettres) et leur confiance.
    const utiles: { mot: string; conf: number }[] = [];
    for (const m of gardes) for (const x of mots(m.texte)) utiles.push({ mot: x, conf: m.conf });
    const m = utiles.map((u) => u.mot).slice(0, 8);
    // Ligne d'en-tête, bord de feuille, tache : on ignore.
    if (m.length < 2 || !m.some((x) => x.length >= 3)) continue;
    if (m.filter((x) => x.length <= 2).length * 2 >= m.length) continue;
    const lu = m.join(' ');
    const confiance = Math.min(...utiles.map((u) => u.conf));

    let nom: string;
    let statut: Statut;
    const connue = personneConnue(m, dico);
    if (connue) {
      nom = `${formatNom(connue.p.nom.trim())} ${formatPrenom(connue.p.prenom.trim())}`;
      statut = connue.exact ? 'reconnu' : 'corrige';
    } else if (zone) {
      // Inconnu, colonnes repérées : la colonne dit qui est le nom et qui est le prénom.
      const cote = (m: MotLu) => (m.x0 + m.x1) / 2 < zone.separation === zone.nomAGauche;
      const nomMots = gardes.filter(cote).flatMap((x) => mots(x.texte));
      const prenomMots = gardes.filter((x) => !cote(x)).flatMap((x) => mots(x.texte));
      let corrige = false;
      let inconnu = false;
      const prenoms = prenomMots.map((x) => {
        const p = prenomProche(x, dico.prenoms);
        if (!p) inconnu = true;
        else if (!p.exact) corrige = true;
        return p ? p.prenom : formatPrenom(x);
      });
      nom = [nomMots.join(' '), prenoms.join(' ')].filter(Boolean).join(' ');
      statut =
        !nomMots.length || !prenomMots.length
          ? 'douteux'
          : corrige
            ? 'corrige'
            : inconnu || confiance < 70
              ? 'douteux'
              : 'lu';
    } else {
      // Inconnu, sans colonnes : le prénom est en général le dernier mot (« NOM Prénom »).
      let iPrenom = -1;
      let prenom: { prenom: string; exact: boolean } | null = null;
      for (let i = m.length - 1; i >= 0; i--) {
        const p = prenomProche(m[i], dico.prenoms);
        if (p && (!prenom || (p.exact && !prenom.exact))) {
          prenom = p;
          iPrenom = i;
        }
        if (prenom?.exact) break;
      }
      if (prenom && m.length > 1) {
        const noms = m.filter((_, i) => i !== iPrenom);
        nom = `${noms.join(' ')} ${prenom.prenom}`;
        statut = !prenom.exact ? 'corrige' : confiance >= 70 ? 'lu' : 'douteux';
      } else {
        nom = lu;
        statut = 'douteux';
      }
    }
    const k = [...mots(nom)].sort().join(' ');
    if (vus.has(k)) continue;
    vus.add(k);
    resultat.push({ nom, statut, lu });
  }
  return resultat;
}
