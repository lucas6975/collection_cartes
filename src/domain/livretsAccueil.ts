// Contenu des livrets d'accueil sécurité, repris des présentations officielles d'IMECA
// (intervenants, visiteurs, transporteurs en FR/EN/ES), réorganisé en chapitres à faire défiler.
import type { Langue, LivretId } from './accueilSecurite';

/** secours : matériel incendie / secours (rouge, sans barre d'interdiction). */
/** ok : obligation (bleu) · interdit (rouge) · evac : évacuation, secours (vert). */
export type Ton = 'ok' | 'interdit' | 'info' | 'attention' | 'secours' | 'evac';

export interface Carte {
  /** Nom d'un pictogramme (voir ICONES dans la page). */
  icone: string;
  titre: string;
  texte?: string;
  ton?: Ton;
  /** Vrai pictogramme normalisé (code ISO 7010, voir public/pictos). */
  picto?: string;
}

export type Bloc =
  | { k: 'texte'; texte: string }
  | { k: 'ulysse'; texte: string }
  | { k: 'cartes'; titre?: string; items: Carte[] }
  | { k: 'etapes'; titre?: string; items: { titre: string; texte?: string }[] }
  | { k: 'alerte'; ton: Ton; titre?: string; texte: string; picto?: string }
  | { k: 'image'; src: string; legende?: string }
  | { k: 'plan'; langue: Langue; legende: string[] }
  | { k: 'chiffres'; items: { valeur: string; label: string; ton?: Ton }[] }
  | { k: 'citation'; titre: string; lignes: string[] }
  | {
      k: 'regle';
      numero: number;
      titre: string;
      icone: string;
      regle: string;
      concerne?: string;
      nota?: string;
    }
  | {
      k: 'pas';
      colonnes: { titre: string; icone: string; couleur: string; points: string[] }[];
    }
  | {
      k: 'balisage';
      items: { motif: 'rouge' | 'jaune' | 'pieton' | 'passage'; titre: string; texte: string }[];
    }
  | {
      k: 'bacs';
      items: { nom: string; couleur: string; oui: string[]; non?: string[] }[];
      autres: { icone: string; titre: string; ou: string }[];
    }
  | { k: 'engagement'; lignes: string[]; coche: string };

export interface Chapitre {
  id: string;
  titre: string;
  /** Titre court pour le sommaire. */
  court: string;
  icone: string;
  couleur: string;
  /** Ulysse en situation. */
  image: string;
  blocs: Bloc[];
}

const C = {
  bleu: '#1D4ED8',
  marine: '#0B2347',
  vert: '#15803D',
  orange: '#EA580C',
  rouge: '#DC2626',
  violet: '#7C3AED',
  ambre: '#B45309',
  cyan: '#0E7490',
  rose: '#BE185D',
  gris: '#334155',
};

const U = {
  mascotte: 'mascotte.webp',
  casque: 'accueil-securite/ulysse-casque.webp',
  camion: 'accueil-securite/ulysse-camion.webp',
  feu: 'securite/evacuation-carte.webp',
  accident: 'securite/accident.webp',
  risque: 'securite/risque.webp',
  course: 'ulysse-profil.webp',
  sst: 'securite/sst.webp',
};

// ───────────────────────── Chapitres communs (intervenants et visiteurs) ─────────────────────────

const bienvenue = (public_: string): Chapitre => ({
  id: 'bienvenue',
  titre: 'Bienvenue à IMECA',
  court: 'Bienvenue',
  icone: 'Building2',
  couleur: C.marine,
  image: U.mascotte,
  blocs: [
    {
      k: 'texte',
      texte: `Livret d’accueil ${public_} · Sécurité / Sûreté / Environnement`,
    },
    {
      k: 'ulysse',
      texte: 'Salut, moi c’est Ulysse ! Ici, la sécurité passe avant tout. Suis mes conseils.',
    },
    {
      k: 'etapes',
      titre: 'Objectifs',
      items: [
        { titre: 'Respecter les consignes IMECA' },
        { titre: 'Agir en cas d’urgence' },
        { titre: 'Protéger les autres et soi-même' },
      ],
    },
    {
      k: 'citation',
      titre: 'Le mot de la direction',
      lignes: ['Objectif Groupe : « 100 % santé sécurité ».', 'Chaque personne compte.'],
    },
  ],
});

