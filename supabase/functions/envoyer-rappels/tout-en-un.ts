// FICHIER UNIQUE à coller dans Supabase › Edge Functions › envoyer-rappels › index.ts
// (généré par scripts/fonction-tout-en-un.mjs, ne pas modifier à la main)

// Fonction Supabase « envoyer-rappels » : envoie le rappel du moment à tous les abonnés.
//
// Appelée par une tâche programmée (supabase/maj-coalition-et-rappels.sql) à 7 h 30 et 8 h 30 (heure de Paris).
// Elle n'envoie rien en dehors des créneaux prévus et jamais deux fois le même rappel le même
// jour : l'appeler en trop est donc sans effet.
//
// Secrets à définir dans Supabase (Edge Functions › Secrets) : VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY
// et, pour le mode essai, CLE_ESSAI.
// SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont fournis automatiquement par Supabase.

import webpush from 'npm:web-push@3.6.7';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.45.4';

// ───────────── Choix du rappel selon l’heure de Paris ─────────────

// Choix du rappel à envoyer selon l'heure de Paris. Fonction pure, testée (tests/rappels.test.ts).

export interface MomentParis {
  annee: number;
  mois: number; // 1 à 12
  jour: number;
  heure: number;
  minute: number;
  /** 0 = dimanche … 6 = samedi */
  jourSemaine: number;
}

export interface Rappel {
  /** Colonne de rappels_abonnes : seuls les abonnés à ce rappel le reçoivent. */
  type: 'pack' | 'avent';
  title: string;
  body: string;
  /** Page ouverte par un appui sur la notification (relative au site). */
  url: string;
  tag: string;
}

const minutes = (m: MomentParis) => m.heure * 60 + m.minute;

/** Compte à rebours avant l'ouverture du calendrier (J-7 à J-1), le matin à 7 h 30. */
const COMPTE_A_REBOURS: Record<number, [string, string]> = {
  7: [
    '⏳ J-7 avant le calendrier de l’Avent !',
    'Dans 7 jours, la 1re case s’ouvre. Inscris-toi au tirage au sort dans l’onglet Calendrier 🎁',
  ],
  6: [
    '🎄 J-6 : Ulysse prépare les cases…',
    'Plus que 6 jours avant le premier défi sécurité. Prêt(e) pour l’aventure ?',
  ],
  5: [
    '🎁 J-5 : des goodies à gagner !',
    'Chaque jour de décembre, un tirage au sort. Pense à t’inscrire dans le Calendrier !',
  ],
  4: [
    '🔥 J-4 : ça chauffe !',
    'Plus que 4 jours ! En attendant, ouvre ton pack du jour et complète ta collection.',
  ],
  3: [
    '🎅 J-3 : bientôt l’ouverture !',
    'Plus que 3 jours avant la 1re case du calendrier de l’Avent.',
  ],
  2: ['✨ J-2 : on y est presque !', 'Après-demain, la 1re case du calendrier de l’Avent s’ouvre.'],
  1: [
    '⏰ J-1 : c’est demain !',
    'Demain matin, la 1re case du calendrier de l’Avent s’ouvre. Rendez-vous à 7 h 30 !',
  ],
};

/** Nombre de jours avant le 1er décembre de la même année (négatif après). */
export function joursAvantAvent(m: MomentParis): number {
  return Math.round(
    (Date.UTC(m.annee, 11, 1) - Date.UTC(m.annee, m.mois - 1, m.jour)) / 86_400_000,
  );
}

/** Notification du compte à rebours pour J-n (n de 1 à 7). */
export function rappelCompteARebours(n: number): Rappel | null {
  const t = COMPTE_A_REBOURS[n];
  if (!t) return null;
  return { type: 'avent', title: t[0], body: t[1], url: './#/avent', tag: `compte-${n}` };
}

