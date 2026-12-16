// Scène choc du 17 décembre 2026 : Ulysse (un mannequin) a fait un malaise à son poste. Des QR codes posés
// sur la scène racontent l'histoire, dans l'ordre : chaque QR ouvre une étape avec les gestes à
// faire (repris du référentiel Sauveteur Secouriste du Travail de l'INRS).

/** Les QR codes ne marchent qu'à partir du jeudi 17 décembre 2026, 00 h (heure de Paris). */
export const OUVERTURE_SCENE = Date.UTC(2026, 11, 16, 23, 0);
export const sceneOuverte = (now: number, admin = false) => admin || now >= OUVERTURE_SCENE;

export interface EtapeScene {
  n: number;
  /** Identifiant utilisé dans le lien du QR : #/scene/<id>. */
  id: string;
  titre: string;
  emoji: string;
  /** Où est collé le QR de cette étape. */
  ou: string;
  couleur: string;
  /** Ce que le témoin découvre en arrivant à cette étape. */
  situation: string;
  gestes: string[];
  /** Résultat pour la scène (ce que donne l'examen de la victime). */
  constat?: string;
  pourquoi: string;
}

export const SCENE = {
  titre: 'Ulysse ne répond plus',
  victime: 'Ulysse',
  /** Mise en situation affichée sur l'affiche et la première page. */
  contexte:
    'Jeudi matin, 10 h, à l’atelier. Depuis 7 h, Ulysse ne se sent pas bien : il est pâle, il transpire, la tête lui tourne. Il n’a rien dit à personne et a continué à travailler seul à son poste. D’un coup, il s’est affaissé au sol, près de sa machine. Il ne bouge plus. Tu es le premier sur place.',
  morale: 'Tu ne te sens pas bien ? Dis-le tout de suite et ne reste jamais seul.',
};