const acces: Chapitre = {
  id: 'acces',
  titre: 'Accès à IMECA et stationnement',
  court: 'Accès & parking',
  icone: 'SquareParking',
  couleur: C.bleu,
  image: U.course,
  blocs: [
    {
      k: 'cartes',
      titre: '2 parkings sont à votre disposition',
      items: [
        {
          icone: 'SquareParking',
          titre: 'Parking visiteurs',
          texte: 'Visite de moins d’1 journée : devant l’accueil.',
          ton: 'info',
        },
        {
          icone: 'SquareParking',
          titre: 'Second parking',
          texte: 'Intervention de plus d’1 journée : après le portail.',
          ton: 'info',
        },
        { icone: 'Bike', titre: 'Parking 2 roues + local vélo sécurisé' },
      ],
    },
    { k: 'image', src: 'accueil-securite/parkings.webp', legende: 'Les parkings du site' },
    {
      k: 'chiffres',
      items: [
        { valeur: '20 km/h', label: 'Vitesse limitée', ton: 'interdit' },
        { valeur: '⟲ P', label: 'Stationnement en marche arrière', ton: 'info' },
      ],
    },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Clock',
          titre: 'Portail automatique',
          texte: 'Lun–ven : 6h–9h, 11h45–14h, 16h–18h. Sinon, badge.',
        },
      ],
    },
  ],
};

const epi: Chapitre = {
  id: 'epi',
  titre: 'Port des EPI',
  court: 'EPI',
  icone: 'HardHat',
  couleur: C.ambre,
  image: U.casque,
  blocs: [
    {
      k: 'cartes',
      titre: 'Port permanent dans les ateliers',
      items: [
        {
          icone: 'Footprints',
          titre: 'Chaussures de sécurité',
          texte: 'Obligatoires',
          ton: 'ok',
          picto: 'M008',
        },
        {
          icone: 'Ear',
          titre: 'Protections auditives',
          texte: 'Obligatoires',
          ton: 'ok',
          picto: 'M003',
        },
        {
          icone: 'Shirt',
          titre: 'Vêtements visibles',
          texte: 'Obligatoires',
          ton: 'ok',
          picto: 'M015',
        },
      ],
    },
    {
      k: 'cartes',
      titre: 'Port spécifique',
      items: [
        { icone: 'Hand', titre: 'Gants de protection', ton: 'ok', picto: 'M009' },
        { icone: 'HardHat', titre: 'Casquette renforcée', ton: 'ok', picto: 'M014' },
        { icone: 'Zap', titre: 'Tenue ARC-FLASH', ton: 'ok', picto: 'M013' },
      ],
    },
    {
      k: 'alerte',
      ton: 'info',
      titre: 'Femmes enceintes ou allaitantes',
      texte:
        'La vulcanisation peut émettre des traces d’agents CMR (sous les seuils légaux). Avant d’aller dans les cellules de montage, parlez-en au service du personnel ou au médecin du travail.',
    },
  ],
};

const reglement: Chapitre = {
  id: 'reglement',
  titre: 'Règlement intérieur et tenue',
  court: 'Règlement',
  icone: 'Scale',
  couleur: C.gris,
  image: U.mascotte,
  blocs: [
    {
      k: 'alerte',
      ton: 'info',
      titre: 'Règlement intérieur',
      texte:
        'Il s’applique aussi aux entreprises extérieures. Il est affiché dans le hall d’entrée : prenez-en connaissance.',
    },
    { k: 'texte', texte: 'À l’atelier et sur machine :' },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Gem',
          titre: 'Bijoux interdits',
          texte: 'Bagues, colliers, bracelets, montres, boucles pendantes, piercings.',
          ton: 'interdit',
          picto: 'P008',
        },
        {
          icone: 'Shirt',
          titre: 'Vêtements flottants interdits',
          texte: 'Cravates comprises.',
          ton: 'interdit',
        },
        {
          icone: 'Scissors',
          titre: 'Cheveux longs attachés',
          texte: 'Attachés et remontés.',
          ton: 'ok',
        },
        {
          icone: 'Watch',
          titre: 'Montres connectées médicales',
          texte: 'Possibles après accord du médecin du travail.',
          ton: 'info',
        },
        {
          icone: 'Link',
          titre: 'Tour de cou (atelier)',
          texte: 'Avec attache anti-étranglement, rangé dans la veste sur machine.',
          ton: 'attention',
        },
      ],
    },
  ],
};

const LSR_NOMS = [
  'Formation & autorisation',
  'Intégrité des dispositifs de sécurité',
  'LOTOTO',
  'Trafic',
  'Interventions spécifiques',
];