/** Notification de la case du jour (du 1er au 24 décembre). */
export function rappelCase(jour: number): Rappel {
  if (jour === 17) {
    return {
      type: 'avent',
      title: '🎬 Jour 17 : scène choc à IMECA',
      body: 'Pas de jeu aujourd’hui : place à une situation réelle. Ouvre la case du jour !',
      url: './#/avent/17',
      tag: `avent-${jour}`,
    };
  }
  return {
    type: 'avent',
    title: `🎄 La case du ${jour === 1 ? '1er' : jour} décembre est ouverte !`,
    body: 'Ton défi sécurité du jour t’attend dans le calendrier de l’Avent.',
    url: `./#/avent/${jour}`,
    tag: `avent-${jour}`,
  };
}

/**
 * Compte à rebours : de J-7 à J-1 avant le 1er décembre, de 7 h 30 à 8 h 29, en semaine.
 * Case du calendrier : de 7 h 30 à 8 h 29, du 1er au 24 décembre, en semaine.
 * Pack du jour : de 8 h 30 à 9 h 29, en semaine.
 * Les fenêtres d'une heure absorbent le changement d'heure été/hiver de la tâche programmée.
 */
export function choisirRappel(m: MomentParis): Rappel | null {
  if (m.jourSemaine === 0 || m.jourSemaine === 6) return null;
  const t = minutes(m);
  if (t >= 7 * 60 + 30 && t < 8 * 60 + 30) {
    if (m.mois === 11) return rappelCompteARebours(joursAvantAvent(m));
    if (m.mois !== 12 || m.jour > 24) return null;
    return rappelCase(m.jour);
  }
  if (t >= 8 * 60 + 30 && t < 9 * 60 + 30) {
    // Roue de Secours (23 novembre 2026 uniquement).
    if (m.annee === 2026 && m.mois === 11 && m.jour === 23)
      return {
        type: 'pack',
        title: '🌀 Ulysse ne tourne plus rond !',
        body: 'La Roue de Secours est ouverte : 1 tour gratuit, 0 perdant… et peut-être Ulysse en Or 👑. Aujourd’hui seulement !',
        url: './',
        tag: 'pack',
      };
    // Jeudis fous (19 et 26 novembre 2026) : chances de légendaire ×3.
    if (m.annee === 2026 && m.mois === 11 && m.jour === 26)
      return {
        type: 'pack',
        title: '⚡ Le JEUDI FOU est de retour !',
        body: 'Vous en redemandiez, les stats l’ont prouvé : on vous le remet ! Légendaires ×3 aujourd’hui seulement 🃏',
        url: './#/cartes',
        tag: 'pack',
      };
    if (m.annee === 2026 && m.mois === 11 && m.jour === 19)
      return {
        type: 'pack',
        title: '⚡ C’est le JEUDI FOU !',
        body: 'Aujourd’hui seulement, tes chances d’avoir une carte légendaire sont ×3. Ouvre vite ton pack ! 🃏',
        url: './#/cartes',
        tag: 'pack',
      };
    return {
      type: 'pack',
      title: '🃏 Ton pack du jour est disponible !',
      body: '5 nouvelles cartes sécurité t’attendent. Qui aura une légendaire ?',
      url: './#/cartes',
      tag: 'pack',
    };
  }
  return null;
}

/** Pour le test de l'administrateur : les notifications des événements (roue, Jeudi fou). */
export function rappelsEvenements(): Rappel[] {
  const a = (jour: number) =>
    choisirRappel({ annee: 2026, mois: 11, jour, heure: 8, minute: 30, jourSemaine: 1 })!;
  return [a(23), a(26)];
}

/**
 * Faut-il prévenir maintenant la personne tirée au sort pour ce jour de décembre ?
 * En décembre : le jour même (ou après, en rattrapage), jamais en avance.
 * Hors décembre (essais de l'administrateur) : tout de suite.
 */
export function gagnantAPrevenir(jour: number, m: MomentParis): boolean {
  if (m.mois !== 12) return true;
  return jour <= m.jour;
}

