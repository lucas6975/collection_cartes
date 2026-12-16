// Saison 2 des cartes (lancée le 16 décembre 2026) : 5 thèmes de 6 cartes, la série « Les Normes
// de la Team » (5 légendaires) et une carte Ulysse à débloquer. Plan : docs/SAISON2.md.
import type { Card } from '../domain/types';
import { A_VERIFIER, SRC, codeTravail } from './sources';

type CardInput = Omit<Card, 'verification' | 'saison'>;
const card = (c: CardInput): Card => ({ ...c, saison: 2, verification: A_VERIFIER });

const codeRoute = (article: string) => ({
  label: `Code de la route, art. ${article}`,
  url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006074228/',
});
const codeEnv = (article: string) => ({
  label: `Code de l’environnement, art. ${article}`,
  url: 'https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006074220/',
});

const S2 = {
  inrsAccueil: {
    label: 'INRS : Accueil des nouveaux embauchés',
    url: 'https://www.inrs.fr/demarche/nouveaux-embauches.html',
  },
  inrsCaces: {
    label: 'INRS : CACES et recommandations R489',
    url: 'https://www.inrs.fr/demarche/formation-conduite-engins/ce-qu-il-faut-retenir.html',
  },
  inrsRoutier: {
    label: 'INRS : Risque routier',
    url: 'https://www.inrs.fr/risques/routiers.html',
  },
  securiteRoutiere: {
    label: 'Sécurité routière (gouvernement)',
    url: 'https://www.securite-routiere.gouv.fr/',
  },
  inrsRps: {
    label: 'INRS : Risques psychosociaux',
    url: 'https://www.inrs.fr/risques/psychosociaux.html',
  },
  ani2008: {
    label: 'Accord national interprofessionnel sur le stress au travail (2 juillet 2008)',
  },
  gollac: { label: 'Rapport du Collège d’expertise sur les risques psychosociaux (Gollac, 2011)' },
  inrsEe: {
    label: 'INRS ED 941 : Intervention d’entreprises extérieures',
    url: 'https://www.inrs.fr/media.html?refINRS=ED%20941',
  },
  inrsPermisFeu: {
    label: 'INRS ED 6030 : Le permis de feu',
    url: 'https://www.inrs.fr/media.html?refINRS=ED%206030',
  },
  inrsChargement: {
    label: 'INRS : Opérations de chargement et de déchargement',
    url: 'https://www.inrs.fr/risques/chargement-dechargement.html',
  },
  decret5flux: { label: 'Décret n° 2016-288 du 10 mars 2016 (tri des déchets « 5 flux »)' },
  arrete1998: { label: 'Arrêté du 2 février 1998 (installations classées), art. 10' },
  ademe: {
    label: 'ADEME : Gestion des déchets en entreprise',
    url: 'https://agirpourlatransition.ademe.fr/entreprises/',
  },
  iso: { label: 'ISO : Normes de systèmes de management', url: 'https://www.iso.org/fr/' },
  mase: { label: 'Association MASE', url: 'https://www.mase-asso.fr/' },
};