const lsr: Chapitre = {
  id: 'lsr',
  titre: 'Les règles qui sauvent la vie (LSR)',
  court: 'Les 5 LSR',
  icone: 'ShieldCheck',
  couleur: C.violet,
  image: U.casque,
  blocs: [
    { k: 'texte', texte: 'Les « LSR », pour Life Saving Rules : 5 règles qui sauvent la vie.' },
    {
      k: 'regle',
      numero: 1,
      titre: 'Formation & autorisation',
      icone: 'BadgeCheck',
      regle: 'Je ne fais que les tâches pour lesquelles je suis formé et autorisé.',
      concerne: 'Ponts, chariots, gerbeurs, armoires électriques, plan de prévention.',
      nota: 'Outils électroportatifs interdits aux stagiaires et alternants.',
    },
    {
      k: 'regle',
      numero: 2,
      titre: 'Intégrité des dispositifs de sécurité',
      icone: 'Shield',
      regle: 'Je ne désactive ni ne contourne jamais une sécurité sans analyse de risques.',
      concerne:
        'Sécurités machines, issues de secours, RIA, DM et extincteurs dégagés, DATI si travail isolé.',
    },
    {
      k: 'regle',
      numero: 3,
      titre: 'LOTOTO',
      icone: 'Lock',
      regle: 'Je consigne (Lock-out / Tag-out / Try-out) avant maintenance, réglage ou nettoyage.',
      concerne: 'Personnes formées et équipées du kit de consignation.',
    },
    {
      k: 'regle',
      numero: 4,
      titre: 'Trafic',
      icone: 'Forklift',
      regle: 'Je respecte le plan et les règles de circulation du site.',
      concerne: 'Allées balisées, chariot prioritaire en cohabitation, parking, déplacements.',
    },
    {
      k: 'regle',
      numero: 5,
      titre: 'Interventions spécifiques',
      icone: 'Flame',
      regle:
        'J’applique les procédures des travaux à haut risque : point chaud, électricité, hauteur, espace confiné, ATEX, charges suspendues.',
      concerne: 'Permis de feu pour les points chauds, plan de prévention selon le chantier.',
    },
  ],
};

const lsrResume: Chapitre = {
  id: 'lsr',
  titre: 'Les règles qui sauvent la vie (LSR)',
  court: 'Les 5 LSR',
  icone: 'ShieldCheck',
  couleur: C.violet,
  image: U.casque,
  blocs: [
    { k: 'texte', texte: 'Les « LSR », pour Life Saving Rules : 5 règles qui sauvent la vie.' },
    {
      k: 'etapes',
      items: LSR_NOMS.map((n) => ({ titre: n })),
    },
  ],
};

const telephone: Carte[] = [
  { icone: 'Car', titre: 'Je conduis', ton: 'interdit', picto: 'P013' },
  {
    icone: 'PersonStanding',
    titre: 'Je marche en zone de coactivité',
    ton: 'interdit',
    picto: 'P013',
  },
  { icone: 'Footprints', titre: 'Je suis dans les escaliers', ton: 'interdit', picto: 'P013' },
];

const cohabitation: Bloc[] = [
  {
    k: 'alerte',
    ton: 'attention',
    titre: 'Cohabitation',
    texte: 'Le chariot élévateur est toujours prioritaire.',
    picto: 'W014',
  },
  {
    k: 'balisage',
    items: [
      { motif: 'pieton', titre: 'Zone piétonne', texte: 'Réservée aux piétons' },
      { motif: 'passage', titre: 'Passage piéton', texte: 'Cohabitation piéton / CEF' },
    ],
  },
];

const circulation: Chapitre = {
  id: 'circulation',
  titre: 'Circulation et balisage',
  court: 'Circulation',
  icone: 'Forklift',
  couleur: C.orange,
  image: U.course,
  blocs: [
    ...cohabitation,
    {
      k: 'cartes',
      titre: 'LSR n°4 « Trafic »',
      items: [
        {
          icone: 'Car',
          titre: 'Ceinture attachée',
          texte: 'Véhicule ou chariot',
          ton: 'ok',
          picto: 'M020',
        },
        {
          icone: 'Phone',
          titre: 'Pas de téléphone en conduisant',
          ton: 'interdit',
          picto: 'P013',
        },
      ],
    },
    { k: 'cartes', titre: 'Je n’utilise pas mon téléphone quand :', items: telephone },
    {
      k: 'balisage',
      items: [
        {
          motif: 'rouge',
          titre: 'Balisage rouge et blanc',
          texte: 'Chantier : personnes du projet uniquement.',
        },
        {
          motif: 'jaune',
          titre: 'Balisage jaune et noir',
          texte: 'Danger en cours : interdit sans autorisation écrite.',
        },
      ],
    },
    {
      k: 'alerte',
      ton: 'attention',
      titre: 'Zones machines',
      texte: 'Habilitation H0/B0 minimum pour y entrer (sauf visiteurs accompagnés).',
      picto: 'W012',
    },
  ],
};