/** Notification envoyée à la personne tirée au sort. */
export function messageGagnant(jour: number) {
  return {
    title: '🎁 Tu as été tiré(e) au sort !',
    body: `C’est toi le gagnant du ${jour === 1 ? '1er' : jour} décembre ! Réussis le défi du jour pour remporter ton cadeau.`,
    url: `./#/avent/${jour}`,
    tag: `gagnant-${jour}`,
  };
}

/** Pour l'administrateur : une nouvelle personne vient de s'inscrire (rang = nombre d'inscrits). */
export function messageInscrit(prenom: string, nom: string, rang: number) {
  return {
    title: `🎉 Nouvel inscrit : ${prenom} ${nom}`.slice(0, 120),
    body: `C’est le ${rang === 1 ? '1er' : `${rang}ᵉ`} membre de la Team Ulysse !`,
    url: './#/admin',
    tag: `inscrit-${rang}`,
  };
}

/** Heure de Paris, quelle que soit l'heure du serveur. */
export function momentParis(date: Date): MomentParis {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      weekday: 'short',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const jours = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    annee: Number(parts.year),
    mois: Number(parts.month),
    jour: Number(parts.day),
    heure: Number(parts.hour),
    minute: Number(parts.minute),
    jourSemaine: jours.indexOf(parts.weekday),
  };
}

const RAPPEL_ESSAI: Rappel = {
  type: 'pack',
  title: '✅ Les rappels Team Ulysse fonctionnent !',
  body: 'Ceci est une notification d’essai. Touche-la pour ouvrir l’appli.',
  url: './',
  tag: 'essai',
};

const SITE = 'https://lucas6975.github.io/collection_cartes/';

webpush.setVapidDetails(
  SITE,
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
);

// L'appli de l'administrateur appelle aussi cette fonction (test des notifications).
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const repondre = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });

interface Abonne {
  endpoint: string;
  p256dh: string;
  auth: string;
}

// deno-lint-ignore no-explicit-any
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Base = SupabaseClient<any, 'public', any>;

/** Envoie un message à des téléphones ; oublie ceux qui n'existent plus. */
async function envoyerA(db: Base, abonnes: Abonne[], message: string, ttl = 4 * 3600) {
  let envoyes = 0;
  const expires: string[] = [];
  for (let i = 0; i < abonnes.length; i += 50) {
    const lot = abonnes.slice(i, i + 50);
    const res = await Promise.allSettled(
      lot.map((a) =>
        webpush.sendNotification(
          { endpoint: a.endpoint, keys: { p256dh: a.p256dh, auth: a.auth } },
          message,
          { TTL: ttl, urgency: ttl < 3600 ? 'high' : 'normal' },
        ),
      ),
    );
    res.forEach((r, k) => {
      if (r.status === 'fulfilled') envoyes++;
      else {
        const code = (r.reason as { statusCode?: number })?.statusCode;
        // Téléphone désinscrit ou appli supprimée : on oublie cet abonnement.
        if (code === 404 || code === 410) expires.push(lot[k].endpoint);
      }
    });
  }
  if (expires.length) await db.from('rappels_abonnes').delete().in('endpoint', expires);
  return { envoyes, expires: expires.length };
}

/**
 * Prévient les personnes tirées au sort (table notifs_gagnants, remplie à chaque tirage :
 * supabase/maj-gagnant-et-resultats.sql). En décembre, le message part le jour même du tirage
 * (jamais en avance) ; il est envoyé sur tous les téléphones de la personne.
 */
