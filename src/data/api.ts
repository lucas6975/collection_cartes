// Appels aux fonctions de la base (supabase/setup.sql), via l'API REST de Supabase.

import { SUPABASE_ANON_KEY, SUPABASE_URL, baseConfiguree } from '../config';
import type { LigneClassement } from './classement';
import type { SuiviPacks } from './packsAdmin';
import type { ChiffresVisites } from './visites';

export type RoleVisite = 'ep' | 'salarie' | 'prestataire' | 'codir';
export interface InscritVisite {
  id: string;
  role: RoleVisite;
  nom: string;
  /** Relié à un compte Team Ulysse (reçoit les rappels). */
  appli: boolean;
}
export interface VisiteSecurite {
  id: string;
  date: string;
  horaire: string;
  zones: { pilote: string; zones: string }[];
  inscrits: InscritVisite[];
  ecarts: number;
  ecarts_a_traiter: number;
}
export interface EcartVisite {
  id: string;
  numero: number;
  zone: string | null;
  libelle: string;
  description: string | null;
  photo: boolean;
  statut: 'a_traiter' | 'traite';
  cree_par: string | null;
  cree_le: string;
}

export interface QuiLa {
  prenom: string;
  nom: string;
  exemplaires: number;
  en_vente?: boolean;
}

export interface Mouvement {
  libelle: string;
  montant: number;
  le: string;
}

export interface AnnonceMarche {
  id: string;
  carte: string;
  prix: number;
  le: string;
  vendeur: string;
  moi: boolean;
}

export interface MonAnnonce {
  id: string;
  carte: string;
  prix: number;
  etat: 'en_vente' | 'vendue' | 'retiree';
  le: string;
  fin_le: string | null;
}

export interface EtatMarche {
  solde: number;
  en_vente: AnnonceMarche[];
  mes_annonces: MonAnnonce[];
}

export interface VoteAdmin {
  prenom: string;
  nom: string;
  choix: 'saison2' | 'album';
  vote_le: string;
}

export interface ResultatsSondage {
  saison2: number;
  album: number;
}

export interface AnnonceGagnant {
  jour: number;
  nom: string;
  publie_le: string;
}

export interface StatsAvent {
  inscrits: number;
  ouvreurs_total: number;
  jours: {
    jour: number;
    ouvreurs: number;
    ouvertures: number;
    termines: number;
    reussis: number;
    etoiles_moy: number | null;
  }[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    /** Vrai si la base n'est pas joignable (réseau, base non configurée). */
    readonly horsLigne = false,
  ) {
    super(message);
  }
}

/** Fuseau horaire du téléphone (« Europe/Paris », « America/Montreal »…) : une case s'ouvre à
 *  minuit heure locale, partout dans le monde. */
function fuseauHoraire(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
  } catch {
    return null;
  }
}

async function rpc<T>(fonction: string, args: Record<string, unknown>): Promise<T> {
  if (!baseConfiguree()) throw new ApiError('La base de données n’est pas encore connectée.', true);
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fonction}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });
  } catch {
    throw new ApiError('Connexion impossible. Vérifie ton réseau et réessaie.', true);
  }
  const texte = await res.text();
  const corps: unknown = texte ? JSON.parse(texte) : null;
  if (!res.ok) {
    const message = (corps as { message?: string } | null)?.message ?? `Erreur ${res.status}`;
    throw new ApiError(message);
  }
  return corps as T;
}

export interface Inscription {
  id: string;
  jeton: string;
  prenom: string;
  nom: string;
  jours: number[];
}

/** Roue de Secours : étapes d'une personne (onglet « Roue » de l'admin). */
export interface SuiviRoue {
  participant_id: string;
  vue_le: string | null;
  ouverte_le: string | null;
  tournee_le: string | null;
  gain: string | null;
}

/** Sauveteur secouriste du travail (espace Sécurité, en test). */
export interface ContactSst {
  prenom: string;
  nom: string;
  telephone: string;
  role: string;
  /** Où le trouver : RDC, Étage, Atelier… (null si non renseigné). */
  lieu?: string | null;
}

/** Remontée de situation à risque (page « Remontées reçues »). */
export interface RemonteeRecue {
  id: string;
  prenom: string;
  nom: string;
  type: string;
  lieu: string;
  description: string;
  gravite: string;
  cree_le: string;
  traitee: boolean;
}