const circulationVisiteurs: Chapitre = {
  id: 'circulation',
  titre: 'Circulation sur le site',
  court: 'Circulation',
  icone: 'Forklift',
  couleur: C.orange,
  image: U.course,
  blocs: [
    ...cohabitation,
    { k: 'cartes', titre: 'Je n’utilise pas mon téléphone quand :', items: telephone },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Construction',
          titre: 'Je n’encombre pas les voies de circulation',
          ton: 'interdit',
          picto: 'P023',
        },
      ],
    },
  ],
};

const incendie: Chapitre = {
  id: 'incendie',
  titre: 'Conduite à tenir en cas d’incendie',
  court: 'Incendie',
  icone: 'Flame',
  couleur: C.rouge,
  image: U.feu,
  blocs: [
    {
      k: 'alerte',
      ton: 'info',
      texte: 'Dès mon arrivée, je repère les plans d’évacuation et les extincteurs.',
    },
    {
      k: 'etapes',
      titre: '🔥 Je suis témoin d’un début d’incendie',
      items: [
        {
          titre: 'Je déclenche l’alerte',
          texte: 'J’appuie sur un déclencheur manuel (DM).',
        },
        {
          titre: 'Si je sais le faire, j’utilise un extincteur',
        },
        {
          titre: 'Sinon, j’appelle les pompiers',
          texte: '18 ou 112 : lieu et cause. Je ne raccroche pas le premier.',
        },
        {
          titre: 'J’évacue et je préviens les autres',
        },
      ],
    },
    {
      k: 'etapes',
      titre: '🔔 Si l’alarme retentit',
      items: [
        { titre: 'J’évacue dans le calme', texte: 'Je suis les guides et serre-files.' },
        { titre: 'Je rejoins le point de rassemblement', texte: 'Et j’attends les consignes.' },
      ],
    },
    {
      k: 'chiffres',
      items: [
        { valeur: '18', label: 'Pompiers', ton: 'interdit' },
        { valeur: '112', label: 'Depuis un portable', ton: 'interdit' },
        { valeur: 'P', label: 'Rassemblement : parking visiteurs', ton: 'evac' },
      ],
    },
  ],
};

const accident: Chapitre = {
  id: 'accident',
  titre: 'Conduite à tenir en cas d’accident',
  court: 'Accident',
  icone: 'HeartPulse',
  couleur: '#B91C1C',
  image: U.accident,
  blocs: [
    {
      k: 'pas',
      colonnes: [
        {
          titre: 'Protéger',
          icone: 'Shield',
          couleur: '#2563EB',
          points: [
            'Je ne m’expose pas.',
            'J’arrête la machine ou je coupe le courant.',
            'Je ne touche pas une personne électrisée.',
            'Je ne déplace pas la victime (sauf danger).',
          ],
        },
        {
          titre: 'Alerter',
          icone: 'Phone',
          couleur: '#EA580C',
          points: [
            'Je préviens le SST ou j’appelle le 18 / 15 / 112.',
            'Lieu, nombre de victimes, circonstances.',
            'Je raccroche quand on me le dit.',
          ],
        },
        {
          titre: 'Secourir',
          icone: 'HeartPulse',
          couleur: '#16A34A',
          points: [
            'Saigne ? Parle ? Respire ? J’informe le SST.',
            'Les SST utilisent le défibrillateur.',
          ],
        },
      ],
    },
    {
      k: 'alerte',
      ton: 'interdit',
      texte: 'Je n’emmène jamais moi-même un blessé à l’hôpital.',
    },
    {
      k: 'chiffres',
      items: [
        { valeur: '18', label: 'Pompiers', ton: 'interdit' },
        { valeur: '15', label: 'SAMU', ton: 'interdit' },
        { valeur: '112', label: 'Depuis un portable', ton: 'interdit' },
      ],
    },
  ],
};

const environnement: Chapitre = {
  id: 'environnement',
  titre: 'Les bons gestes environnement',
  court: 'Environnement',
  icone: 'Recycle',
  couleur: C.vert,
  image: U.mascotte,
  blocs: [
    {
      k: 'alerte',
      ton: 'attention',
      texte: 'Ici, le tri est différent de la maison !',
    },
    {
      k: 'bacs',
      items: [
        {
          nom: 'Papier / Carton',
          couleur: '#2563EB',
          oui: ['Papier et carton non souillés'],
          non: ['Essuie-tout, mouchoir', 'Gobelet carton'],
        },
        { nom: 'Autres déchets', couleur: '#1F2937', oui: ['Essuie-tout, mouchoir', 'Le reste'] },
        {
          nom: 'Bouteille plastique / Canette',
          couleur: '#EAB308',
          oui: ['Bouteilles plastiques', 'Canettes'],
          non: ['Emballage alimentaire'],
        },
      ],
      autres: [
        { icone: 'CupSoda', titre: 'Gobelet en carton', ou: 'Collecteur à gobelets' },
        { icone: 'Coffee', titre: 'Capsule de café', ou: 'Bac à capsules près des machines' },
        { icone: 'Disc', titre: 'Dosette Senseo', ou: 'Bac à dosettes près de la machine' },
        { icone: 'Cigarette', titre: 'Mégot', ou: 'Cendrier' },
      ],
    },
  ],
};