export const CARDS_SAISON_2: Card[] = [
  // ───────────── Formations & habilitations ─────────────
  card({
    id: 's2-accueil-securite',
    numero: 1,
    nom: 'Accueil sécurité du nouvel arrivant',
    categorie: 'formation',
    rarete: 'commune',
    icone: 'UserCheck',
    description:
      'Chaque nouvel arrivant (embauché, intérimaire, stagiaire) reçoit une formation pratique à la sécurité adaptée à son poste.',
    info: 'L’employeur l’organise à l’embauche, mais aussi lors d’un changement de poste ou de technique, et à la reprise après un long arrêt si le médecin du travail le demande.',
    leSavaisTu:
      'Les nouveaux arrivants sont parmi les plus exposés aux accidents : l’accueil et le tutorat les premiers jours font la différence.',
    aRetenir: 'Nouveau sur le poste ? On te montre les risques avant de commencer.',
    nature: 'obligation',
    sources: [codeTravail('L4141-2'), S2.inrsAccueil],
  }),
  card({
    id: 's2-autorisation-conduite',
    numero: 2,
    nom: 'L’autorisation de conduite',
    categorie: 'formation',
    rarete: 'commune',
    icone: 'KeyRound',
    description:
      'Pour conduire un chariot, un gerbeur ou un pont roulant, il faut une autorisation de conduite écrite, délivrée par l’employeur.',
    info: 'Elle repose sur trois points : l’aptitude médicale, le contrôle des connaissances et du savoir-faire (le CACES peut servir) et la connaissance des lieux et des consignes du site.',
    leSavaisTu:
      'Le CACES seul ne suffit pas : sans autorisation de conduite de ton employeur, tu ne peux pas conduire l’engin.',
    aRetenir: 'Pas d’autorisation, pas de conduite.',
    nature: 'obligation',
    sources: [codeTravail('R4323-55'), codeTravail('R4323-56'), S2.inrsCaces],
  }),
  card({
    id: 's2-habilitation-h0b0',
    numero: 3,
    nom: 'Habilitation électrique H0B0',
    categorie: 'formation',
    rarete: 'peu-commune',
    icone: 'Zap',
    description:
      'L’habilitation H0B0 autorise une personne non électricienne à accéder aux locaux électriques ou à travailler à proximité, sans jamais toucher aux installations.',
    info: 'Peinture, nettoyage, manutention près d’une armoire : le H0B0 apprend à repérer le danger électrique et à garder ses distances.',
    leSavaisTu:
      'Toute opération sur une installation électrique ou dans son voisinage doit être faite par une personne habilitée par son employeur.',
    aRetenir: 'Habilité H0B0, je travaille à côté… jamais dessus.',
    nature: 'obligation',
    sources: [codeTravail('R4544-9'), { label: 'Norme NF C18-510' }, SRC.inrsElectrique],
  }),
  card({
    id: 's2-recyclage-sst',
    numero: 4,
    nom: 'SST : le recyclage tous les 24 mois',
    categorie: 'formation',
    rarete: 'rare',
    icone: 'HeartPulse',
    description:
      'Le certificat de Sauveteur Secouriste du Travail se maintient grâce à une formation MAC (maintien et actualisation des compétences) tous les 24 mois.',
    info: 'La session MAC dure 7 heures : on révise les gestes de secours et la prévention, et on met à jour ses connaissances.',
    leSavaisTu: 'Sans MAC dans les temps, le certificat SST n’est plus valide.',
    aRetenir: 'Un SST à jour, c’est un collègue prêt à sauver une vie.',
    nature: 'recommandation',
    sources: [SRC.inrsSst],
  }),
  card({
    id: 's2-travail-hauteur',
    numero: 5,
    nom: 'Formation travail en hauteur',
    categorie: 'formation',
    rarete: 'epique',
    icone: 'Mountain',
    description:
      'Avant de travailler en hauteur, on est formé : choisir le bon équipement, l’installer, l’utiliser et, s’il le faut, porter un harnais antichute.',
    info: 'Les protections collectives (garde-corps, plateforme, nacelle) passent toujours avant le harnais, qui n’est utilisé que si elles sont impossibles.',
    leSavaisTu:
      'Les chutes de hauteur sont l’une des premières causes d’accidents du travail graves et mortels.',
    aRetenir: 'En hauteur : protection collective d’abord, harnais ensuite.',
    nature: 'obligation',
    sources: [codeTravail('R4323-58 et suivants'), SRC.inrsChutesHauteur],
  }),
  card({
    id: 's2-caces-r489',
    numero: 6,
    nom: 'CACES R489 : chariot élévateur',
    categorie: 'formation',
    rarete: 'legendaire',
    icone: 'Forklift',
    description:
      'Le CACES R489 valide la capacité à conduire un chariot élévateur en sécurité. La catégorie 3 couvre les chariots frontaux en porte-à-faux jusqu’à 6 tonnes.',
    info: 'Il se passe en deux parties, théorie et pratique, et il est valable 5 ans pour les chariots.',
    leSavaisTu:
      'Le CACES est une recommandation de l’Assurance Maladie : c’est le moyen le plus courant de prouver sa compétence avant l’autorisation de conduite.',
    aRetenir: 'CACES à jour + autorisation de conduite = je peux conduire.',
    nature: 'recommandation',
    sources: [S2.inrsCaces],
  }),

  // ───────────── Environnement & tri des déchets ─────────────
  card({
    id: 's2-bac-carton',
    numero: 7,
    nom: 'Le bac carton & papier',
    categorie: 'environnement',
    rarete: 'commune',
    icone: 'Package',
    description:
      'Cartons d’emballage et papiers de bureau vont dans leur bac dédié, à plat et propres, pour pouvoir être recyclés.',
    info: 'Un carton souillé d’huile ou de produit chimique ne se recycle pas : il part avec les déchets adaptés.',
    leSavaisTu: 'Une fibre de papier peut être recyclée plusieurs fois avant d’être trop usée.',
    aRetenir: 'Carton à plat, propre et sec : direction le bon bac.',
    nature: 'obligation',
    sources: [S2.decret5flux, S2.ademe],
  }),
  card({
    id: 's2-benne-bois',
    numero: 8,
    nom: 'La benne bois',
    categorie: 'environnement',
    rarete: 'commune',
    icone: 'Trees',
    description:
      'Palettes cassées, caisses et chutes de bois vont dans la benne bois, triées à part des autres déchets.',
    info: 'Une palette encore en bon état se répare ou se réutilise : c’est encore mieux que la benne.',
    leSavaisTu: 'Le bois trié devient des panneaux de particules ou sert à produire de l’énergie.',
    aRetenir: 'Le bois, c’est la benne bois. Rien d’autre dedans.',
    nature: 'obligation',
    sources: [S2.decret5flux, S2.ademe],
  }),
  card({
    id: 's2-tri-5-flux',
    numero: 9,
    nom: 'Les 5 flux du tri + biodéchets',
    categorie: 'environnement',
    rarete: 'peu-commune',
    icone: 'Recycle',
    description:
      'Les entreprises trient à la source 5 flux de déchets : papier/carton, métal, plastique, verre et bois.',
    info: 'Depuis 2021, s’y ajoutent les fractions minérales et le plâtre ; depuis le 1er janvier 2024, les biodéchets (restes de repas…) sont aussi triés à part.',
    leSavaisTu: 'Un déchet bien trié coûte moins cher à traiter qu’un déchet mélangé.',
    aRetenir: 'Chaque déchet a sa place : je trie dès que je jette.',
    nature: 'obligation',
    sources: [S2.decret5flux, codeEnv('L541-21-1'), S2.ademe],
  }),
  card({
    id: 's2-dechets-dangereux',
    numero: 10,
    nom: 'Les déchets dangereux',
    categorie: 'environnement',
    rarete: 'rare',
    icone: 'Skull',
    description:
      'Chiffons souillés d’huile ou de solvant, aérosols, piles, néons, huiles usagées : ce sont des déchets dangereux, jamais mis à la poubelle classique.',
    info: 'Ils vont dans des contenants identifiés et fermés, puis partent dans une filière agréée avec un bordereau de suivi.',
    leSavaisTu:
      'Dans la liste officielle des déchets, les déchets dangereux sont repérés par un astérisque (*).',
    aRetenir: 'Déchet souillé ou chimique : contenant dédié, jamais la poubelle.',
    nature: 'obligation',
    sources: [codeEnv('R541-8'), S2.ademe],
  }),
  card({
    id: 's2-bac-retention',
    numero: 11,
    nom: 'Le bac de rétention',
    categorie: 'environnement',
    rarete: 'epique',
    icone: 'Droplets',
    description:
      'Les produits liquides dangereux sont stockés sur un bac de rétention qui retient une fuite avant qu’elle n’atteigne le sol ou les égouts.',
    info: 'Règle des installations classées : le bac contient au moins 100 % du plus grand récipient, ou 50 % du volume total stocké (la plus grande des deux valeurs).',
    leSavaisTu: 'Deux produits incompatibles ne partagent jamais le même bac de rétention.',
    aRetenir: 'Pas de bidon au sol : toujours sur rétention.',
    nature: 'obligation',
    sources: [S2.arrete1998, SRC.inrsChimique],
  }),
  card({
    id: 's2-responsable-dechet',
    numero: 12,
    nom: 'Responsable jusqu’au bout',
    categorie: 'environnement',
    rarete: 'legendaire',
    icone: 'Scale',
    description:
      'Celui qui produit un déchet est responsable de sa gestion jusqu’à son élimination ou sa valorisation finale.',
    info: 'Même confié à un prestataire, le déchet reste sous la responsabilité de l’entreprise qui l’a produit.',
    leSavaisTu:
      'C’est pour cela que chaque enlèvement de déchet dangereux est tracé, du site jusqu’à l’usine de traitement.',
    aRetenir: 'Mon déchet, ma responsabilité, du début à la fin.',
    nature: 'obligation',
    sources: [codeEnv('L541-2'), S2.ademe],
  }),

  // ───────────── Sécurité routière ─────────────
  card({
    id: 's2-ceinture',
    numero: 13,
    nom: 'La ceinture, à chaque trajet',
    categorie: 'route',
    rarete: 'commune',
    icone: 'Car',
    description:
      'La ceinture de sécurité est obligatoire à l’avant comme à l’arrière, même pour un trajet très court.',
    info: 'Véhicule de service, utilitaire ou voiture personnelle : la règle est la même pour tout le monde à bord.',
    leSavaisTu: 'À 50 km/h, un choc sans ceinture équivaut à une chute de plusieurs étages.',
    aRetenir: 'Je m’attache avant de tourner la clé.',
    nature: 'obligation',
    sources: [codeRoute('R412-1'), S2.securiteRoutiere],
  }),
  card({
    id: 's2-telephone-volant',
    numero: 14,
    nom: 'Le téléphone au volant',
    categorie: 'route',
    rarete: 'commune',
    icone: 'Smartphone',
    description:
      'Tenir son téléphone en main en conduisant est interdit. Les écouteurs et oreillettes le sont aussi.',
    info: 'L’infraction coûte 135 € d’amende et 3 points sur le permis.',
    leSavaisTu: 'Lire un message pendant 2 secondes à 90 km/h, c’est parcourir 50 m sans regarder.',
    aRetenir: 'Au volant, le téléphone attend. Je m’arrête pour appeler.',
    nature: 'obligation',
    sources: [codeRoute('R412-6-1'), S2.securiteRoutiere],
  }),
  card({
    id: 's2-distance-securite',
    numero: 15,
    nom: 'Les 2 secondes de distance',
    categorie: 'route',
    rarete: 'peu-commune',
    icone: 'Timer',
    description:
      'Entre deux véhicules, on garde une distance correspondant à au moins 2 secondes de trajet.',
    info: 'Astuce : quand la voiture devant passe un repère, compte « un crocodile, deux crocodiles ». Tu ne dois pas l’atteindre avant.',
    leSavaisTu:
      'Sur autoroute, 2 traits blancs sur le bord de la voie représentent la bonne distance.',
    aRetenir: 'Deux secondes d’écart, c’est le temps de réagir.',
    nature: 'obligation',
    sources: [codeRoute('R412-12'), S2.securiteRoutiere],
  }),
  card({
    id: 's2-fatigue-pause',
    numero: 16,
    nom: 'Fatigue : une pause toutes les 2 heures',
    categorie: 'route',
    rarete: 'rare',
    icone: 'Coffee',
    description:
      'Sur un long trajet, on fait une pause d’au moins 15 minutes toutes les 2 heures de route.',
    info: 'Bâillements, yeux qui piquent, raideur dans la nuque : ce sont les signes qu’il faut s’arrêter tout de suite.',
    leSavaisTu: 'La somnolence est l’une des principales causes d’accidents mortels sur autoroute.',
    aRetenir: 'Fatigué ? Je m’arrête, même près du but.',
    nature: 'recommandation',
    sources: [S2.securiteRoutiere, S2.inrsRoutier],
  }),
  card({
    id: 's2-alcool-stupefiants',
    numero: 17,
    nom: 'Alcool et stupéfiants au volant',
    categorie: 'route',
    rarete: 'epique',
    icone: 'Wine',
    description:
      'Conduire est interdit à partir de 0,5 g d’alcool par litre de sang (0,2 g/l en permis probatoire). Pour les stupéfiants, c’est tolérance zéro.',
    info: 'À partir de 0,8 g/l, ce n’est plus une contravention mais un délit.',
    leSavaisTu:
      'Le café ou une douche froide ne font pas baisser l’alcoolémie : seul le temps l’élimine.',
    aRetenir: 'Si je bois ou si je consomme, je ne conduis pas.',
    nature: 'obligation',
    sources: [codeRoute('R234-1'), codeRoute('L235-1'), S2.securiteRoutiere],
  }),
  card({
    id: 's2-risque-routier',
    numero: 18,
    nom: 'Le risque routier, 1re cause de mortalité au travail',
    categorie: 'route',
    rarete: 'legendaire',
    icone: 'Route',
    description:
      'Accidents en mission et sur le trajet domicile-travail : la route est la première cause de décès liés au travail.',
    info: 'Un trajet professionnel se prépare comme une tâche : itinéraire, horaires réalistes, véhicule en bon état et pauses prévues.',
    leSavaisTu:
      'Un accident sur le trajet entre la maison et le travail est reconnu comme un accident de trajet.',
    aRetenir: 'La route fait partie du travail : je la prépare comme une mission.',
    nature: 'recommandation',
    sources: [S2.inrsRoutier],
  }),

  // ───────────── Santé mentale & RPS ─────────────
  card({
    id: 's2-stress',
    numero: 19,
    nom: 'Le stress, c’est quoi ?',
    categorie: 'rps',
    rarete: 'commune',
    icone: 'Brain',
    description:
      'Le stress apparaît quand on sent un déséquilibre entre ce qu’on nous demande et les ressources qu’on a pour y faire face.',
    info: 'Un pic de stress ponctuel peut être normal. Quand il dure, il peut abîmer la santé : sommeil, digestion, irritabilité, épuisement.',
    leSavaisTu:
      'Le stress au travail n’est pas un problème individuel : il se prévient aussi par l’organisation du travail.',
    aRetenir: 'Le stress qui dure, ça se dit et ça se traite.',
    nature: 'recommandation',
    sources: [S2.ani2008, S2.inrsRps],
  }),
  card({
    id: 's2-deconnexion',
    numero: 20,
    nom: 'Le droit à la déconnexion',
    categorie: 'rps',
    rarete: 'commune',
    icone: 'BellOff',
    description:
      'En dehors de ses heures de travail, chacun a le droit de ne pas répondre aux mails, messages et appels professionnels.',
    info: 'Les modalités de ce droit sont négociées dans l’entreprise ou fixées par une charte.',
    leSavaisTu: 'Couper les notifications le soir aide à mieux récupérer et à mieux dormir.',
    aRetenir: 'Après le travail, je déconnecte.',
    nature: 'obligation',
    sources: [codeTravail('L2242-17'), S2.inrsRps],
  }),
  card({
    id: 's2-6-familles-rps',
    numero: 21,
    nom: 'Les 6 familles de risques psychosociaux',
    categorie: 'rps',
    rarete: 'peu-commune',
    icone: 'Puzzle',
    description:
      'Intensité et temps de travail, exigences émotionnelles, manque d’autonomie, mauvais rapports sociaux, conflits de valeurs et insécurité de la situation de travail.',
    info: 'Ces 6 familles servent à repérer et à évaluer les risques psychosociaux, comme les autres risques du document unique.',
    leSavaisTu:
      'Elles viennent d’un rapport d’experts publié en 2011, devenu la référence en France.',
    aRetenir: 'Les RPS s’évaluent et se préviennent, comme les autres risques.',
    nature: 'recommandation',
    sources: [S2.gollac, S2.inrsRps],
  }),
  card({
    id: 's2-harcelement-moral',
    numero: 22,
    nom: 'Le harcèlement moral',
    categorie: 'rps',
    rarete: 'rare',
    icone: 'Ban',
    description:
      'Ce sont des agissements répétés qui dégradent les conditions de travail et peuvent porter atteinte aux droits, à la dignité ou à la santé de la personne.',
    info: 'Il est interdit et puni par la loi. La victime et les témoins qui le signalent sont protégés.',
    leSavaisTu: 'Le harcèlement peut venir d’un collègue, d’un responsable ou d’un subordonné.',
    aRetenir: 'Témoin ou victime : je ne reste pas seul, j’en parle.',
    nature: 'obligation',
    sources: [codeTravail('L1152-1'), codeTravail('L1152-2'), S2.inrsRps],
  }),
  card({
    id: 's2-sexisme-harcelement-sexuel',
    numero: 23,
    nom: 'Agissements sexistes et harcèlement sexuel',
    categorie: 'rps',
    rarete: 'epique',
    icone: 'ShieldAlert',
    description:
      'Nul ne doit subir de propos ou de comportements sexistes au travail. Le harcèlement sexuel est un délit.',
    info: 'Une blague déplacée répétée, des remarques sur le physique ou une pression pour obtenir un acte sexuel : rien de tout cela n’est acceptable.',
    leSavaisTu: 'Un référent harcèlement est désigné au sein du CSE pour écouter et orienter.',
    aRetenir: 'Ce n’est jamais « juste une blague » : je réagis et je signale.',
    nature: 'obligation',
    sources: [codeTravail('L1142-2-1'), codeTravail('L1153-1'), S2.inrsRps],
  }),
  card({
    id: 's2-sante-physique-mentale',
    numero: 24,
    nom: 'Santé physique ET mentale',
    categorie: 'rps',
    rarete: 'legendaire',
    icone: 'HeartHandshake',
    description:
      'L’employeur doit protéger la santé physique et mentale des travailleurs. Les deux comptent autant.',
    info: 'Cela passe par des actions de prévention, d’information et de formation, et par une organisation du travail adaptée.',
    leSavaisTu:
      'Le médecin du travail et le service de prévention et de santé au travail sont aussi là pour la santé mentale.',
    aRetenir: 'Prendre soin de sa tête, c’est aussi de la sécurité.',
    nature: 'obligation',
    sources: [codeTravail('L4121-1'), S2.inrsRps],
  }),

  // ───────────── Entreprises extérieures ─────────────
  card({
    id: 's2-accueil-intervenants',
    numero: 25,
    nom: 'L’accueil sécurité des intervenants',
    categorie: 'entreprises',
    rarete: 'commune',
    icone: 'Handshake',
    description:
      'Avant de commencer, chaque intervenant extérieur est informé des dangers du site et des mesures de prévention à respecter.',
    info: 'Consignes d’urgence, point de rassemblement, plan de circulation, zones interdites : tout est expliqué sur place, avant le début des travaux.',
    leSavaisTu:
      'Les accidents sont plus fréquents quand des entreprises différentes travaillent au même endroit (risques d’interférence).',
    aRetenir: 'Un intervenant bien accueilli, c’est un chantier plus sûr.',
    nature: 'obligation',
    sources: [codeTravail('R4512-15'), S2.inrsEe],
  }),
  card({
    id: 's2-zone-balisee',
    numero: 26,
    nom: 'La zone d’intervention délimitée et balisée',
    categorie: 'entreprises',
    rarete: 'commune',
    icone: 'Construction',
    description:
      'Le secteur où travaille une entreprise extérieure est délimité et ses zones dangereuses sont matérialisées.',
    info: 'Rubalise, barrières, panneaux : ce balisage protège les intervenants et les salariés du site.',
    leSavaisTu:
      'Les voies de circulation à utiliser pour rejoindre la zone sont indiquées aux intervenants.',
    aRetenir: 'Zone balisée : je n’y entre pas sans y être invité.',
    nature: 'obligation',
    sources: [codeTravail('R4512-2 et suivants'), S2.inrsEe],
  }),
  card({
    id: 's2-icp',
    numero: 27,
    nom: 'L’ICP, inspection commune préalable',
    categorie: 'entreprises',
    rarete: 'peu-commune',
    icone: 'ClipboardList',
    description:
      'Avant l’intervention, l’entreprise d’accueil et l’entreprise extérieure visitent ensemble les lieux pour repérer les risques.',
    info: 'Lors de cette visite, on délimite la zone, on repère les dangers, les accès et les installations sanitaires mises à disposition.',
    leSavaisTu: 'L’ICP sert de base à l’analyse des risques qui mène au plan de prévention.',
    aRetenir: 'On regarde ensemble avant de travailler ensemble.',
    nature: 'obligation',
    sources: [codeTravail('R4512-2'), S2.inrsEe],
  }),
  card({
    id: 's2-permis-feu',
    numero: 28,
    nom: 'Le permis de feu',
    categorie: 'entreprises',
    rarete: 'rare',
    icone: 'Flame',
    description:
      'Soudure, meulage, découpe au chalumeau : tout travail par point chaud hors zone prévue nécessite un permis de feu signé avant de commencer.',
    info: 'Il prévoit la zone dégagée des combustibles, un extincteur à portée de main et une surveillance pendant et après les travaux.',
    leSavaisTu:
      'Une étincelle peut couver longtemps : beaucoup d’incendies se déclarent après la fin du chantier.',
    aRetenir: 'Point chaud = permis de feu, surveillance comprise.',
    nature: 'recommandation',
    sources: [S2.inrsPermisFeu, SRC.inrsIncendie],
  }),
  card({
    id: 's2-protocole-chargement',
    numero: 29,
    nom: 'Le protocole de sécurité chargement / déchargement',
    categorie: 'entreprises',
    rarete: 'epique',
    icone: 'Truck',
    description:
      'Quand un transporteur vient charger ou décharger, un protocole de sécurité écrit est établi entre l’entreprise d’accueil et le transporteur.',
    info: 'Il précise le lieu de livraison, les accès, les consignes, le matériel utilisé et qui fait quoi pendant l’opération.',
    leSavaisTu: 'Le protocole remplace le plan de prévention pour ces opérations.',
    aRetenir: 'Pas de quai sans protocole.',
    nature: 'obligation',
    sources: [codeTravail('R4515-4 et suivants'), S2.inrsChargement],
  }),
  card({
    id: 's2-plan-prevention',
    numero: 30,
    nom: 'Le PDP, plan de prévention',
    categorie: 'entreprises',
    rarete: 'legendaire',
    icone: 'FileSignature',
    description:
      'Le plan de prévention liste les risques liés à l’intervention d’une entreprise extérieure et les mesures pour les éviter.',
    info: 'Il est obligatoirement écrit si l’intervention dure 400 heures ou plus sur 12 mois, ou si elle fait partie des travaux dangereux listés par arrêté.',
    leSavaisTu:
      'Il est arrêté d’un commun accord entre les deux entreprises, avant le début des travaux.',
    aRetenir: 'Travaux par une entreprise extérieure ? Plan de prévention d’abord.',
    nature: 'obligation',
    sources: [codeTravail('R4512-6'), codeTravail('R4512-7'), S2.inrsEe],
  }),

  // ───────────── Série spéciale « Les Normes de la Team » : toutes légendaires ─────────────
  card({
    id: 's2-iso-9001',
    numero: 31,
    nom: 'ISO 9001 : la qualité',
    categorie: 'normes',
    rarete: 'legendaire',
    icone: 'BadgeCheck',
    art: { type: 'norme', code: '9001', couleur: '#1D4ED8' },
    description:
      'La norme ISO 9001 organise le management de la qualité : satisfaire le client et améliorer en continu.',
    info: 'Elle repose sur la roue de l’amélioration continue : planifier, faire, vérifier, agir.',
    leSavaisTu: 'C’est la norme de management la plus utilisée au monde.',
    aRetenir: 'La qualité, c’est bien faire du premier coup.',
    nature: 'norme',
    sources: [{ label: 'Norme ISO 9001' }, S2.iso],
  }),
  card({
    id: 's2-iso-14001',
    numero: 32,
    nom: 'ISO 14001 : l’environnement',
    categorie: 'normes',
    rarete: 'legendaire',
    icone: 'Leaf',
    art: { type: 'norme', code: '14001', couleur: '#15803D' },
    description:
      'La norme ISO 14001 organise le management environnemental : réduire ses impacts sur l’air, l’eau, les sols et les déchets.',
    info: 'L’entreprise identifie ses impacts, respecte la réglementation et se fixe des objectifs pour progresser.',
    leSavaisTu: 'Le tri des déchets et la prévention des fuites en font partie au quotidien.',
    aRetenir: 'Chaque geste compte pour l’environnement.',
    nature: 'norme',
    sources: [{ label: 'Norme ISO 14001' }, S2.iso],
  }),
  card({
    id: 's2-iso-45001',
    numero: 33,
    nom: 'ISO 45001 : santé et sécurité',
    categorie: 'normes',
    rarete: 'legendaire',
    icone: 'HardHat',
    art: { type: 'norme', code: '45001', couleur: '#B91C1C' },
    description:
      'La norme ISO 45001 organise le management de la santé et de la sécurité au travail pour prévenir accidents et maladies.',
    info: 'Elle insiste sur la participation des salariés : remonter les situations à risque en fait partie.',
    leSavaisTu: 'Publiée en 2018, elle a remplacé le référentiel OHSAS 18001.',
    aRetenir: 'La sécurité, c’est l’affaire de tous.',
    nature: 'norme',
    sources: [{ label: 'Norme ISO 45001' }, S2.iso],
  }),
  card({
    id: 's2-iso-50001',
    numero: 34,
    nom: 'ISO 50001 : l’énergie',
    categorie: 'normes',
    rarete: 'legendaire',
    icone: 'BatteryCharging',
    art: { type: 'norme', code: '50001', couleur: '#CA8A04' },
    description:
      'La norme ISO 50001 organise le management de l’énergie : consommer moins et mieux.',
    info: 'Fuites d’air comprimé, éclairage, machines qui tournent à vide : on mesure, puis on corrige.',
    leSavaisTu:
      'Une fuite d’air comprimé de quelques millimètres peut coûter cher en électricité sur une année.',
    aRetenir: 'L’énergie la moins chère est celle qu’on ne consomme pas.',
    nature: 'norme',
    sources: [{ label: 'Norme ISO 50001' }, S2.iso],
  }),
  card({
    id: 's2-mase',
    numero: 35,
    nom: 'MASE : la sécurité des entreprises intervenantes',
    categorie: 'normes',
    rarete: 'legendaire',
    icone: 'Award',
    art: { type: 'norme', code: 'MASE', couleur: '#7C3AED' },
    description:
      'MASE (Manuel d’Amélioration Sécurité des Entreprises) est un référentiel qui certifie le système de management sécurité, santé et environnement des entreprises intervenantes.',
    info: 'Il est très utilisé par les entreprises sous-traitantes qui interviennent sur des sites industriels.',
    leSavaisTu: 'La certification MASE se renouvelle régulièrement par des audits.',
    aRetenir: 'Un intervenant certifié, c’est un partenaire engagé pour la sécurité.',
    nature: 'norme',
    sources: [S2.mase],
  }),

  // ───────────── Carte à débloquer ─────────────
  card({
    id: 's2-ulysse-capitaine',
    numero: 36,
    nom: 'Ulysse, Capitaine de la Team',
    categorie: 'ulysse',
    rarete: 'legendaire',
    icone: 'Crown',
    art: { type: 'mascotte' },
    deblocage: 'toutes-les-normes',
    description:
      'Il a réuni les 5 normes de la Team : qualité, environnement, sécurité, énergie et MASE.',
    info: 'Capitaine de la Team Ulysse, il mène l’équipage vers une Saison 2 encore plus sûre.',
    leSavaisTu:
      'Comme en Saison 1, cette carte ne sort jamais d’un pack : elle se débloque en réunissant les 5 normes.',
    aRetenir: 'La sécurité, notre Odyssée… saison 2 !',
    nature: 'pratique-interne',
    sources: [SRC.teamUlysse],
  }),
];