export interface Participant {
  id: string;
  prenom: string;
  nom: string;
  jours: number[];
  inscrit_le: string;
}

/** Chiffres du lancement (onglet « Lancement » de l'espace admin). */
export interface ChiffresLancement {
  rappels: number;
  avec_rappels: string[];
  echanges: number;
  /** Absent tant que supabase/maj-visites.sql n'a pas été lancé. */
  visites?: ChiffresVisites;
}

export interface Tirage {
  jour: number;
  participant_id: string | null;
  prenom: string;
  nom: string;
  tire_le?: string;
  /** Vrai quand l'administrateur a débloqué la correction pour le gagnant de ce jour. */
  correction_debloquee?: boolean;
}

export interface Volontaire {
  id: string;
  prenom: string;
  nom: string;
  participant_id: string | null;
  le: string;
}

export interface AbonnementRappels {
  endpoint: string;
  p256dh: string;
  auth: string;
  pack: boolean;
  avent: boolean;
}

export type EtatEchange = 'ouvert' | 'propose' | 'accepte' | 'refuse' | 'annule';

export interface Echange {
  code: string;
  etat: EtatEchange;
  nom_a: string;
  nom_b: string | null;
  doublons_a: string[];
  doublons_b: string[];
  /** Cartes qui manquent à chacun (absentes si la base n'est pas à jour). */
  manquantes_a?: string[];
  manquantes_b?: string[];
  /** Carte que B donne et carte que B reçoit (prise dans les doublons de A). */
  donne_b: string | null;
  recoit_b: string | null;
}

export interface ResultatAdmin {
  jour: number;
  participant_id: string;
  prenom: string;
  nom: string;
  /** Étoiles du tout premier essai (la personne peut rejouer ensuite). */
  premier_etoiles: number;
  premier_le: string;
  /** Meilleur résultat obtenu. */
  etoiles: number;
  details: { etoiles: number; resume: string }[];
  maj_le: string;
}