const surete: Chapitre = {
  id: 'surete',
  titre: 'Consignes générales de sûreté',
  court: 'Sûreté',
  icone: 'Lock',
  couleur: C.cyan,
  image: U.mascotte,
  blocs: [
    {
      k: 'cartes',
      items: [
        { icone: 'Video', titre: 'Site sous vidéo protection', ton: 'info' },
        {
          icone: 'Camera',
          titre: 'Prise de vue interdite',
          texte: 'Photo et vidéo interdites, sauf accord d’un responsable IMECA.',
          ton: 'interdit',
          picto: 'P029',
        },
        {
          icone: 'FileLock',
          titre: 'Documents',
          texte: 'Aucun document ne sort sans autorisation.',
          ton: 'interdit',
        },
        {
          icone: 'IdCard',
          titre: 'Accès restreint',
          texte: 'Uniquement les zones ouvertes par votre badge.',
          ton: 'interdit',
          picto: 'P080',
        },
        {
          icone: 'Monitor',
          titre: 'Sûreté informatique',
          texte: 'Formation GEP008 avant tout accès au réseau.',
          ton: 'attention',
        },
      ],
    },
  ],
};

const infos: Chapitre = {
  id: 'infos',
  titre: 'Informations pratiques',
  court: 'Infos pratiques',
  icone: 'Utensils',
  couleur: C.rose,
  image: U.mascotte,
  blocs: [
    {
      k: 'cartes',
      titre: 'Espaces restauration',
      items: [
        {
          icone: 'Utensils',
          titre: 'Restaurant self-service',
          texte: '11h45–13h30, en tenue de ville.',
        },
        {
          icone: 'Microwave',
          titre: 'Réfectoire',
          texte: 'Frigo, micro-ondes, fontaine.',
        },
        { icone: 'Trees', titre: 'Pique-nique' },
        { icone: 'CupSoda', titre: 'Distributeurs' },
      ],
    },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Cigarette',
          titre: 'Zone fumeur',
          texte: 'Sous l’auvent, près de l’entrée.',
          ton: 'info',
        },
        {
          icone: 'Wine',
          titre: 'Alcool et stupéfiants interdits',
          texte: 'Contrôles possibles.',
          ton: 'interdit',
          picto: 'P043',
        },
      ],
    },
  ],
};

const engagement: Chapitre = {
  id: 'engagement',
  titre: 'Votre engagement sécurité',
  court: 'Engagement',
  icone: 'Handshake',
  couleur: C.marine,
  image: U.mascotte,
  blocs: [
    {
      k: 'engagement',
      lignes: ['Je respecte les consignes de ce livret.', 'Tout manquement peut être sanctionné.'],
      coche: 'Je m’engage',
    },
  ],
};

const INTERVENANTS: Chapitre[] = [
  bienvenue('intervenants et salariés'),
  acces,
  epi,
  reglement,
  lsr,
  circulation,
  incendie,
  accident,
  environnement,
  surete,
  infos,
  engagement,
];

const VISITEURS: Chapitre[] = [
  bienvenue('visiteurs'),
  acces,
  lsrResume,
  epi,
  circulationVisiteurs,
  incendie,
  accident,
  environnement,
  surete,
  infos,
  engagement,
];

// ───────────────────────── Transporteurs (FR / EN / ES) ─────────────────────────

interface TexteTransport {
  bienvenue: [string, string, string[]];
  plan: [string, string, string[]];
  incendie: [string, string, string, string[], string, string];
  site: [string, string, string[], string, string[]];
  epi: [string, string, string[], string];
  chargement: [string, string, string[]];
  dechargement: [string, string, string[]];
  accident: [string, string, [string, string[]][]];
  fin: [string, string, string[], string];
}