async function prevenirGagnants(db: Base, m: MomentParis) {
  const { data: dus, error } = await db
    .from('notifs_gagnants')
    .select('jour, participant_id')
    .is('envoye_le', null);
  if (error || !dus) return 0;
  let total = 0;
  for (const d of dus as { jour: number; participant_id: string }[]) {
    if (!gagnantAPrevenir(d.jour, m)) continue;
    const { data: abonnes } = await db
      .from('rappels_abonnes')
      .select('endpoint, p256dh, auth')
      .eq('participant_id', d.participant_id);
    const { envoyes } = await envoyerA(
      db,
      (abonnes ?? []) as Abonne[],
      JSON.stringify(messageGagnant(d.jour)),
    );
    total += envoyes;
    // Envoyé, ou journée passée sans téléphone joignable : on n'essaie plus.
    if (envoyes > 0 || (m.mois === 12 && d.jour < m.jour))
      await db
        .from('notifs_gagnants')
        .update({ envoye_le: new Date().toISOString() })
        .eq('jour', d.jour);
  }
  return total;
}

/** Téléphones de l'administrateur qui veulent être prévenus des nouvelles inscriptions. */
async function telephonesAdmin(db: Base): Promise<Abonne[]> {
  const { data: alertes } = await db.from('admin_alertes').select('endpoint');
  const endpoints = ((alertes ?? []) as { endpoint: string }[]).map((a) => a.endpoint);
  if (!endpoints.length) return [];
  const { data } = await db
    .from('rappels_abonnes')
    .select('endpoint, p256dh, auth')
    .in('endpoint', endpoints);
  return (data ?? []) as Abonne[];
}

/**
 * Prévient l'administrateur de chaque nouvelle inscription (table notifs_inscrits, remplie à
 * chaque inscription : supabase/maj-notif-inscrits.sql).
 */
async function prevenirInscrits(db: Base) {
  const { data: dus, error } = await db
    .from('notifs_inscrits')
    .select('participant_id')
    .is('envoye_le', null);
  if (error || !dus?.length) return 0;
  const admin = await telephonesAdmin(db);
  let total = 0;
  for (const d of dus as { participant_id: string }[]) {
    const { data: p } = await db
      .from('participants')
      .select('prenom, nom, inscrit_le')
      .eq('id', d.participant_id)
      .maybeSingle();
    if (p && admin.length) {
      const { count } = await db
        .from('participants')
        .select('id', { count: 'exact', head: true })
        .lte('inscrit_le', p.inscrit_le);
      const msg = messageInscrit(p.prenom, p.nom, count ?? 1);
      total += (await envoyerA(db, admin, JSON.stringify(msg))).envoyes;
    }
    // Envoyé, ou personne à prévenir : on ne le garde pas en attente.
    await db
      .from('notifs_inscrits')
      .update({ envoye_le: new Date().toISOString() })
      .eq('participant_id', d.participant_id);
  }
  return total;
}

/** Téléphones des destinataires (remontees_destinataires) et de l'administrateur, sans doublon. */
async function telephonesDestinataires(db: Base): Promise<Abonne[]> {
  const { data: dest } = await db.from('remontees_destinataires').select('participant_id');
  const ids = ((dest ?? []) as { participant_id: string }[]).map((d) => d.participant_id);
  const parNom = ids.length
    ? (((
        await db.from('rappels_abonnes').select('endpoint, p256dh, auth').in('participant_id', ids)
      ).data ?? []) as Abonne[])
    : [];
  const vus = new Set<string>();
  return [...parNom, ...(await telephonesAdmin(db))].filter(
    (a) => !vus.has(a.endpoint) && vus.add(a.endpoint),
  );
}

/**
 * Prévient les destinataires de chaque remontée de situation à risque (table remontees,
 * supabase/maj-remontees.sql) : les inscrits listés dans remontees_destinataires, plus les
 * téléphones de l'administrateur.
 */
