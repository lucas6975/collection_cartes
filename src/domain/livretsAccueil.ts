// Contenu des livrets d'accueil sécurité, repris des présentations officielles d'IMECA
// (intervenants, visiteurs, transporteurs en FR/EN/ES), réorganisé en chapitres à faire défiler.
import type { Langue, LivretId } from './accueilSecurite';

/** secours : matériel incendie / secours (rouge, sans barre d'interdiction). */
export type Ton = 'ok' | 'interdit' | 'info' | 'attention' | 'secours';

export interface Carte {
  /** Nom d'un pictogramme (voir ICONES dans la page). */
  icone: string;
  titre: string;
  texte?: string;
  ton?: Ton;
}

export type Bloc =
  | { k: 'texte'; texte: string }
  | { k: 'ulysse'; texte: string }
  | { k: 'cartes'; titre?: string; items: Carte[] }
  | { k: 'etapes'; titre?: string; items: { titre: string; texte?: string }[] }
  | { k: 'alerte'; ton: Ton; titre?: string; texte: string }
  | { k: 'image'; src: string; legende?: string }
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
      texte:
        'Bonjour, je suis Ulysse, la mascotte sécurité d’IMECA. La sécurité à IMECA est notre priorité. Suivez mes conseils et soyez acteur de votre sécurité et de celle des autres.',
    },
    {
      k: 'etapes',
      titre: 'À l’issue de cette formation, vous serez capable de :',
      items: [
        { titre: 'Respecter les consignes sécurité et sûreté IMECA' },
        { titre: 'Agir en cas d’urgence' },
        { titre: 'Être acteur de votre prévention et de celle des autres' },
      ],
    },
    {
      k: 'citation',
      titre: 'Le mot de la direction',
      lignes: [
        'Notre démarche s’inscrit dans l’objectif Groupe « 100 % santé sécurité ».',
        'Chaque personne est unique.',
        'Sa santé et sa sécurité sont primordiales.',
      ],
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
          texte:
            'Vous êtes client ou votre visite est inférieure à 1 journée : utilisez le parking visiteurs situé devant le poste d’accueil.',
          ton: 'info',
        },
        {
          icone: 'SquareParking',
          titre: 'Second parking',
          texte:
            'Vous êtes intervenant et votre visite est supérieure à 1 journée : utilisez le second parking situé après le portail.',
          ton: 'info',
        },
        { icone: 'Bike', titre: 'Un parking 2 roues est disponible' },
        { icone: 'Lock', titre: 'Un local vélo sécurisé est disponible' },
      ],
    },
    { k: 'image', src: 'accueil-securite/parkings.webp', legende: 'Les parkings du site' },
    {
      k: 'chiffres',
      items: [
        { valeur: '20 km/h', label: 'Vitesse limitée', ton: 'interdit' },
        { valeur: '⟲ P', label: 'Stationnement impérativement en marche arrière', ton: 'info' },
      ],
    },
    {
      k: 'cartes',
      titre: 'Informations',
      items: [
        {
          icone: 'Lock',
          titre: 'Parking fermé',
          texte: 'Le parking devra être fermé ou refermé en dehors des heures d’ouverture.',
        },
        {
          icone: 'Clock',
          titre: 'Ouverture automatique du portail',
          texte:
            'Du lundi au vendredi de 6h00 à 9h00, de 11h45 à 14h00, puis de 16h00 à 18h00. Sinon, il faut utiliser le badge.',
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
        { icone: 'Footprints', titre: 'Chaussures de sécurité', texte: 'Obligatoires', ton: 'ok' },
        { icone: 'Ear', titre: 'Protections auditives', texte: 'Obligatoires', ton: 'ok' },
        { icone: 'Shirt', titre: 'Vêtements visibles', texte: 'Obligatoires', ton: 'ok' },
      ],
    },
    {
      k: 'cartes',
      titre: 'Port spécifique',
      items: [
        { icone: 'Hand', titre: 'Gants de protection' },
        { icone: 'HardHat', titre: 'Casquette renforcée' },
        { icone: 'Zap', titre: 'Tenue ARC-FLASH' },
      ],
    },
    {
      k: 'alerte',
      ton: 'info',
      titre: 'Femmes enceintes ou allaitantes',
      texte:
        'Dans le cadre de ses actions de prévention santé/sécurité, IMECA s’assure que les émanations issues des phases de vulcanisation sont en dessous des seuils légaux. Certaines substances contenant des traces d’agent CMR (cancérigène, mutagène et/ou reprotoxique) peuvent être émises ou subsister lors de ces phases. C’est pourquoi nous conseillons aux femmes enceintes ou allaitantes, qui seraient amenées à se déplacer dans les cellules de montage, de se rapprocher du service du personnel ou de leur médecin du travail.',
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
        'Les dispositions relatives à l’hygiène et la sécurité du règlement intérieur de l’entreprise utilisatrice sont applicables à tous les travailleurs de l’établissement, y compris aux salariés des entreprises extérieures pendant la durée de la prestation. Ces dispositions sont régulièrement affichées dans les locaux (hall d’entrée) et il est demandé explicitement aux salariés des entreprises extérieures d’en prendre connaissance.',
    },
    {
      k: 'texte',
      texte:
        'Extrait du règlement intérieur : pour les personnes de l’atelier, le personnel de maintenance du bâtiment et les intervenants sur machine.',
    },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Gem',
          titre: 'Bijoux interdits',
          texte:
            'Bagues, alliances, collier, bracelets, boucles d’oreilles PENDANTES et piercing, y compris les bracelets montres.',
          ton: 'interdit',
        },
        {
          icone: 'Shirt',
          titre: 'Vêtements flottants interdits',
          texte: 'Les cravates et tout type de vêtements flottants sont également prohibés.',
          ton: 'interdit',
        },
        {
          icone: 'Scissors',
          titre: 'Cheveux longs attachés',
          texte: 'Les cheveux longs doivent être tenus attachés, remontés et non pendants.',
          ton: 'attention',
        },
        {
          icone: 'Watch',
          titre: 'Montres connectées médicales',
          texte:
            'Le port des montres connectées à dispositifs médicaux pourra être autorisé après validation par le médecin du travail et l’entreprise.',
          ton: 'info',
        },
        {
          icone: 'Link',
          titre: 'Tour de cou (atelier)',
          texte:
            'Toléré s’il est muni d’un système détachable de sécurité (anti-étranglement). Lors des interventions sur machine, le tour de cou doit être rangé dans la veste.',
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
      regle:
        'Je n’exécute que les tâches pour lesquelles j’ai été formé, validé et autorisé, afin de travailler en toute sécurité. J’établis et gère un plan de prévention avec les sous-traitants qui sont sous ma supervision.',
      concerne:
        'L’utilisation des ponts, des chariots élévateurs, des gerbeurs, le travail sur armoires électriques… Si je dois superviser des sous-traitants, je dois m’assurer qu’un plan de prévention est réalisé.',
      nota: 'L’utilisation des outils électroportatifs est strictement interdite aux stagiaires et aux alternants.',
    },
    {
      k: 'regle',
      numero: 2,
      titre: 'Intégrité des dispositifs de sécurité',
      icone: 'Shield',
      regle:
        'Je ne désactive, ne modifie ou ne contourne jamais un dispositif ou un équipement de sécurité sans une évaluation fiable des risques, effectuée par une personne compétente, et la mise en œuvre d’une méthode autorisée pour agir en toute sécurité.',
      concerne:
        'Les sécurités machines, mais aussi la non-obstruction des issues de secours et des RIA. Les DM et extincteurs doivent être facilement accessibles, le DATI doit être porté en cas de travail isolé.',
    },
    {
      k: 'regle',
      numero: 3,
      titre: 'LOTOTO',
      icone: 'Lock',
      regle:
        'J’applique strictement les procédures LOTOTO (Lock-out / Tag-out / Try-out) pour les interventions hors production (maintenance, réglage, nettoyage…) sur toute machine ou équipement. Si la procédure standard n’est pas applicable, je m’assure qu’une évaluation fiable des risques est réalisée par une personne compétente et que les actions autorisées sont mises en œuvre.',
      concerne:
        'Les personnes doivent être formées et équipées du kit pour pouvoir procéder aux opérations de consignation.',
    },
    {
      k: 'regle',
      numero: 4,
      titre: 'Trafic',
      icone: 'Forklift',
      regle:
        'Je respecte le plan et les règles de circulation pour les piétons, les cyclistes, les conducteurs d’appareils mobiles de manutention et les véhicules dans les zones à haut risque identifiées dans la cartographie du site.',
      concerne:
        'Le respect des allées de circulation (balisage), que ce soit à l’atelier (CEF prioritaire dans les zones de cohabitation), dans le parking d’IMECA ou en déplacement (voyage).',
    },
    {
      k: 'regle',
      numero: 5,
      titre: 'Interventions spécifiques',
      icone: 'Flame',
      regle:
        'J’applique strictement les règles et procédures pour les interventions à haut risque : travail par point chaud, travaux sur les systèmes de distribution électrique, travail en espace confiné, travail en hauteur, travail en zone d’atmosphère explosive, manutention et travail autour de charges lourdes suspendues.',
      concerne:
        'Pour les points chauds, le permis de feu doit être rédigé. Cela comprend également le travail sur plateforme. Suivant la typologie du chantier, un plan de prévention ou une analyse de risque sera nécessaire.',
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
  { icone: 'Car', titre: 'Je conduis', ton: 'interdit' },
  {
    icone: 'PersonStanding',
    titre: 'Je marche dans les zones de coactivité',
    texte: 'Atelier, parking, cour de réception',
    ton: 'interdit',
  },
  { icone: 'Footprints', titre: 'Je me déplace dans les escaliers', ton: 'interdit' },
];

