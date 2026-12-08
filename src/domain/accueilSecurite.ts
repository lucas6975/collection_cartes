// Accueil sécurité (Espace Sécurité, Lucas et Vincent) : les livrets d'accueil des intervenants,
// des visiteurs et des transporteurs (pages tirées des présentations officielles d'IMECA), puis le
// quiz de fin, avec les réponses marquées comme bonnes dans les présentations.

export type LivretId = 'intervenants' | 'visiteurs' | 'transporteurs';
export type Langue = 'fr' | 'en' | 'es';

export type Question =
  | {
      type: 'unique' | 'multiple';
      texte: string;
      choix: string[];
      /** Index des bonnes réponses. */
      bonnes: number[];
    }
  | {
      type: 'tri';
      texte: string;
      /** Ce qu'il faut trier. */
      elements: string[];
      bacs: { nom: string; detail: string; couleur: string }[];
      /** Pour chaque élément, l'index de son bac. */
      bonnes: number[];
    };

/** Une réponse : les choix cochés, ou, pour le tri, le bac choisi pour chaque élément (-1 : rien). */
export type Reponse = number[];

/** Il faut 80 % de bonnes réponses (règle des transporteurs, appliquée à tous). */
export const SEUIL_REUSSITE = 0.8;

const BACS_FR = [
  { nom: 'Bac bleu', detail: 'Papier · carton', couleur: '#2563EB' },
  { nom: 'Bac noir', detail: 'Ordures', couleur: '#1F2937' },
  { nom: 'Bac jaune', detail: 'Plastiques · canettes', couleur: '#EAB308' },
];

const TRI_DECHETS: Question = {
  type: 'tri',
  texte: 'Triez les déchets dans les bonnes poubelles.',
  elements: [
    'Papier',
    'Carton',
    'Essuie-tout / mouchoirs',
    'Autres déchets',
    'Bouteilles plastiques / canettes',
  ],
  bacs: BACS_FR,
  bonnes: [0, 0, 1, 1, 2],
};

const COHABITATION: Question = {
  type: 'unique',
  texte:
    'Dans une zone de cohabitation (atelier, parking, cour de réception) entre piétons et véhicules (chariots élévateurs, voitures, camions, gerbeurs), qui est prioritaire ?',
  choix: ['Le véhicule motorisé', 'Le piéton'],
  bonnes: [0],
};

const QUIZ_INTERVENANTS: Question[] = [
  {
    type: 'multiple',
    texte: 'Avant d’entrer dans l’atelier, quels EPI dois-je m’assurer de porter ?',
    choix: [
      'Chaussures de sécurité',
      'Gilet de sécurité ou vêtements visibles',
      'Protections auditives',
    ],
    bonnes: [0, 1, 2],
  },
  {
    type: 'unique',
    texte:
      'Selon la règle LSR n°1 « Formation & Autorisation », que dois-je impérativement respecter avant d’exécuter une tâche sur le site ?',
    choix: [
      'Je peux réaliser n’importe quelle tâche si je pense savoir la faire',
      'Je n’exécute que les tâches pour lesquelles j’ai été formé, validé et autorisé',
      'Je peux utiliser les équipements (ponts, chariots élévateurs, gerbeurs, armoires électriques…) même sans autorisation si un collègue m’explique rapidement',
    ],
    bonnes: [1],
  },
  COHABITATION,
  {
    type: 'unique',
    texte: 'Quand je dois entrer ou sortir d’une cellule, par quelle porte puis-je passer ?',
    choix: ['Par la porte sectionnelle', 'Par l’accès piéton'],
    bonnes: [1],
  },
  TRI_DECHETS,
];

const QUIZ_VISITEURS: Question[] = [
  {
    type: 'multiple',
    texte:
      'Si je vois l’accès à un dispositif de sécurité (issues de secours, extincteurs, déclencheurs d’alarme incendie) encombré, que dois-je faire ?',
    choix: ['Le signaler', 'Rien', 'Si c’est possible et si j’en suis capable, je dégage l’accès'],
    bonnes: [0, 2],
  },
  COHABITATION,
  {
    type: 'multiple',
    texte: 'Je n’utilise pas mon téléphone quand :',
    choix: [
      'Je conduis',
      'Je marche dans les zones de cohabitation / coactivité (atelier, parking, cour de réception)',
      'Je me déplace dans les escaliers',
    ],
    bonnes: [0, 1, 2],
  },
  {
    type: 'unique',
    texte: 'En tant que visiteur, ai-je le droit d’être dans une zone balisée jaune et noir ?',
    choix: ['Oui', 'Non'],
    bonnes: [1],
  },
  TRI_DECHETS,
];