async function prevenirRemontees(db: Base) {
  const { data: dues, error } = await db
    .from('remontees')
    .select('id, prenom, nom, type, lieu, description, gravite')
    .is('envoye_le', null);
  if (error || !dues?.length) return 0;
  const telephones = await telephonesDestinataires(db);
  let total = 0;
  for (const r of dues as {
    id: string;
    prenom: string;
    nom: string;
    type: string;
    lieu: string;
    description: string;
    gravite: string;
  }[]) {
    const msg = {
      title: `⚠️ ${r.gravite === 'Grave' ? '[GRAVE] ' : ''}${r.type} · ${r.lieu}`.slice(0, 120),
      body: `${r.prenom} ${r.nom} : ${r.description}`.slice(0, 240),
      url: './#/remontees',
      tag: `remontee-${r.id}`,
    };
    if (telephones.length) total += (await envoyerA(db, telephones, JSON.stringify(msg))).envoyes;
    await db.from('remontees').update({ envoye_le: new Date().toISOString() }).eq('id', r.id);
  }
  return total;
}

/** Tous les téléphones abonnés aux rappels (vraie évacuation). */
async function tousLesTelephones(db: Base): Promise<Abonne[]> {
  const tous: Abonne[] = [];
  for (let de = 0; ; de += 1000) {
    const { data } = await db
      .from('rappels_abonnes')
      .select('endpoint, p256dh, auth')
      .range(de, de + 999);
    tous.push(...((data ?? []) as Abonne[]));
    if (!data || data.length < 1000) break;
  }
  return tous;
}

/**
 * Alerte évacuation (table evacuations, supabase/maj-evacuation-alerte.sql), envoyée une seule
 * fois au lancement : à tous les abonnés pour une vraie évacuation, seulement à Lucas, Vincent et
 * à l'administrateur pour une évacuation test.
 */
async function prevenirEvacuation(db: Base) {
  const { data: dues, error } = await db
    .from('evacuations')
    .select('id, test, debut')
    .is('notif_envoyee_le', null)
    .is('fin', null);
  if (error || !dues?.length) return 0;
  let total = 0;
  for (const e of dues as { id: string; test: boolean; debut: string }[]) {
    // Marquée d'abord : l'alerte ne part jamais deux fois.
    await db
      .from('evacuations')
      .update({ notif_envoyee_le: new Date().toISOString() })
      .eq('id', e.id);
    if (Date.now() - Date.parse(e.debut) > 3600_000) continue;
    const destinataires = await telephonesDestinataires(db);
    const vus = new Set<string>();
    const telephones = (
      e.test ? destinataires : [...destinataires, ...(await tousLesTelephones(db))]
    ).filter((a) => !vus.has(a.endpoint) && vus.add(a.endpoint));
    const msg = {
      title: e.test ? '🧪 TEST · Évacuation incendie' : '🚨 ÉVACUATION EN COURS',
      body: e.test
        ? 'Exercice (Lucas et Vincent seulement) : touche ici pour te déclarer présent(e).'
        : 'Rejoins le point de rassemblement et déclare-toi présent(e). Touche ici.',
      url: './#/rassemblement',
      tag: `evacuation-${e.id}`,
      urgent: true,
    };
    // Valable 15 min : un téléphone rallumé des heures après ne reçoit pas une alerte périmée.
    total += (await envoyerA(db, telephones, JSON.stringify(msg), 15 * 60)).envoyes;
  }
  return total;
}

/**
 * Annonces à tous les téléphones abonnés (table annonces_push, supabase/maj-annonces-push.sql),
 * par exemple le lancement de la Saison 2. Chaque annonce n'est envoyée qu'une fois.
 */
async function prevenirAnnonces(db: Base) {
  const { data: dues, error } = await db
    .from('annonces_push')
    .select('id, titre, texte, url')
    .is('envoye_le', null);
  if (error || !dues?.length) return 0;
  let total = 0;
  for (const a of dues as { id: string; titre: string; texte: string; url: string }[]) {
    // Marquée d'abord : l'annonce ne part jamais deux fois.
    await db.from('annonces_push').update({ envoye_le: new Date().toISOString() }).eq('id', a.id);
    const msg = {
      title: a.titre.slice(0, 120),
      body: a.texte.slice(0, 240),
      url: a.url || './',
      tag: `annonce-${a.id}`,
    };
    const { envoyes } = await envoyerA(
      db,
      await tousLesTelephones(db),
      JSON.stringify(msg),
      12 * 3600,
    );
    await db.from('annonces_push').update({ envoyes }).eq('id', a.id);
    total += envoyes;
  }
  return total;
}