const cohabitation: Bloc[] = [
  {
    k: 'alerte',
    ton: 'attention',
    titre: 'Priorité dans les zones de cohabitation',
    texte: 'Le chariot élévateur est prioritaire dans les zones de cohabitation.',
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
      titre: 'Port de la ceinture obligatoire (CEF) — la LSR n°4 « Trafic » impose :',
      items: [
        { icone: 'Signpost', titre: 'Le respect des règles de circulation sur site', ton: 'ok' },
        {
          icone: 'Car',
          titre: 'Le port de la ceinture',
          texte: 'Lorsque le véhicule ou l’engin en est équipé',
          ton: 'ok',
        },
        {
          icone: 'Phone',
          titre: 'L’interdiction du téléphone pendant la conduite',
          ton: 'interdit',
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
          texte: 'Périmètre du chantier. Accès limité aux personnes concernées par le projet.',
        },
        {
          motif: 'jaune',
          titre: 'Balisage jaune et noir',
          texte:
            'Zone d’opération dangereuse en cours. Accès strictement interdit sauf autorisation écrite sur panneau jaune.',
        },
      ],
    },
    {
      k: 'alerte',
      ton: 'attention',
      titre: 'Règle de balisage des machines',
      texte:
        'Formation électrique H0/B0 minimum pour accéder aux zones d’opérations dangereuses (hors visiteurs accompagnés). Le port des chaussures de sécurité est obligatoire dans les ateliers et la réception.',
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
      titre: 'Je prends ma sécurité en main',
      texte:
        'Je prends connaissance des plans d’évacuation et de l’emplacement des extincteurs dès mon arrivée sur le site.',
    },
    {
      k: 'etapes',
      titre: '🔥 Je suis témoin d’un début d’incendie',
      items: [
        {
          titre: 'Je déclenche l’alerte',
          texte:
            'En appuyant sur un « DM » (déclencheur manuel). Les sirènes retentissent sans discontinuer pendant 5 minutes.',
        },
        {
          titre: 'J’essaie de l’enrayer, si j’en suis capable',
          texte: 'Si j’ai été formé ou si j’en suis capable, avec l’extincteur adapté.',
        },
        {
          titre: 'Sinon, je préviens les pompiers',
          texte:
            'Je préviens ou fais prévenir les pompiers en précisant le lieu et la cause du sinistre (18 ou 112 à partir d’un portable). Je ne raccroche jamais le premier.',
        },
        {
          titre: 'J’évacue',
          texte:
            'Je me dirige vers le point de rassemblement en prévenant les personnes rencontrées.',
        },
      ],
    },
    {
      k: 'etapes',
      titre: '🔔 Si l’alarme retentit',
      items: [
        {
          titre: 'J’évacue immédiatement, dans le calme',
          texte:
            'En suivant les consignes des guides et serre-files et selon le plan d’évacuation.',
        },
        {
          titre: 'Je rejoins le point de rassemblement',
          texte: 'Pour être identifié, et j’attends les consignes.',
        },
      ],
    },
    {
      k: 'chiffres',
      items: [
        { valeur: '18', label: 'Pompiers', ton: 'interdit' },
        { valeur: '112', label: 'Depuis un portable', ton: 'interdit' },
        { valeur: 'P', label: 'Point de rassemblement : parking visiteurs', ton: 'ok' },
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
            'Je ne me précipite pas.',
            'Je protège la victime sans m’exposer moi-même.',
            'Si besoin, j’arrête l’installation avec le bouton d’arrêt d’urgence, je débranche l’appareil ou je coupe le courant s’il y a un risque électrique (en aucun cas je ne touche une personne qui s’électrocute).',
            'Je ne déplace pas la victime sauf si elle est exposée à un danger (chute d’objet, flammes, risque d’explosion).',
          ],
        },
        {
          titre: 'Alerter',
          icone: 'Phone',
          couleur: '#EA580C',
          points: [
            'Je préviens immédiatement le SST (Sauveteur Secouriste du Travail) de la zone ou j’appelle les secours : 18 pompiers, 15 SAMU, 112 depuis un portable.',
            'Je précise le lieu, le nombre de victimes et les circonstances de l’accident.',
            'Je ne raccroche que lorsque j’y suis invité.',
          ],
        },
        {
          titre: 'Secourir',
          icone: 'HeartPulse',
          couleur: '#16A34A',
          points: [
            'Si je ne suis pas secouriste du travail, je recherche si la victime saigne, si elle parle, si elle respire, puis j’informe le SST.',
            'Les secouristes sont formés à l’utilisation du défibrillateur.',
          ],
        },
      ],
    },
    {
      k: 'alerte',
      ton: 'interdit',
      texte: 'En aucun cas je ne prends l’initiative d’emmener moi-même le blessé à l’hôpital.',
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
      titre: 'Le tri en entreprise est différent du tri à la maison',
      texte: 'Le tri des déchets est l’affaire de tous !',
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
      k: 'alerte',
      ton: 'info',
      texte: 'La protection de notre patrimoine est un enjeu majeur pour le Groupe Michelin.',
    },
    {
      k: 'cartes',
      items: [
        { icone: 'Video', titre: 'Site sous vidéo protection', ton: 'info' },
        {
          icone: 'Camera',
          titre: 'Prise de vue interdite',
          texte:
            'L’usage des éléments de prise de vue est interdit sur l’ensemble du site (appareil photo, smartphone…). En cas de besoin, référez-vous au personnel IMECA pour qu’un responsable (manager, comité de direction, responsable environnement et prévention) valide la prise de vue.',
          ton: 'interdit',
        },
        {
          icone: 'FileLock',
          titre: 'Documents',
          texte:
            'Aucun document ne doit sortir de l’entreprise sans l’autorisation du référent de ce document.',
          ton: 'interdit',
        },
        {
          icone: 'IdCard',
          titre: 'Accès restreint',
          texte:
            'Votre badge vous donne accès à certaines zones de l’entreprise. Pénétrer dans une zone à laquelle vous n’avez pas accès est formellement INTERDIT.',
          ton: 'interdit',
        },
        {
          icone: 'Monitor',
          titre: 'Sûreté informatique',
          texte:
            'Tout accès à un point d’accès informatique nécessite auparavant une formation spécifique sûreté (GEP008), à demander à votre interlocuteur ou coordinateur IMECA.',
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
          texte: 'Ouvert de 11h45 à 13h30. Tenue de ville obligatoire.',
        },
        {
          icone: 'Microwave',
          titre: 'Réfectoire',
          texte: 'Réfrigérateur, micro-ondes, évier, fontaine à eau.',
        },
        { icone: 'Trees', titre: 'Espace pique-nique' },
        { icone: 'CupSoda', titre: 'Distributeur de boissons et friandises' },
      ],
    },
    {
      k: 'cartes',
      items: [
        {
          icone: 'Cigarette',
          titre: 'Zone fumeur',
          texte:
            'Emplacement disponible pour la cigarette ou la cigarette électronique, sous l’auvent situé près de l’entrée principale.',
          ton: 'info',
        },
        {
          icone: 'Wine',
          titre: 'Alcool et stupéfiants interdits',
          texte: 'Des contrôles peuvent être menés.',
          ton: 'interdit',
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
      lignes: [
        'Je m’engage à respecter les consignes vues dans ce module.',
        'Tout manquement à ces consignes m’expose à des sanctions.',
      ],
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
        'Vous allez passer un accueil sécurité.',
        'À la fin de celui-ci, vous devrez répondre à un questionnaire.',
        'Vous devez avoir 80 % de réponses justes pour pouvoir entrer sur le site.',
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
        'Je déclenche l’alerte à l’aide d’un déclencheur manuel.',
        'Si j’en suis capable, j’essaie d’enrayer le départ de feu, ou je préviens les pompiers (18 ou 112).',
        'J’évacue dans le calme et rejoins le point de rassemblement sur le parking visiteurs.',
      ],
      'L’alarme retentit',
      'J’évacue dans le calme et rejoins le point de rassemblement sur le parking visiteurs.',
    ],
    site: [
      'Règles générales · Site',
      'Site',
      [
        'Interdiction de fumer dans l’enceinte d’IMECA',
        'Interdiction de prendre des photos',
        'Les claquettes / chaussures ouvertes ne sont pas autorisées lors des opérations de chargement / déchargement',
        'Interdiction de pénétrer dans les cellules de montage de l’atelier',
      ],
      'À respecter',
      [
        'Respecter la zone de stationnement (devant le gonfleur) en prenant garde de ne pas gêner la circulation',
        'Ne pas utiliser son téléphone au volant et/ou en se déplaçant',
        'Se déplacer à 20 km/h maximum',
        'Ne pas franchir le balisage',
      ],
    ],
    epi: [
      'Règles générales · EPI',
      'EPI',
      ['Chaussures de sécurité', 'Gilet de haute visibilité', 'Gants pour l’arrimage', 'Casque'],
      'Casque obligatoire pour toute opération nécessitant l’utilisation du pont.',
    ],
    chargement: [
      'Règles générales · Chargement',
      'Chargement',
      [
        'Vérifiez que la zone de chargement est dégagée.',
        'Les ouvertures et fermetures des portes de remorques ou camions doivent s’effectuer véhicule à l’arrêt, moteur coupé, frein à main serré.',
        'Assurez-vous que vos sangles sont en bon état.',
        'Avant d’enlever les sangles, veillez à ce que la charge soit stable.',
        'Seul le conducteur est autorisé à descendre du véhicule.',
        'Les animaux sont interdits sur le site.',
        'Ne restez pas à proximité des engins de manutention.',
        'Répartissez bien les charges et respectez les consignes spécifiques d’IMECA.',
        'Un marchepied est à disposition pour monter dans le camion.',
      ],
    ],
    dechargement: [
      'Règles générales · Déchargement',
      'Déchargement',
      [
        'Vérifiez que la zone de déchargement est dégagée.',
        'Les portes des remorques / camions doivent être ouvertes / fermées lorsque le véhicule est à l’arrêt, moteur coupé, frein à main serré.',
        'Avant d’enlever les sangles, veillez à ce que la charge soit stable.',
        'Seul le conducteur est autorisé à descendre du véhicule.',
        'Les animaux sont interdits sur le site.',
        'Ne restez pas à proximité des engins de manutention.',
        'Un marchepied est à disposition pour monter dans le camion.',
      ],
    ],
    accident: [
      'Règles générales · En cas d’accident',
      'Accident',
      [
        [
          'Protéger',
          [
            'Se protéger sans s’exposer au danger.',
            'Ne pas déplacer la victime sauf en cas de danger imminent.',
          ],
        ],
        ['Alerter', ['Contacter un secouriste IMECA ou les secours (18 pompiers, 15 SAMU).']],
        ['Secourir', ['Appliquer les gestes de premiers secours adaptés.']],
      ],
    ],
    fin: [
      'Questionnaire',
      'Questionnaire',
      [
        'Merci d’avoir pris connaissance de nos règles de sécurité.',
        'Vous allez maintenant devoir répondre à un questionnaire.',
        'Vous devez avoir 80 % de réponses justes pour pouvoir entrer sur le site.',
      ],
      'J’ai pris connaissance des règles',
    ],
  },
  en: {
    bienvenue: [
      'Welcome to IMECA',
      'Welcome',
      [
        'You are about to take a safety induction.',
        'At the end of it, you will have to answer a questionnaire.',
        'You must have 80% of correct answers to be able to enter the site.',
      ],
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
        'I trigger the alarm using a manual call point.',
        'If I am able, I try to stop the fire, or I call the fire department (18 or 112).',
        'I evacuate calmly and go to the assembly point in the visitor car park.',
      ],
      'The alarm sounds',
      'I evacuate calmly and go to the assembly point in the visitor car park.',
    ],
    site: [
      'General rules · Site',
      'Site',
      [
        'No smoking at IMECA',
        'No taking photos',
        'Flip-flops / open shoes are not allowed during loading / unloading operations',
        'No entry into the assembly cells of the workshop',
      ],
      'To respect',
      [
        'Respect the parking area (in front of the inflator) and take care not to obstruct traffic',
        'Do not use your phone while driving and/or walking',
        'Maximum speed 20 km/h',
        'Do not cross the markings',
      ],
    ],
    epi: [
      'General rules · PPE',
      'PPE',
      ['Safety shoes', 'High-visibility vest', 'Gloves for lashing', 'Helmet'],
      'Helmet mandatory for any operation requiring the use of the overhead crane.',
    ],
    chargement: [
      'General rules · Truck loading',
      'Loading',
      [
        'Check that the loading area is clear.',
        'Trailer or truck doors must be opened and closed with the vehicle stationary, engine off, handbrake on.',
        'Make sure that your straps are in good condition.',
        'Before removing the straps, make sure the load is stable.',
        'Only the driver is allowed to get out of the vehicle.',
        'Pets are not allowed on site.',
        'Do not stay near handling equipment.',
        'Distribute the load well and follow IMECA’s specific instructions.',
        'A step stool is available to get into the truck.',
      ],
    ],
    dechargement: [
      'General rules · Truck unloading',
      'Unloading',
      [
        'Check that the unloading area is clear.',
        'Trailer / truck doors must be opened / closed when the vehicle is stationary, engine off, handbrake on.',
        'Before removing the straps, make sure the load is stable.',
        'Only the driver is allowed to get out of the vehicle.',
        'Pets are not allowed on site.',
        'Do not stay near handling equipment.',
        'A step stool is available to get into the truck.',
      ],
    ],
    accident: [
      'General rules · In the event of an accident',
      'Accident',
      [
        [
          'Protect',
          [
            'Protect yourself without exposing yourself to danger.',
            'Do not move the victim unless there is imminent danger.',
          ],
        ],
        [
          'Alert',
          ['Contact an IMECA first aider or the emergency services (18 fire, 15 ambulance).'],
        ],
        ['Rescue', ['Apply appropriate first aid.']],
      ],
    ],
    fin: [
      'Questionnaire',
      'Questionnaire',
      [
        'Thank you for reading our safety rules.',
        'You will now have to answer a questionnaire.',
        'You must have 80% of correct answers to be able to enter the site.',
      ],
      'I have read the rules',
    ],
  },
  es: {
    bienvenue: [
      'Bienvenidos a IMECA',
      'Bienvenida',
      [
        'Va a realizar una acogida de seguridad.',
        'Al final, tendrá que responder a un cuestionario.',
        'Debe tener un 80 % de respuestas correctas para poder entrar en el sitio.',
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
        'Activo la alarma con un pulsador manual.',
        'Si puedo, intento detener el fuego, o llamo a los bomberos (18 o 112).',
        'Evacúo con calma y voy al punto de encuentro en el aparcamiento de visitantes.',
      ],
      'Suena la alarma',
      'Evacúo con calma y voy al punto de encuentro en el aparcamiento de visitantes.',
    ],
    site: [
      'Reglas generales · Sitio',
      'Sitio',
      [
        'Prohibido fumar en los locales de IMECA',
        'Prohibido hacer fotos',
        'No se permiten chanclas / zapatos abiertos durante las operaciones de carga y descarga',
        'Prohibido entrar en las celdas de montaje del taller',
      ],
      'A respetar',
      [
        'Respete la zona de aparcamiento (delante del inflador), procurando no obstaculizar el tráfico',
        'No utilice el teléfono mientras conduce y/o se desplaza',
        'Circular a una velocidad máxima de 20 km/h',
        'No cruce las marcas',
      ],
    ],
    epi: [
      'Reglas generales · EPI',
      'EPI',
      ['Zapatos de seguridad', 'Chaleco de alta visibilidad', 'Guantes de amarre', 'Casco'],
      'Casco obligatorio para cualquier operación que requiera el uso del puente grúa.',
    ],
    chargement: [
      'Reglas generales · Carga',
      'Carga',
      [
        'Compruebe que la zona de carga está despejada.',
        'Las puertas de los remolques y camiones deben abrirse y cerrarse con el vehículo parado, el motor apagado y el freno de mano echado.',
        'Asegúrese de que sus correas están en buen estado.',
        'Antes de retirar las correas, asegúrese de que la carga es estable.',
        'Sólo el conductor está autorizado a salir del vehículo.',
        'No se admiten animales en el recinto.',
        'No permanezca cerca del equipo de manipulación.',
        'Distribuya bien las cargas y siga las instrucciones específicas de IMECA.',
        'Hay un escalón disponible para subir al camión.',
      ],
    ],
    dechargement: [
      'Reglas generales · Descarga',
      'Descarga',
      [
        'Compruebe que la zona de descarga está despejada.',
        'Las puertas de los remolques / camiones deben abrirse / cerrarse con el vehículo parado, el motor apagado y el freno de mano echado.',
        'Antes de retirar las correas, asegúrese de que la carga es estable.',
        'Sólo el conductor está autorizado a salir del vehículo.',
        'No se admiten animales en el recinto.',
        'No permanezca cerca del equipo de manipulación.',
        'Hay un escalón disponible para subir al camión.',
      ],
    ],
    accident: [
      'Reglas generales · En caso de accidente',
      'Accidente',
      [
        [
          'Proteger',
          [
            'Protegerse sin exponerse al peligro.',
            'No mover a la víctima salvo en caso de peligro inminente.',
          ],
        ],
        [
          'Alertar',
          [
            'Contactar con un socorrista de IMECA o con los servicios de emergencia (18 bomberos, 15 ambulancia).',
          ],
        ],
        ['Socorrer', ['Aplicar los primeros auxilios adecuados.']],
      ],
    ],
    fin: [
      'Cuestionario',
      'Cuestionario',
      [
        'Gracias por leer nuestras normas de seguridad.',
        'Ahora tendrá que responder a un cuestionario.',
        'Necesita un 80 % de respuestas correctas para entrar en el sitio.',
      ],
      'He leído las normas',
    ],
  },
};