const T: Record<Langue, TexteTransport> = {
  fr: {
    bienvenue: [
      'Bienvenue à IMECA',
      'Bienvenue',
      [
        'Lisez les règles de sécurité.',
        'Répondez au questionnaire.',
        '80 % de bonnes réponses pour entrer.',
      ],
    ],
    plan: [
      'Plan du site',
      'Plan',
      [
        'Parking attente camion',
        'Toilettes',
        'Point de rassemblement',
        'Issues de secours',
        'Déclencheur manuel',
        'Extincteurs',
        'Robinets incendie armés',
        'Kit absorbant',
      ],
    ],
    incendie: [
      'Règles générales · Incendie',
      'Incendie',
      'Témoin d’un début d’incendie',
      [
        'J’appuie sur un déclencheur manuel.',
        'J’éteins le feu si je sais le faire, sinon j’appelle le 18 / 112.',
        'J’évacue vers le point de rassemblement.',
      ],
      'L’alarme retentit',
      'J’évacue au calme vers le parking visiteurs.',
    ],
    site: [
      'Règles générales · Site',
      'Site',
      [
        'Fumer',
        'Prendre des photos',
        'Claquettes ou chaussures ouvertes',
        'Entrer dans les cellules de montage',
      ],
      'À respecter',
      [
        'Stationner devant le gonfleur sans gêner',
        'Pas de téléphone en roulant ou en marchant',
        '20 km/h maximum',
        'Ne pas franchir le balisage',
      ],
    ],
    epi: [
      'Règles générales · EPI',
      'EPI',
      ['Chaussures de sécurité', 'Gilet de haute visibilité', 'Gants pour l’arrimage', 'Casque'],
      'Casque obligatoire dès que le pont roulant est utilisé.',
    ],
    chargement: [
      'Règles générales · Chargement',
      'Chargement',
      [
        'Zone de chargement dégagée.',
        'Portes : à l’arrêt, moteur coupé, frein serré.',
        'Sangles en bon état, charge bien répartie.',
        'Seul le conducteur descend. Pas d’animaux.',
        'Restez loin des engins de manutention.',
        'Un marchepied est à disposition.',
      ],
    ],
    dechargement: [
      'Règles générales · Déchargement',
      'Déchargement',
      [
        'Zone de déchargement dégagée.',
        'Portes : à l’arrêt, moteur coupé, frein serré.',
        'Charge stable avant d’enlever les sangles.',
        'Seul le conducteur descend. Pas d’animaux.',
        'Restez loin des engins de manutention.',
      ],
    ],
    accident: [
      'Règles générales · En cas d’accident',
      'Accident',
      [
        ['Protéger', ['Ne pas s’exposer.', 'Ne pas déplacer la victime (sauf danger).']],
        ['Alerter', ['Secouriste IMECA ou 18 / 15.']],
        ['Secourir', ['Gestes de premiers secours.']],
      ],
    ],
    fin: [
      'Questionnaire',
      'Questionnaire',
      ['Merci ! Place au questionnaire.', '80 % de bonnes réponses pour entrer.'],
      'J’ai pris connaissance des règles',
    ],
  },
  en: {
    bienvenue: [
      'Welcome to IMECA',
      'Welcome',
      ['Read the safety rules.', 'Answer the questionnaire.', '80% correct answers to enter.'],
    ],
    plan: [
      'Site map',
      'Map',
      [
        'Truck waiting parking',
        'Restroom',
        'Assembly point',
        'Emergency exits',
        'Manual fire alarm',
        'Fire extinguishers',
        'Fire hose reels',
        'Absorbent kit',
      ],
    ],
    incendie: [
      'General rules · Fire',
      'Fire',
      'I witness the start of a fire',
      [
        'I press a manual call point.',
        'I put out the fire if I can, otherwise I call 18 / 112.',
        'I evacuate to the assembly point.',
      ],
      'The alarm sounds',
      'I calmly go to the visitor car park.',
    ],
    site: [
      'General rules · Site',
      'Site',
      ['Smoking', 'Taking photos', 'Flip-flops or open shoes', 'Entering the assembly cells'],
      'To respect',
      [
        'Park in front of the inflator, without blocking',
        'No phone while driving or walking',
        '20 km/h maximum',
        'Do not cross the markings',
      ],
    ],
    epi: [
      'General rules · PPE',
      'PPE',
      ['Safety shoes', 'High-visibility vest', 'Gloves for lashing', 'Helmet'],
      'Helmet mandatory when the overhead crane is used.',
    ],
    chargement: [
      'General rules · Truck loading',
      'Loading',
      [
        'Loading area clear.',
        'Doors: vehicle stopped, engine off, handbrake on.',
        'Straps in good condition, load well distributed.',
        'Only the driver gets out. No pets.',
        'Stay away from handling equipment.',
        'A step stool is available.',
      ],
    ],
    dechargement: [
      'General rules · Truck unloading',
      'Unloading',
      [
        'Unloading area clear.',
        'Doors: vehicle stopped, engine off, handbrake on.',
        'Load stable before removing the straps.',
        'Only the driver gets out. No pets.',
        'Stay away from handling equipment.',
      ],
    ],
    accident: [
      'General rules · In the event of an accident',
      'Accident',
      [
        ['Protect', ['Do not expose yourself.', 'Do not move the victim (unless in danger).']],
        ['Alert', ['IMECA first aider or 18 / 15.']],
        ['Rescue', ['First aid.']],
      ],
    ],
    fin: [
      'Questionnaire',
      'Questionnaire',
      ['Thank you! Now the questionnaire.', '80% correct answers to enter.'],
      'I have read the rules',
    ],
  },
  es: {
    bienvenue: [
      'Bienvenidos a IMECA',
      'Bienvenida',
      [
        'Lea las normas de seguridad.',
        'Responda al cuestionario.',
        '80 % de respuestas correctas para entrar.',
      ],
    ],
    plan: [
      'Mapa del sitio',
      'Mapa',
      [
        'Aparcamiento de espera de camiones',
        'Aseos',
        'Punto de encuentro',
        'Salidas de emergencia',
        'Pulsador manual de alarma',
        'Extintores',
        'Bocas de incendio equipadas',
        'Kit absorbente',
      ],
    ],
    incendie: [
      'Reglas generales · Fuego',
      'Fuego',
      'Soy testigo de un inicio de fuego',
      [
        'Pulso un pulsador manual.',
        'Apago el fuego si sé hacerlo, si no llamo al 18 / 112.',
        'Evacúo al punto de encuentro.',
      ],
      'Suena la alarma',
      'Voy con calma al aparcamiento de visitantes.',
    ],
    site: [
      'Reglas generales · Sitio',
      'Sitio',
      ['Fumar', 'Hacer fotos', 'Chanclas o zapatos abiertos', 'Entrar en las celdas de montaje'],
      'A respetar',
      [
        'Aparcar delante del inflador sin molestar',
        'Sin teléfono al conducir o caminar',
        '20 km/h máximo',
        'No cruce las marcas',
      ],
    ],
    epi: [
      'Reglas generales · EPI',
      'EPI',
      ['Zapatos de seguridad', 'Chaleco de alta visibilidad', 'Guantes de amarre', 'Casco'],
      'Casco obligatorio si se usa el puente grúa.',
    ],
    chargement: [
      'Reglas generales · Carga',
      'Carga',
      [
        'Zona de carga despejada.',
        'Puertas: vehículo parado, motor apagado, freno echado.',
        'Correas en buen estado, carga bien repartida.',
        'Solo baja el conductor. Sin animales.',
        'Lejos de los equipos de manipulación.',
        'Hay un escalón disponible.',
      ],
    ],
    dechargement: [
      'Reglas generales · Descarga',
      'Descarga',
      [
        'Zona de descarga despejada.',
        'Puertas: vehículo parado, motor apagado, freno echado.',
        'Carga estable antes de quitar las correas.',
        'Solo baja el conductor. Sin animales.',
        'Lejos de los equipos de manipulación.',
      ],
    ],
    accident: [
      'Reglas generales · En caso de accidente',
      'Accidente',
      [
        ['Proteger', ['No exponerse.', 'No mover a la víctima (salvo peligro).']],
        ['Alertar', ['Socorrista IMECA o 18 / 15.']],
        ['Socorrer', ['Primeros auxilios.']],
      ],
    ],
    fin: [
      'Cuestionario',
      'Cuestionario',
      ['¡Gracias! Ahora el cuestionario.', '80 % de respuestas correctas para entrar.'],
      'He leído las normas',
    ],
  },
};