const NIVEAUX_EPS = ['', 'Réactif', 'Dépendant', 'Indépendant', 'Interdépendant'];

/**
 * Prévient les destinataires (Lucas, Vincent) et l'administrateur de chaque EPS enregistrée
 * dans l'appli (table eps, supabase/maj-eps-notif.sql).
 */
async function prevenirEps(db: Base) {
  const { data: dues, error } = await db
    .from('eps')
    .select('id, interviewe, interviewer, niveau, score')
    .is('envoye_le', null);
  if (error || !dues?.length) return 0;
  const telephones = await telephonesDestinataires(db);
  let total = 0;
  for (const e of dues as {
    id: string;
    interviewe: string;
    interviewer: string;
    niveau: number | null;
    score: number | null;
  }[]) {
    const niveau = e.niveau ? NIVEAUX_EPS[e.niveau] : '';
    const score =
      e.score === null ? '' : ` (${String(Number(e.score).toFixed(2)).replace('.', ',')}/4)`;
    const msg = {
      title: `🗣️ Nouvelle EPS : ${e.interviewe}`.slice(0, 120),
      body: `Faite par ${e.interviewer}${niveau ? ` · ${niveau}${score}` : ''}`.slice(0, 240),
      url: './#/securite?vue=eps',
      tag: `eps-${e.id}`,
    };
    if (telephones.length) total += (await envoyerA(db, telephones, JSON.stringify(msg))).envoyes;
    await db.from('eps').update({ envoye_le: new Date().toISOString() }).eq('id', e.id);
  }
  return total;
}

/**
 * Rappels des visites sécurité (supabase/maj-visites-securite.sql) : la veille (appel de
 * l'après-midi) et le matin du jour J, uniquement sur les téléphones des personnes inscrites
 * à la visite (et reliées à l'appli). Chaque inscription n'est prévenue qu'une fois par rappel.
 */