const ICONES_PLAN = [
  'SquareParking',
  'Toilet',
  'Users',
  'DoorOpen',
  'BellRing',
  'FireExtinguisher',
  'Droplets',
  'Package',
];
const ICONES_SITE = ['Cigarette', 'Camera', 'Footprints', 'DoorOpen'];
const ICONES_SITE2 = ['Truck', 'Phone', 'Gauge', 'Construction'];
const ICONES_EPI = ['Footprints', 'Shirt', 'Hand', 'HardHat'];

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
      blocs: [
        { k: 'image', src: 'accueil-securite/plan-site.webp' },
        {
          k: 'cartes',
          items: t.plan[2].map((x, i) => ({
            icone: ICONES_PLAN[i],
            titre: x,
            ton: (i === 2 || i === 3 ? 'ok' : i >= 4 && i <= 6 ? 'secours' : 'info') as Ton,
          })),
        },
      ],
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
          items: t.site[2].map((x, i) => ({
            icone: ICONES_SITE[i],
            titre: x,
            ton: 'interdit' as Ton,
          })),
        },
        {
          k: 'cartes',
          titre: t.site[3],
          items: t.site[4].map((x, i) => ({
            icone: ICONES_SITE2[i],
            titre: x,
            ton: (i === 1 || i === 3 ? 'interdit' : 'attention') as Ton,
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
          items: t.epi[2].map((x, i) => ({ icone: ICONES_EPI[i], titre: x, ton: 'ok' as Ton })),
        },
        { k: 'alerte', ton: 'attention', texte: t.epi[3] },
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