const vf = (texte: string, vrai: string, faux: string, bonne: 0 | 1): Question => ({
  type: 'unique',
  texte,
  choix: [vrai, faux],
  bonnes: [bonne],
});

const QUIZ_TRANSPORTEURS: Record<Langue, Question[]> = {
  fr: [
    {
      type: 'unique',
      texte: 'Quelle est la vitesse maximale autorisée sur le site ?',
      choix: ['15 km/h', '20 km/h', '30 km/h'],
      bonnes: [1],
    },
    {
      type: 'multiple',
      texte: 'Quels EPI dois-je porter lors de l’arrimage dans la cour de réception ?',
      choix: ['Gilet haute visibilité', 'Casque', 'Gants', 'Chaussures de sécurité'],
      bonnes: [0, 2, 3],
    },
    vf('Je peux rester à proximité des engins de manutention.', 'Vrai', 'Faux', 1),
    vf('À IMECA, seul le chauffeur a le droit de descendre du véhicule.', 'Vrai', 'Faux', 0),
    vf('À IMECA, je peux entrer dans les cellules de l’atelier.', 'Vrai', 'Faux', 1),
    vf('À IMECA, je peux utiliser mon téléphone en marchant.', 'Vrai', 'Faux', 1),
  ],
  en: [
    {
      type: 'unique',
      texte: 'What is the maximum speed allowed on the site?',
      choix: ['15 km/h', '20 km/h', '30 km/h'],
      bonnes: [1],
    },
    {
      type: 'multiple',
      texte: 'What PPE should I wear when securing the load in the reception yard?',
      choix: ['High-visibility vest', 'Helmet', 'Gloves', 'Safety shoes'],
      bonnes: [0, 2, 3],
    },
    vf('I can stay close to the handling equipment.', 'True', 'False', 1),
    vf('At IMECA, only the driver is allowed to get out of the vehicle.', 'True', 'False', 0),
    vf('At IMECA, I can enter the workshop cells.', 'True', 'False', 1),
    vf('At IMECA, I can use my phone while walking.', 'True', 'False', 1),
  ],
  es: [
    {
      type: 'unique',
      texte: '¿Cuál es el límite de velocidad en el sitio?',
      choix: ['15 km/h', '20 km/h', '30 km/h'],
      bonnes: [1],
    },
    {
      type: 'multiple',
      texte: '¿Qué EPI debo llevar cuando estibo en el patio de recepción?',
      choix: ['Chaleco de alta visibilidad', 'Casco', 'Guantes', 'Zapatos de seguridad'],
      bonnes: [0, 2, 3],
    },
    vf('Puedo permanecer cerca del equipo de manipulación.', 'Verdadero', 'Falso', 1),
    vf('En IMECA, sólo el conductor puede salir del vehículo.', 'Verdadero', 'Falso', 0),
    vf('En IMECA, puedo entrar en las celdas del taller.', 'Verdadero', 'Falso', 1),
    vf('En IMECA, puedo usar mi teléfono mientras camino.', 'Verdadero', 'Falso', 1),
  ],
};

export interface Livret {
  id: LivretId;
  titre: string;
  sous: string;
  /** Langues proposées (la première par défaut). */
  langues: Langue[];
}

export const LIVRETS: Livret[] = [
  {
    id: 'intervenants',
    titre: 'Intervenants',
    sous: 'Entreprises extérieures et salariés',
    langues: ['fr'],
  },
  {
    id: 'visiteurs',
    titre: 'Visiteurs',
    sous: 'Clients et visites de moins d’une journée',
    langues: ['fr'],
  },
  {
    id: 'transporteurs',
    titre: 'Transporteurs',
    sous: 'Protocole chargement / déchargement',
    langues: ['fr', 'en', 'es'],
  },
];

/** Nombre de pages de chaque livret (images dans public/accueil-securite/…). */
const PAGES: Record<LivretId, number> = { intervenants: 32, visiteurs: 24, transporteurs: 11 };

export const estLivret = (x: string | undefined): x is LivretId =>
  x === 'intervenants' || x === 'visiteurs' || x === 'transporteurs';

/** Adresses des pages du livret (relatives à la racine de l'appli). */
export function pagesDuLivret(id: LivretId, langue: Langue): string[] {
  const dossier = id === 'transporteurs' ? `transport-${langue}` : id;
  return Array.from(
    { length: PAGES[id] },
    (_, i) => `accueil-securite/${dossier}/${String(i + 1).padStart(2, '0')}.webp`,
  );
}