async function prevenirVisites(db: Base, m: MomentParis) {
  const iso = (decalage: number) =>
    new Date(Date.UTC(m.annee, m.mois - 1, m.jour + decalage)).toISOString().slice(0, 10);
  const passes: {
    date: string;
    colonne: 'rappel_veille_le' | 'rappel_jour_le';
    veille: boolean;
  }[] = [];
  if (m.heure >= 12) passes.push({ date: iso(1), colonne: 'rappel_veille_le', veille: true });
  if (m.heure >= 6 && m.heure < 13)
    passes.push({ date: iso(0), colonne: 'rappel_jour_le', veille: false });
  let total = 0;
  for (const p of passes) {
    const { data: visite } = await db
      .from('visites_securite')
      .select('id, horaire, zones')
      .eq('date_visite', p.date)
      .maybeSingle();
    if (!visite) continue;
    const { data: inscrits } = await db
      .from('visite_secu_inscriptions')
      .select('id, participant_id')
      .eq('visite_id', visite.id)
      .is(p.colonne, null);
    if (!inscrits?.length) continue;
    const zones = ((visite.zones ?? []) as { zones: string }[]).map((z) => z.zones).join(' · ');
    const msg = JSON.stringify({
      title: p.veille ? '🦺 Visite sécurité demain' : '🦺 Visite sécurité aujourd’hui',
      body: `${visite.horaire} · RDV guichet magasin PDR · Gilet, chaussures de sécurité, bouchons d’oreille.${zones ? ` Zones : ${zones}` : ''}`.slice(
        0,
        240,
      ),
      url: './#/securite/visites',
      tag: `visite-${p.date}-${p.veille ? 'veille' : 'jour'}`,
    });
    const personnes = [
      ...new Set(
        (inscrits as { participant_id: string | null }[])
          .map((i) => i.participant_id)
          .filter((x): x is string => Boolean(x)),
      ),
    ];
    if (personnes.length) {
      const { data: abonnes } = await db
        .from('rappels_abonnes')
        .select('endpoint, p256dh, auth')
        .in('participant_id', personnes);
      if (abonnes?.length) total += (await envoyerA(db, abonnes as Abonne[], msg)).envoyes;
    }
    await db
      .from('visite_secu_inscriptions')
      .update({ [p.colonne]: new Date().toISOString() })
      .in(
        'id',
        (inscrits as { id: string }[]).map((i) => i.id),
      );
  }
  return total;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const m = momentParis(new Date());
  const db = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const jour = `${m.annee}-${String(m.mois).padStart(2, '0')}-${String(m.jour).padStart(2, '0')}`;

  // Mode essai : { "essai": "<CLE_ESSAI>" } envoie tout de suite une notification de test
  // (ou un message libre avec « titre » et « texte »)
  // aux abonnés du pack, pour vérifier l'installation. Sans le bon secret, rien ne se passe.
  const corps = await req.json().catch(() => ({}));

  // Test de l'administrateur : toutes les notifications du compte à rebours (J-7 à J-1, puis
  // la case du 1er décembre), d'un coup, sur SON téléphone uniquement. Code administrateur exigé.
  if (corps?.test_compte_a_rebours) {
    const { error: refus } = await db.rpc('admin_verifier', { p_code: String(corps.code ?? '') });
    if (refus) return repondre({ erreur: 'Code administrateur incorrect' }, 403);
    const { data: abo } = await db
      .from('rappels_abonnes')
      .select('endpoint, p256dh, auth')
      .eq('endpoint', String(corps.endpoint ?? ''));
    if (!abo?.length)
      return repondre({ erreur: 'Ce téléphone n’est pas inscrit aux rappels' }, 404);
    const liste = [7, 6, 5, 4, 1].map((n) => rappelCompteARebours(n)!);
    liste.push(rappelCase(1));
    let envoyes = 0;
    for (const r of liste) {
      const msg = JSON.stringify({
        title: r.title,
        body: r.body,
        url: r.url,
        tag: `test-${r.tag}`,
      });
      envoyes += (await envoyerA(db, abo as Abonne[], msg)).envoyes;
    }
    return repondre({ test: 'compte à rebours', envoyes });
  }

  // Test de l'administrateur : les notifications de la Roue de Secours et du Jeudi fou,
  // sur SON téléphone uniquement.
  if (corps?.test_evenements) {
    const { error: refus } = await db.rpc('admin_verifier', { p_code: String(corps.code ?? '') });
    if (refus) return repondre({ erreur: 'Code administrateur incorrect' }, 403);
    const { data: abo } = await db
      .from('rappels_abonnes')
      .select('endpoint, p256dh, auth')
      .eq('endpoint', String(corps.endpoint ?? ''));
    if (!abo?.length)
      return repondre({ erreur: 'Ce téléphone n’est pas inscrit aux rappels' }, 404);
    let envoyes = 0;
    for (const r of rappelsEvenements()) {
      const msg = JSON.stringify({
        title: r.title,
        body: r.body,
        url: r.url,
        tag: `test-${r.title}`,
      });
      envoyes += (await envoyerA(db, abo as Abonne[], msg)).envoyes;
    }
    return repondre({ test: 'événements', envoyes });
  }

  // Test de l'administrateur : une fausse alerte « Nouvel inscrit » sur SON téléphone uniquement.
  if (corps?.test_inscription) {
    const { error: refus } = await db.rpc('admin_verifier', { p_code: String(corps.code ?? '') });
    if (refus) return repondre({ erreur: 'Code administrateur incorrect' }, 403);
    const { data: abo } = await db
      .from('rappels_abonnes')
      .select('endpoint, p256dh, auth')
      .eq('endpoint', String(corps.endpoint ?? ''));
    if (!abo?.length)
      return repondre({ erreur: 'Ce téléphone n’est pas inscrit aux rappels' }, 404);
    const { count } = await db.from('participants').select('id', { count: 'exact', head: true });
    const msg = messageInscrit('Prénom', 'Nom (test)', (count ?? 0) + 1);
    const { envoyes } = await envoyerA(
      db,
      abo as Abonne[],
      JSON.stringify({ ...msg, tag: 'test-inscrit' }),
    );
    return repondre({ test: 'nouvel inscrit', envoyes });
  }

  // Évacuation lancée : l'alerte part en priorité (appel dédié juste après le lancement).
  const evacuation = await prevenirEvacuation(db);
  if (corps?.evacuation) return repondre({ evacuation });

  // Annonce à tout le monde (appel dédié juste après l'avoir enregistrée).
  const annonces = await prevenirAnnonces(db);
  if (corps?.annonces) return repondre({ annonces });

  // Nouvelles inscriptions à annoncer à l'administrateur (appel dédié juste après chacune).
  const inscrits = await prevenirInscrits(db);
  if (corps?.inscrits) return repondre({ inscrits });

  // Remontées de situation à risque (appel dédié juste après chacune).
  const remontees = await prevenirRemontees(db);
  if (corps?.remontees) return repondre({ remontees });

  // EPS enregistrées dans l'appli (appel dédié juste après chacune).
  const eps = await prevenirEps(db);
  if (corps?.eps) return repondre({ eps });

  // Visites sécurité : rappel la veille et le jour J aux seuls inscrits.
  const visites = await prevenirVisites(db, m);
  if (corps?.visites) return repondre({ visites });

  // Personnes tirées au sort à prévenir (à chaque appel ; appel dédié juste après un tirage).
  const gagnants = await prevenirGagnants(db, m);
  if (corps?.gagnants) return repondre({ gagnants });

  const cleEssai = Deno.env.get('CLE_ESSAI');
  const essai = Boolean(cleEssai && corps?.essai === cleEssai);

  // En mode essai, on peut aussi envoyer un message libre : { "essai": "…", "titre": "…", "texte": "…" }.
  const libre = (v: unknown, max: number) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null;
  const titre = libre(corps?.titre, 80);
  const texte = libre(corps?.texte, 240);
  const rappel: Rappel | null = essai
    ? titre || texte
      ? { ...RAPPEL_ESSAI, title: titre ?? RAPPEL_ESSAI.title, body: texte ?? '', tag: 'annonce' }
      : RAPPEL_ESSAI
    : choisirRappel(m);
  if (!rappel) return repondre({ envoyes: 0, gagnants, raison: 'aucun rappel à cette heure' });

  // Un seul envoi par rappel et par jour (sauf en mode essai).
  if (!essai) {
    const { error: deja } = await db.from('rappels_envois').insert({ type: rappel.type, jour });
    if (deja) return repondre({ envoyes: 0, raison: 'déjà envoyé aujourd’hui' });
  }

  const { data: abonnes, error } = await db
    .from('rappels_abonnes')
    .select('endpoint, p256dh, auth')
    .eq(rappel.type, true);
  if (error) return repondre({ erreur: error.message });

  const message = JSON.stringify({
    title: rappel.title,
    body: rappel.body,
    url: rappel.url,
    tag: rappel.tag,
  });
  const { envoyes, expires } = await envoyerA(db, (abonnes ?? []) as Abonne[], message);

  if (!essai)
    await db.from('rappels_envois').update({ envoyes }).match({ type: rappel.type, jour });
  return repondre({ rappel: rappel.type, envoyes, expires, gagnants });
});