/** Appelle la fonction Supabase des rappels (test des notifications par l'administrateur). */
async function fonctionRappels<T>(corps: Record<string, unknown>): Promise<T> {
  if (!baseConfiguree()) throw new ApiError('La base de données n’est pas encore connectée.', true);
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/envoyer-rappels`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(corps),
    });
  } catch {
    throw new ApiError('Connexion impossible. Vérifie ton réseau et réessaie.', true);
  }
  const r = (await res.json().catch(() => ({}))) as T & { erreur?: string };
  if (!res.ok || r.erreur) throw new ApiError(r.erreur ?? `Erreur ${res.status}`);
  return r;
}

export const api = {
  adminTesterCompteARebours: (code: string, endpoint: string) =>
    fonctionRappels<{ envoyes: number }>({ test_compte_a_rebours: true, code, endpoint }),

  adminTesterEvenements: (code: string, endpoint: string) =>
    fonctionRappels<{ envoyes: number }>({ test_evenements: true, code, endpoint }),

  adminTesterInscription: (code: string, endpoint: string) =>
    fonctionRappels<{ envoyes: number }>({ test_inscription: true, code, endpoint }),

  /** Alerte « Nouvel inscrit » sur ce téléphone : vrai = activer, faux = couper, absent = lire. */
  adminAlertesInscrits: (code: string, endpoint: string, actif?: boolean) =>
    rpc<boolean>('admin_alertes_inscrits', {
      p_code: code,
      p_endpoint: endpoint,
      p_actif: actif ?? null,
    }),

  envoyerResultat: (
    jeton: string,
    jour: number,
    etoiles: number,
    details: { etoiles: number; resume: string }[],
  ) =>
    rpc<null>('envoyer_resultat', {
      p_jeton: jeton,
      p_jour: jour,
      p_etoiles: etoiles,
      p_details: details,
      p_fuseau: fuseauHoraire(),
    }),
  /** Note qu'un inscrit a ouvert une case du calendrier (supabase/maj-avent-ouvertures.sql). */
  sondageVoter: (jeton: string, sondage: string, choix: 'saison2' | 'album') =>
    rpc<ResultatsSondage & { moi: string }>('sondage_voter', {
      p_jeton: jeton,
      p_sondage: sondage,
      p_choix: choix,
    }),
  statsTeam: () => rpc<{ joueurs: number; packs: number; cartes: number }>('stats_team', {}),
  sondageResultats: (sondage: string) =>
    rpc<ResultatsSondage>('sondage_resultats', { p_sondage: sondage }),
  adminSondageVotes: (code: string, sondage: string) =>
    rpc<VoteAdmin[]>('admin_sondage_votes', { p_code: code, p_sondage: sondage }),
  sondageMonVote: (jeton: string, sondage: string) =>
    rpc<'saison2' | 'album' | null>('sondage_mon_vote', { p_jeton: jeton, p_sondage: sondage }),
  heureServeur: () => rpc<string>('heure_serveur', {}),
  annoncesGagnants: () => rpc<AnnonceGagnant[]>('annonces_gagnants_liste', {}),
  adminAnnoncerGagnant: (code: string, jour: number, nom: string) =>
    rpc<null>('admin_annoncer_gagnant', { p_code: code, p_jour: jour, p_nom: nom }),
  noterOuvertureCase: (jeton: string, jour: number) =>
    rpc<null>('noter_ouverture_case', { p_jeton: jeton, p_jour: jour, p_fuseau: fuseauHoraire() }),
  adminStatsAvent: (code: string) => rpc<StatsAvent>('admin_stats_avent', { p_code: code }),
  adminResultats: (code: string) => rpc<ResultatAdmin[]>('admin_resultats', { p_code: code }),

  adminOffrirCarte: (code: string, participant: string, carte: string) =>
    rpc<null>('admin_offrir_carte', { p_code: code, p_participant: participant, p_carte: carte }),
  recupererCadeaux: (jeton: string) => rpc<string[]>('recuperer_cadeaux', { p_jeton: jeton }),

  numeroUlysseOr: (appareil: string) => rpc<number>('numero_ulysse_or', { p_appareil: appareil }),

  noterVisite: (appareil: string, etape: string, plateforme: string) =>
    rpc<null>('noter_visite', { p_appareil: appareil, p_etape: etape, p_plateforme: plateforme }),

  envoyerPacks: (
    jeton: string,
    packs: { jour: string; at: string }[],
    cartes: number,
    extra?: {
      legendaires: number;
      admin: boolean;
      masque: boolean;
      saison?: number;
      doublons?: Record<string, number>;
    },
  ) =>
    rpc<null>(
      'envoyer_packs',
      extra
        ? {
            p_jeton: jeton,
            p_packs: packs,
            p_cartes: cartes,
            p_legendaires: extra.legendaires,
            p_admin: extra.admin,
            p_masque: extra.masque,
            ...(extra.saison ? { p_saison: extra.saison, p_doublons: extra.doublons ?? {} } : {}),
          }
        : { p_jeton: jeton, p_packs: packs, p_cartes: cartes },
    ),

  classement: (jeton: string | null, code: string | null) =>
    rpc<LigneClassement[]>('classement', { p_jeton: jeton, p_code: code }).catch((e) => {
      // Ancienne version du SQL (jeton seulement).
      if (jeton) return rpc<LigneClassement[]>('classement', { p_jeton: jeton });
      throw e;
    }),

  /** Ulysscoins : solde et derniers mouvements (la prime et les gains sont calculés par la base). */
  ulysscoins: (jeton: string) =>
    rpc<{ solde: number; mouvements: Mouvement[] }>('ulysscoins_solde', { p_jeton: jeton }),
  marcheLister: (jeton: string) => rpc<EtatMarche>('marche_lister', { p_jeton: jeton }),
  marcheVendre: (jeton: string, carte: string, prix: number) =>
    rpc<string>('marche_vendre', { p_jeton: jeton, p_carte: carte, p_prix: prix }),
  marcheRetirer: (jeton: string, id: string) =>
    rpc<string>('marche_retirer', { p_jeton: jeton, p_id: id }),
  marcheAcheter: (jeton: string, id: string) =>
    rpc<{ carte: string; prix: number; solde: number }>('marche_acheter', {
      p_jeton: jeton,
      p_id: id,
    }),

  /** « Qui l'a ? » : les collègues qui ont cette carte (Saison 2) en double. */
  quiLa: (jeton: string, carte: string) =>
    rpc<QuiLa[]>('qui_la', { p_jeton: jeton, p_carte: carte }),

  adminPacks: (code: string) => rpc<SuiviPacks[]>('admin_packs', { p_code: code }),

  noterRoue: (jeton: string, etape: string, gain?: string) =>
    rpc<null>('noter_roue', { p_jeton: jeton, p_etape: etape, p_gain: gain ?? null }),
  adminRoue: (code: string) => rpc<SuiviRoue[]>('admin_roue', { p_code: code }),

  envoyerRemontee: (r: {
    prenom: string;
    nom: string;
    type: string;
    lieu: string;
    description: string;
    gravite: string;
  }) =>
    rpc<null>('envoyer_remontee', {
      p_prenom: r.prenom,
      p_nom: r.nom,
      p_type: r.type,
      p_lieu: r.lieu,
      p_description: r.description,
      p_gravite: r.gravite,
    }),

  mesRemontees: (jeton: string | null, code: string | null) =>
    rpc<RemonteeRecue[]>('mes_remontees', { p_jeton: jeton, p_code: code }),
  traiterRemontee: (id: string, traitee: boolean, jeton: string | null, code: string | null) =>
    rpc<null>('traiter_remontee', { p_id: id, p_traitee: traitee, p_jeton: jeton, p_code: code }),

  securiteSst: (code: string | null, jeton: string | null) =>
    rpc<ContactSst[]>('securite_sst', { p_code: code, p_jeton: jeton }),
  accesSecurite: (jeton: string) => rpc<boolean>('acces_securite', { p_jeton: jeton }),
  /** Scène choc : fiche du SST référent, publique (supabase/maj-scene-choc.sql). */
  sceneSst: () => rpc<ContactSst | null>('scene_sst', {}),

  // Visites sécurité (supabase/maj-visites-securite.sql).
  visitesPlanning: (jeton: string | null, code: string | null) =>
    rpc<VisiteSecurite[]>('visites_planning', { p_jeton: jeton, p_code: code }),
  visiteInscrire: (
    visite: string,
    role: RoleVisite,
    nom: string,
    moi: boolean,
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('visite_inscrire', {
      p_visite: visite,
      p_role: role,
      p_nom: nom,
      p_moi: moi,
      p_jeton: jeton,
      p_code: code,
    }),
  visiteDesinscrire: (inscription: string, jeton: string | null, code: string | null) =>
    rpc<null>('visite_desinscrire', { p_inscription: inscription, p_jeton: jeton, p_code: code }),
  visiteEcarts: (visite: string, jeton: string | null, code: string | null) =>
    rpc<EcartVisite[]>('visite_secu_ecarts_liste', {
      p_visite: visite,
      p_jeton: jeton,
      p_code: code,
    }),
  visiteEcartPhoto: (ecart: string, jeton: string | null, code: string | null) =>
    rpc<string | null>('visite_ecart_photo', { p_ecart: ecart, p_jeton: jeton, p_code: code }),
  visiteEcartAjouter: (
    e: {
      visite: string;
      zone: string;
      libelle: string;
      description: string;
      photo: string | null;
      par: string;
    },
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<number>('visite_ecart_ajouter', {
      p_visite: e.visite,
      p_zone: e.zone,
      p_libelle: e.libelle,
      p_description: e.description,
      p_photo: e.photo,
      p_par: e.par,
      p_jeton: jeton,
      p_code: code,
    }),
  visiteEcartModifier: (
    ecart: string,
    m: { statut?: 'a_traiter' | 'traite'; supprimer?: boolean },
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('visite_ecart_modifier', {
      p_ecart: ecart,
      p_statut: m.statut ?? null,
      p_supprimer: m.supprimer ?? false,
      p_jeton: jeton,
      p_code: code,
    }),

  // Évacuation : recensement au point de rassemblement (supabase/maj-evacuation.sql).
  rassemblementEtat: () => rpc<EtatRassemblement>('rassemblement_etat', {}),
  rassemblementPresent: (p: {
    prenom: string;
    nom: string;
    statut: string;
    societe?: string;
    appareil: string;
    jeton?: string | null;
    /** Code secret contenu dans le QR du point de rassemblement (preuve d'être sur place). */
    lieu?: string | null;
    /** Code administrateur (dispensé du QR). */
    code?: string | null;
  }) =>
    rpc<{ deja: boolean; heure: string }>('rassemblement_present', {
      p_prenom: p.prenom,
      p_nom: p.nom,
      p_statut: p.statut,
      p_societe: p.societe ?? null,
      p_appareil: p.appareil,
      p_jeton: p.jeton ?? null,
      p_lieu: p.lieu ?? null,
      p_code: p.code ?? null,
    }),
  evacuationCodeLieu: (jeton: string | null, code: string | null) =>
    rpc<string>('evacuation_code_lieu', { p_jeton: jeton, p_code: code }),
  evacuationDemarrer: (par: string, test: boolean, jeton: string | null, code: string | null) =>
    rpc<string>('evacuation_demarrer', { p_par: par, p_test: test, p_jeton: jeton, p_code: code }),
  /** Personnes déjà connues, pour corriger les noms lus sur la liste d'appel. */
  evacuationNomsConnus: (jeton: string | null, code: string | null) =>
    rpc<{ prenom: string; nom: string }[]>('evacuation_noms_connus', {
      p_jeton: jeton,
      p_code: code,
    }),
  evacuationRecensement: (
    id: string,
    action: 'debut' | 'fin' | 'annuler',
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('evacuation_recensement', {
      p_id: id,
      p_action: action,
      p_jeton: jeton,
      p_code: code,
    }),
  evacuationTerminer: (id: string, jeton: string | null, code: string | null) =>
    rpc<null>('evacuation_terminer', { p_id: id, p_jeton: jeton, p_code: code }),
  evacuationSuivi: (id: string | null, jeton: string | null, code: string | null) =>
    rpc<SuiviEvacuation>('evacuation_suivi', { p_id: id, p_jeton: jeton, p_code: code }),
  evacuationAjouter: (
    id: string,
    p: { prenom: string; nom: string; statut: string; societe: string },
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('evacuation_ajouter', {
      p_id: id,
      p_prenom: p.prenom,
      p_nom: p.nom,
      p_statut: p.statut,
      p_societe: p.societe,
      p_jeton: jeton,
      p_code: code,
    }),
  evacuationPointer: (
    present: string,
    pointe: boolean,
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('evacuation_pointer', {
      p_present: present,
      p_pointe: pointe,
      p_jeton: jeton,
      p_code: code,
    }),
  evacuationRetirer: (present: string, jeton: string | null, code: string | null) =>
    rpc<null>('evacuation_retirer', { p_present: present, p_jeton: jeton, p_code: code }),
  evacuationEffectif: (
    id: string,
    effectif: number | null,
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('evacuation_effectif', {
      p_id: id,
      p_effectif: effectif,
      p_jeton: jeton,
      p_code: code,
    }),
  evacuationListeAppel: (
    id: string,
    noms: string[] | null,
    jeton: string | null,
    code: string | null,
  ) =>
    rpc<null>('evacuation_liste_appel', { p_id: id, p_noms: noms, p_jeton: jeton, p_code: code }),
  evacuationSupprimer: (id: string, jeton: string | null, code: string | null) =>
    rpc<null>('evacuation_supprimer', { p_id: id, p_jeton: jeton, p_code: code }),

  epsDonnees: (jeton: string | null, code: string | null) =>
    rpc<DonneesEps>('eps_donnees', { p_jeton: jeton, p_code: code }),
  epsEnregistrer: (eps: NouvelleEps, jeton: string | null, code: string | null) =>
    rpc<string>('eps_enregistrer', { p_eps: eps, p_jeton: jeton, p_code: code }),
  epsSupprimer: (id: string, jeton: string | null, code: string | null) =>
    rpc<null>('eps_supprimer', { p_id: id, p_jeton: jeton, p_code: code }),

  adminLancement: (code: string) => rpc<ChiffresLancement>('admin_lancement', { p_code: code }),

  // Les cartes manquantes ne sont envoyées que si supabase/maj-echanges-v2.sql a été lancé.
  echangeCreer: (nom: string, doublons: string[], manquantes: string[]) =>
    rpc<{ code: string; cle: string }>('echange_creer', {
      p_nom: nom,
      p_doublons: doublons,
      p_manquantes: manquantes,
    }).catch(() =>
      rpc<{ code: string; cle: string }>('echange_creer', { p_nom: nom, p_doublons: doublons }),
    ),
  echangeRejoindre: (code: string, nom: string, doublons: string[], manquantes: string[]) =>
    rpc<Echange & { cle: string }>('echange_rejoindre', {
      p_code: code,
      p_nom: nom,
      p_doublons: doublons,
      p_manquantes: manquantes,
    }).catch((e: unknown) => {
      // Code expiré ou déjà utilisé : on garde le message ; sinon, ancienne version de la base.
      if (e instanceof ApiError && /valable|utilisé/.test(e.message)) throw e;
      return rpc<Echange & { cle: string }>('echange_rejoindre', {
        p_code: code,
        p_nom: nom,
        p_doublons: doublons,
      });
    }),
  echangeProposer: (code: string, cle: string, donne: string, recoit: string) =>
    rpc<Echange>('echange_proposer', {
      p_code: code,
      p_cle: cle,
      p_donne: donne,
      p_recoit: recoit,
    }),
  echangeRepondre: (code: string, cle: string, accepte: boolean) =>
    rpc<Echange>('echange_repondre', { p_code: code, p_cle: cle, p_accepte: accepte }),
  echangeVoir: (code: string, cle: string) =>
    rpc<Echange | null>('echange_voir', { p_code: code, p_cle: cle }),
  echangeAnnuler: (code: string, cle: string) =>
    rpc<null>('echange_annuler', { p_code: code, p_cle: cle }),

  inscrire: (prenom: string, nom: string, jours: number[], jeton?: string) =>
    rpc<Inscription>('inscrire', {
      p_prenom: prenom,
      p_nom: nom,
      p_jours: jours,
      p_jeton: jeton ?? null,
    }),

  maParticipation: (jeton: string) =>
    rpc<{ prenom: string; nom: string; jours: number[]; gagne: number[] | null } | null>(
      'ma_participation',
      {
        p_jeton: jeton,
      },
    ),

  rejoindreCoalition: (prenom: string, nom: string, jeton?: string) =>
    rpc<{ deja: boolean }>('rejoindre_coalition', {
      p_prenom: prenom,
      p_nom: nom,
      p_jeton: jeton ?? null,
    }),

  adminVolontaires: (code: string) => rpc<Volontaire[]>('admin_volontaires', { p_code: code }),

  adminSupprimerVolontaire: (code: string, id: string) =>
    rpc<null>('admin_supprimer_volontaire', { p_code: code, p_id: id }),

  rappelsEnregistrer: (abo: AbonnementRappels, jeton?: string) =>
    rpc<null>('enregistrer_rappels', {
      p_endpoint: abo.endpoint,
      p_p256dh: abo.p256dh,
      p_auth: abo.auth,
      p_pack: abo.pack,
      p_avent: abo.avent,
      p_jeton: jeton ?? null,
    }),
  rappelsSupprimer: (endpoint: string) => rpc<null>('supprimer_rappels', { p_endpoint: endpoint }),
  correctionBloquee: (jeton: string, jour: number) =>
    rpc<boolean>('correction_bloquee', { p_jeton: jeton, p_jour: jour }),

  adminDebloquerCorrection: (code: string, jour: number, debloquer = true) =>
    rpc<null>('admin_debloquer_correction', {
      p_code: code,
      p_jour: jour,
      p_debloquer: debloquer,
    }),

  adminVerifier: (code: string) => rpc<boolean>('admin_verifier', { p_code: code }),

  adminListe: (code: string) =>
    rpc<{ participants: Participant[]; tirages: Tirage[] }>('admin_liste', { p_code: code }),

  adminTirer: (code: string, jour: number, refaire = false) =>
    rpc<Tirage>('admin_tirer', { p_code: code, p_jour: jour, p_refaire: refaire }),

  adminAnnulerTirage: (code: string, jour: number) =>
    rpc<null>('admin_annuler_tirage', { p_code: code, p_jour: jour }),

  adminSupprimer: (code: string, id: string) =>
    rpc<null>('admin_supprimer', { p_code: code, p_id: id }),

  // Accueil sécurité suivi en direct (supabase/maj-accueil-securite.sql).
  accueilDemarrer: (p: {
    livret: string;
    langue: string;
    prenom: string;
    nom: string;
    societe: string;
    plaque: string | null;
    jeton: string | null;
    code: string | null;
  }) =>
    rpc<{ id: string; jeton: string }>('accueil_demarrer', {
      p_livret: p.livret,
      p_langue: p.langue,
      p_prenom: p.prenom,
      p_nom: p.nom,
      p_societe: p.societe,
      p_plaque: p.plaque,
      p_jeton: p.jeton,
      p_code: p.code,
    }),
  accueilAvancer: (p: {
    id: string;
    jeton: string;
    progression: number;
    chapitre: string;
    statut: StatutAccueil;
    score?: number;
    scoreTotal?: number;
  }) =>
    rpc<null>('accueil_avancer', {
      p_id: p.id,
      p_jeton: p.jeton,
      p_progression: p.progression,
      p_chapitre: p.chapitre,
      p_statut: p.statut,
      p_score: p.score ?? null,
      p_score_total: p.scoreTotal ?? null,
    }),
  posteGardeListe: (cle: string) => rpc<AccueilEnDirect[]>('poste_garde_liste', { p_cle: cle }),
  posteGardeSupprimer: (cle: string, id: string) =>
    rpc<null>('poste_garde_supprimer', { p_cle: cle, p_id: id }),
};

export type StatutAccueil = 'en_cours' | 'quiz' | 'reussi' | 'echoue';

export interface AccueilEnDirect {
  id: string;
  livret: 'intervenants' | 'visiteurs' | 'transporteurs';
  langue: string;
  prenom: string;
  nom: string;
  societe: string;
  plaque: string | null;
  debut: string;
  maj: string;
  progression: number;
  chapitre: string | null;
  statut: StatutAccueil;
  score: number | null;
  score_total: number | null;
}

/** Réponse à une question d'EPS (type 1 à 4, fréquence 1 à 4). */
export interface ReponseEps {
  type: number;
  interaction: string;
  frequence: number;
  resume: string;
}

/** Une EPS : importée du fichier Excel (sans le détail) ou faite dans l'appli. */
export interface LigneEps {
  id: string;
  interviewe: string;
  cle: string;
  interviewer: string;
  manager: string | null;
  correspondant: string | null;
  service: string | null;
  secteur: string | null;
  date: string;
  reponses: ReponseEps[] | null;
  niveaux: number[] | null;
  score: number | null;
  niveau: number | null;
  source: string;
}

export interface DonneesEps {
  eps: LigneEps[];
  annuaire: { nom: string; service: string | null; manager: boolean }[];
  volontaires: string[];
  inscrits: number;
}

export interface NouvelleEps {
  interviewe: string;
  cle: string;
  interviewer: string;
  manager: string;
  correspondant: string;
  service: string;
  secteur: string;
  date: string;
  reponses: ReponseEps[];
  niveaux: number[];
  score: number;
  niveau: number;
}

export interface EtatRassemblement {
  active: boolean;
  id: string | null;
  debut: string | null;
  /** Évacuation test : seuls Lucas, Vincent et l'administrateur sont alertés. */
  test?: boolean;
}

export interface PresentEvacuation {
  id: string;
  prenom: string;
  nom: string;
  statut: string;
  societe: string | null;
  appli: boolean;
  ajoute_par: string;
  pointe: boolean;
  heure: string;
}

export interface SuiviEvacuation {
  active: string | null;
  evacuation: {
    id: string;
    debut: string;
    fin: string | null;
    lance_par: string | null;
    effectif_liste: number | null;
    test?: boolean;
    /** Noms de la liste d'appel du poste de garde (scannée ou saisie). */
    liste_appel?: string[] | null;
    /** Chronomètre du recensement : dernière personne sortie → recensement terminé. */
    recensement_debut?: string | null;
    recensement_fin?: string | null;
  } | null;
  /** Téléphones abonnés aux notifications (prévenus lors d'une vraie évacuation). */
  abonnes?: number;
  presents: PresentEvacuation[];
  historique: { id: string; debut: string; fin: string | null; total: number; test?: boolean }[];
}