export function quizDuLivret(id: LivretId, langue: Langue): Question[] {
  if (id === 'intervenants') return QUIZ_INTERVENANTS;
  if (id === 'visiteurs') return QUIZ_VISITEURS;
  return QUIZ_TRANSPORTEURS[langue];
}

/** La réponse est juste si elle correspond exactement aux bonnes réponses. */
export function estJuste(q: Question, r: Reponse): boolean {
  if (q.type === 'tri') return q.bonnes.every((b, i) => r[i] === b);
  const a = [...new Set(r)].sort((x, y) => x - y);
  const b = [...q.bonnes].sort((x, y) => x - y);
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

/** La réponse est complète (on peut valider). */
export function estComplete(q: Question, r: Reponse): boolean {
  if (q.type === 'tri') return q.elements.every((_, i) => (r[i] ?? -1) >= 0);
  return r.length > 0;
}

export function score(questions: Question[], reponses: Reponse[]) {
  const justes = questions.filter((q, i) => estJuste(q, reponses[i] ?? [])).length;
  const total = questions.length;
  return { justes, total, reussi: total > 0 && justes / total >= SEUIL_REUSSITE };
}

/** Textes de l'écran (le livret des transporteurs existe en anglais et en espagnol). */
export const TEXTES: Record<
  Langue,
  {
    page: string;
    precedent: string;
    suivant: string;
    versQuiz: string;
    tourner: string;
    question: string;
    plusieurs: string;
    une: string;
    tri: string;
    valider: string;
    continuer: string;
    resultat: string;
    juste: string;
    faux: string;
    reussi: string;
    reussiTransport: string;
    rate: string;
    recommencer: string;
    revoir: string;
    terminer: string;
    bonnesReponses: string;
    langue: string;
  }
> = {
  fr: {
    page: 'Page',
    precedent: 'Précédente',
    suivant: 'Suivante',
    versQuiz: 'Passer au quiz',
    tourner: 'Tournez l’écran pour lire en grand',
    question: 'Question',
    plusieurs: 'Plusieurs réponses possibles',
    une: 'Une seule réponse',
    tri: 'Touchez un déchet, puis sa poubelle',
    valider: 'Valider',
    continuer: 'Continuer',
    resultat: 'Résultat',
    juste: 'Bonne réponse !',
    faux: 'Pas tout à fait…',
    reussi: 'Bravo, accueil sécurité validé !',
    reussiTransport: 'Bravo ! Vous pouvez entrer sur le site.',
    rate: 'Il faut 80 % de bonnes réponses. Relisez les pages et recommencez.',
    recommencer: 'Recommencer le quiz',
    revoir: 'Revoir les pages',
    terminer: 'Terminer',
    bonnesReponses: 'bonnes réponses',
    langue: 'Choisissez la langue',
  },
  en: {
    page: 'Page',
    precedent: 'Previous',
    suivant: 'Next',
    versQuiz: 'Go to the quiz',
    tourner: 'Turn the screen to read in full size',
    question: 'Question',
    plusieurs: 'Several answers possible',
    une: 'One answer',
    tri: 'Tap an item, then its bin',
    valider: 'Submit',
    continuer: 'Continue',
    resultat: 'Result',
    juste: 'Correct!',
    faux: 'Not quite…',
    reussi: 'Well done, safety induction completed!',
    reussiTransport: 'Well done! You may enter the site.',
    rate: 'You need 80% correct answers. Read the pages again and retry.',
    recommencer: 'Retry the quiz',
    revoir: 'Read the pages again',
    terminer: 'Finish',
    bonnesReponses: 'correct answers',
    langue: 'Choose your language',
  },
  es: {
    page: 'Página',
    precedent: 'Anterior',
    suivant: 'Siguiente',
    versQuiz: 'Ir al cuestionario',
    tourner: 'Gire la pantalla para leer en grande',
    question: 'Pregunta',
    plusieurs: 'Varias respuestas posibles',
    une: 'Una sola respuesta',
    tri: 'Toque un elemento y luego su contenedor',
    valider: 'Validar',
    continuer: 'Continuar',
    resultat: 'Resultado',
    juste: '¡Respuesta correcta!',
    faux: 'No del todo…',
    reussi: '¡Bravo, acogida de seguridad validada!',
    reussiTransport: '¡Bravo! Puede entrar en el sitio.',
    rate: 'Necesita un 80 % de respuestas correctas. Vuelva a leer las páginas e inténtelo de nuevo.',
    recommencer: 'Repetir el cuestionario',
    revoir: 'Volver a leer las páginas',
    terminer: 'Terminar',
    bonnesReponses: 'respuestas correctas',
    langue: 'Elija el idioma',
  },
};
