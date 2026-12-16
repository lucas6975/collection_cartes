// Présentation des Ulysscoins et du Marché des transferts : écran plein, une seule fois par
// téléphone, en 3 images. Il attend que l'annonce de la Saison 2 ait été vue.
import { ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { api } from '../data/api';
import { useIdentite } from '../data/identite';
import { Ulysscoin } from './ui/Ulysscoin';

const CLE = 'team-ulysse-marche-annonce';
const CLE_S2 = 'team-ulysse-saison2-annonce';

const lire = (cle: string) => {
  try {
    return localStorage.getItem(cle) === '1';
  } catch {
    return false;
  }
};

const PAGES = [
  {
    surtitre: 'Nouvelle monnaie',
    titre: 'Voici les Ulysscoins !',
    texte: 'La pièce d’or à l’effigie d’Ulysse (sans aucune valeur réelle). Elle sert au marché.',
    etapes: [
      'Prime de bienvenue : 20 Ulysscoins + 2 par pack déjà ouvert + 5 par case du calendrier réussie.',
      'Chaque pack du jour ouvert : +10 Ulysscoins.',
      'Chaque case du calendrier réussie : +15 Ulysscoins. Et tes ventes au marché !',
    ],
  },
  {
    surtitre: 'Le marché · vendre',
    titre: 'Vends tes doublons',
    texte: 'Tu gardes toujours un exemplaire : seuls tes doublons de la Saison 2 se vendent.',
    etapes: [
      'Onglet « Vendre » : choisis un doublon.',
      'Le prix part de sa valeur (commune 10, peu commune 20, rare 40, épique 80, légendaire 200) : tu peux seulement le baisser.',
      'Vendue ? Les Ulysscoins arrivent tout seuls. Pas vendue ? Tu peux la retirer.',
    ],
  },
  {
    surtitre: 'Le marché · acheter',
    titre: 'Achète ce qui te manque',
    texte: 'Toutes les cartes en vente, avec le prénom du vendeur.',
    etapes: [
      'Onglet « Acheter » : filtre « ✨ Il me manque ».',
      'Touche « Acheter » puis confirme : la carte et les pièces changent de main d’un coup.',
      'Les échanges en face à face continuent, comme avant.',
    ],
  },
];

export function LancementMarche() {
  const { identite } = useIdentite();
  const [vu, setVu] = useState(() => lire(CLE));
  const [s2Vue, setS2Vue] = useState(() => lire(CLE_S2));
  const [page, setPage] = useState(0);
  const [solde, setSolde] = useState<number | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const jeton = identite?.jeton;

  useEffect(() => {
    const suivre = () => setS2Vue(true);
    window.addEventListener('saison2-annonce-vue', suivre);
    return () => window.removeEventListener('saison2-annonce-vue', suivre);
  }, []);

  const actif = !vu && s2Vue && !!jeton && !pathname.startsWith('/admin');
  useEffect(() => {
    if (!actif || !jeton) return;
    api
      .ulysscoins(jeton)
      .then((r) => setSolde(r.solde))
      .catch(() => undefined);
  }, [actif, jeton]);

  if (!actif) return null;

  const fermer = (versMarche = false) => {
    try {
      localStorage.setItem(CLE, '1');
    } catch {
      /* stockage indisponible : la présentation reviendra à la prochaine visite */
    }
    setVu(true);
    if (versMarche) navigate('/marche');
  };
  const p = PAGES[page];
  const derniere = page === PAGES.length - 1;

  return (
    <div
      className="fixed inset-0 z-[360] overflow-y-auto bg-navy-950 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Les Ulysscoins et le Marché des transferts"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 20%, rgba(245,197,66,.3) 0%, transparent 50%), repeating-conic-gradient(from 0deg at 50% 22%, rgba(245,197,66,0.07) 0 8deg, transparent 8deg 20deg)',
        }}
      />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {PAGES.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-8 rounded-full ${i <= page ? 'bg-sun' : 'bg-white/25'}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => fermer()}
            className="grid size-9 place-items-center rounded-full bg-white/10"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="flex flex-1 flex-col"
          >
            <motion.div
              initial={{ scale: 0.6, rotateY: 0 }}
              animate={{ scale: 1, rotateY: 360 }}
              transition={{ duration: 0.9 }}
              className="mx-auto mt-8 grid size-32 place-items-center rounded-full text-7xl"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #FFE08A, #F5C542 55%, #B07A0E)',
                boxShadow: '0 0 0 8px rgba(245,197,66,.18), 0 18px 40px -12px rgba(245,197,66,.6)',
              }}
            >
              {page === 0 ? <Ulysscoin className="size-32" /> : page === 1 ? '🏷️' : '🛒'}
            </motion.div>
            <p className="mt-6 text-center text-[11px] font-extrabold tracking-[0.18em] text-sun uppercase">
              {p.surtitre}
            </p>
            <h1 className="mt-1 text-center font-display text-[30px] leading-tight font-extrabold">
              {p.titre}
            </h1>
            <p className="mt-2 text-center text-[15px] text-white/85">{p.texte}</p>
            {page === 0 && solde !== null && (
              <p className="mx-auto mt-3 rounded-full bg-sun px-4 py-1.5 font-display text-lg font-extrabold text-navy-950">
                Tu as déjà {solde} <Ulysscoin /> !
              </p>
            )}
            <ol className="mt-5 space-y-2.5">
              {p.etapes.map((t, i) => (
                <li key={t} className="flex items-start gap-3 rounded-2xl bg-white/8 p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun font-display text-sm font-extrabold text-navy-950">
                    {i + 1}
                  </span>
                  <span className="text-[14px] leading-snug">{t}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => (derniere ? fermer(true) : setPage(page + 1))}
              className="mt-auto inline-flex h-14 w-full items-center justify-center gap-1 rounded-2xl bg-sun font-display text-[17px] font-extrabold text-navy-950 active:scale-[0.98]"
              style={{ marginTop: 24 }}
            >
              {derniere ? (
                <>
                  Aller au marché <Ulysscoin />
                </>
              ) : (
                'Suivant'
              )}
              {!derniere && <ChevronRight size={18} />}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