const ICONES_SITE = ['Cigarette', 'Camera', 'Footprints', 'DoorOpen'];
const ICONES_SITE2 = ['Truck', 'Phone', 'Gauge', 'Construction'];
const ICONES_EPI = ['Footprints', 'Shirt', 'Hand', 'HardHat'];
// Vrais pictogrammes (ISO 7010) quand il en existe un.
const PICTOS_SITE = ['P002', 'P029', undefined, 'P080'];
const PICTOS_SITE2 = [undefined, 'P013', 'vitesse-20.svg', 'P004'];
const PICTOS_EPI = ['M008', 'M015', 'M009', 'M014'];

function transporteurs(l: Langue): Chapitre[] {
  const t = T[l];
  const [titreAcc, courtAcc, cols] = t.accident;
  return [
    {
      id: 'bienvenue',
      titre: t.bienvenue[0],
      court: t.bienvenue[1],
      icone: 'Truck',
      couleur: C.marine,
      image: U.camion,
      blocs: [{ k: 'etapes', items: t.bienvenue[2].map((x) => ({ titre: x })) }],
    },
    {
      id: 'plan',
      titre: t.plan[0],
      court: t.plan[1],
      icone: 'Map',
      couleur: C.bleu,
      image: U.mascotte,
      blocs: [{ k: 'plan', langue: l, legende: t.plan[2] }],
    },
    {
      id: 'incendie',
      titre: t.incendie[0],
      court: t.incendie[1],
      icone: 'Flame',
      couleur: C.rouge,
      image: U.feu,
      blocs: [
        {
          k: 'etapes',
          titre: `🔥 ${t.incendie[2]}`,
          items: t.incendie[3].map((x) => ({ titre: x })),
        },
        { k: 'etapes', titre: `🔔 ${t.incendie[4]}`, items: [{ titre: t.incendie[5] }] },
        {
          k: 'chiffres',
          items: [
            {
              valeur: '18',
              label: l === 'fr' ? 'Pompiers' : l === 'en' ? 'Fire' : 'Bomberos',
              ton: 'interdit',
            },
            {
              valeur: '112',
              label: l === 'fr' ? 'Urgences' : l === 'en' ? 'Emergency' : 'Emergencias',
              ton: 'interdit',
            },
          ],
        },
      ],
    },
    {
      id: 'site',
      titre: t.site[0],
      court: t.site[1],
      icone: 'Ban',
      couleur: C.orange,
      image: U.course,
      blocs: [
        {
          k: 'cartes',
          titre: l === 'fr' ? 'Interdit' : l === 'en' ? 'Forbidden' : 'Prohibido',
          items: t.site[2].map((x, i) => ({
            icone: ICONES_SITE[i],
            titre: x,
            ton: 'interdit' as Ton,
            picto: PICTOS_SITE[i],
          })),
        },
        {
          k: 'cartes',
          titre: t.site[3],
          items: t.site[4].map((x, i) => ({
            icone: ICONES_SITE2[i],
            titre: x,
            // Stationner au bon endroit est une obligation ; le reste, des interdictions.
            ton: (i === 0 ? 'ok' : 'interdit') as Ton,
            picto: PICTOS_SITE2[i],
          })),
        },
        { k: 'chiffres', items: [{ valeur: '20 km/h', label: 'max', ton: 'interdit' }] },
      ],
    },
    {
      id: 'epi',
      titre: t.epi[0],
      court: t.epi[1],
      icone: 'HardHat',
      couleur: C.ambre,
      image: U.casque,
      blocs: [
        {
          k: 'cartes',
          items: t.epi[2].map((x, i) => ({
            icone: ICONES_EPI[i],
            titre: x,
            ton: 'ok' as Ton,
            picto: PICTOS_EPI[i],
          })),
        },
        { k: 'alerte', ton: 'ok', texte: t.epi[3], picto: 'M014' },
      ],
    },
    {
      id: 'chargement',
      titre: t.chargement[0],
      court: t.chargement[1],
      icone: 'Package',
      couleur: C.violet,
      image: U.camion,
      blocs: [{ k: 'etapes', items: t.chargement[2].map((x) => ({ titre: x })) }],
    },
    {
      id: 'dechargement',
      titre: t.dechargement[0],
      court: t.dechargement[1],
      icone: 'Truck',
      couleur: C.cyan,
      image: U.camion,
      blocs: [{ k: 'etapes', items: t.dechargement[2].map((x) => ({ titre: x })) }],
    },
    {
      id: 'accident',
      titre: titreAcc,
      court: courtAcc,
      icone: 'HeartPulse',
      couleur: '#B91C1C',
      image: U.accident,
      blocs: [
        {
          k: 'pas',
          colonnes: cols.map(([titre, points], i) => ({
            titre,
            points,
            icone: ['Shield', 'Phone', 'HeartPulse'][i],
            couleur: ['#2563EB', '#EA580C', '#16A34A'][i],
          })),
        },
        {
          k: 'chiffres',
          items: [
            {
              valeur: '18',
              label: l === 'fr' ? 'Pompiers' : l === 'en' ? 'Fire' : 'Bomberos',
              ton: 'interdit',
            },
            {
              valeur: '15',
              label: l === 'fr' ? 'SAMU' : l === 'en' ? 'Ambulance' : 'Ambulancia',
              ton: 'interdit',
            },
          ],
        },
      ],
    },
    {
      id: 'questionnaire',
      titre: t.fin[0],
      court: t.fin[1],
      icone: 'ListChecks',
      couleur: C.marine,
      image: U.mascotte,
      blocs: [{ k: 'engagement', lignes: t.fin[2], coche: t.fin[3] }],
    },
  ];
}

export function chapitresDuLivret(id: LivretId, langue: Langue): Chapitre[] {
  if (id === 'intervenants') return INTERVENANTS;
  if (id === 'visiteurs') return VISITEURS;
  return transporteurs(langue);
}