export const ETAPES_SCENE: EtapeScene[] = [
  {
    n: 1,
    id: 'proteger',
    titre: 'Protéger',
    emoji: '🛡️',
    ou: 'sur le balisage, avant la scène',
    couleur: '#2563A6',
    situation:
      'Tu arrives en courant. Stop ! Avant de t’approcher d’Ulysse, regarde autour de toi.',
    gestes: [
      'Je m’arrête et j’observe : y a-t-il un danger ? (machine qui tourne encore, chariot qui circule, produit renversé)',
      'Je supprime le danger sans me mettre en danger : j’appuie sur l’arrêt d’urgence de la machine, je fais arrêter le chariot.',
      'Je balise la zone pour éviter un sur-accident (cône, chaîne, collègue qui fait barrage).',
      'Je ne déplace pas Ulysse, sauf danger immédiat et impossible à supprimer (feu, fumée).',
    ],
    constat: 'La machine est arrêtée et la zone est sûre : tu peux t’approcher d’Ulysse.',
    pourquoi:
      'Un sauveteur blessé ne sauve personne. C’est la première règle : protéger avant tout.',
  },
  {
    n: 2,
    id: 'conscience',
    titre: 'Vérifier la conscience',
    emoji: '🗣️',
    ou: 'sur l’épaule de la victime',
    couleur: '#7C3AED',
    situation: 'Tu es à côté d’Ulysse. Il a les yeux fermés et il est très pâle.',
    gestes: [
      'Je me mets à genoux près de lui et je lui parle fort : « Ulysse, tu m’entends ? Ouvre les yeux ! »',
      'Je lui prends les deux mains : « Serre-moi les mains ! »',
      'Je ne le secoue pas et je ne lui donne rien à boire ni à manger.',
      'Il ne répond pas ? Je crie « À l’aide ! » pour faire venir un collègue.',
    ],
    constat: 'Ulysse ne répond pas et ne serre pas les mains : il a perdu connaissance.',
    pourquoi:
      'Une personne inconsciente peut s’étouffer avec sa langue. Chaque seconde compte, d’où l’appel à l’aide immédiat.',
  },
  {
    n: 3,
    id: 'respiration',
    titre: 'Vérifier la respiration',
    emoji: '🫁',
    ou: 'sur la poitrine de la victime',
    couleur: '#0E9F6E',
    situation: 'Ulysse a perdu connaissance. Il faut savoir tout de suite s’il respire.',
    gestes: [
      'S’il n’est pas sur le dos, je l’allonge sur le dos.',
      'Je desserre ce qui gêne : col, cravate, ceinture.',
      'Je libère les voies aériennes : une main sur le front, je bascule doucement la tête en arrière, deux doigts sous le menton pour le relever.',
      'Pendant 10 secondes maximum : je regarde si le ventre et la poitrine se soulèvent, j’écoute, je sens le souffle sur ma joue.',
    ],
    constat: 'Le ventre se soulève, tu sens son souffle : Ulysse respire.',
    pourquoi:
      'S’il ne respirait pas, ce serait l’arrêt cardiaque : alerte immédiate, massage cardiaque et défibrillateur. Ici, il respire.',
  },
  {
    n: 4,
    id: 'alerter',
    titre: 'Alerter',
    emoji: '📞',
    ou: 'sur la main de la victime',
    couleur: '#DC2626',
    situation: 'Ton collègue est arrivé. C’est lui qui appelle pendant que tu restes avec Ulysse.',
    gestes: [
      'Je fais appeler le SST du site (QR « SST » sur l’affiche) et les secours : 15 (SAMU), 18 (pompiers) ou 112.',
      'Le message : « Je suis à IMECA, allée C. Un homme a fait un malaise, il a perdu connaissance et il respire. On le met en PLS. »',
      'On dit précisément où envoyer les secours, et qui va les accueillir à l’entrée.',
      'On répond aux questions et on ne raccroche que quand on nous le dit.',
    ],
    pourquoi:
      'Un message clair fait gagner de précieuses minutes. Envoyer quelqu’un attendre les secours à l’entrée aussi.',
  },
  {
    n: 5,
    id: 'pls',
    titre: 'Mettre en PLS',
    emoji: '🔄',
    ou: 'sur la hanche de la victime',
    couleur: '#D97706',
    situation:
      'Ulysse a perdu connaissance et respire : on le met en Position Latérale de Sécurité.',
    gestes: [
      'J’enlève ses lunettes. Je place son bras, de mon côté, à angle droit du corps, paume vers le haut.',
      'Je prends son autre main et je la place dos contre son oreille, de mon côté. Je la garde en place.',
      'J’attrape sa jambe opposée derrière le genou et je la relève, pied au sol.',
      'Je tire sur cette jambe pour le faire rouler vers moi, d’un seul bloc. J’ajuste la jambe (hanche et genou à angle droit) et j’ouvre sa bouche.',
    ],
    constat: 'Ulysse est sur le côté, la bouche vers le sol : il ne peut plus s’étouffer.',
    pourquoi:
      'En PLS, la langue ne bloque plus la gorge et les liquides s’écoulent par la bouche au lieu d’aller dans les poumons.',
  },
  {
    n: 6,
    id: 'surveiller',
    titre: 'Surveiller jusqu’aux secours',
    emoji: '👀',
    ou: 'près de la tête de la victime',
    couleur: '#0B2347',
    situation: 'Les secours sont en route. Ton rôle n’est pas fini.',
    gestes: [
      'Je reste avec Ulysse et je surveille sa respiration en permanence.',
      'Je le couvre pour qu’il ne prenne pas froid et je lui parle, même s’il ne répond pas.',
      'S’il arrête de respirer : je le remets sur le dos, je fais alerter à nouveau, je commence le massage cardiaque et je fais apporter le défibrillateur.',
      'À l’arrivée des secours, je leur explique ce qui s’est passé (il se sentait mal depuis le matin) et ce que j’ai fait.',
    ],
    pourquoi:
      'L’état d’une victime peut changer à tout moment. La surveillance, c’est aussi sauver.',
  },
];

export const etapeScene = (id: string) => ETAPES_SCENE.find((e) => e.id === id) ?? null;

/** Lien ouvert par le QR d'une étape (ou du SST). */
export const lienScene = (site: string, id: string) => `${site}#/scene/${id}`;

/** Étape lue dans l'adresse : #/scene/<id>. */
export function idSceneDe(hash: string): string | null {
  const m = /^#\/scene\/([a-z]+)/.exec(hash);
  return m ? m[1] : null;
}
