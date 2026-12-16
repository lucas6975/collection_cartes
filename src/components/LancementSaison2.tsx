// Annonce du lancement de la Saison 2 (16 décembre 2026) : écran plein, affiché une seule fois
// par téléphone, en deux images (la Saison 2, puis « Qui l'a ? »).
import { ChevronRight, Search, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { CARDS_SAISON_2 } from '../content/cards';
import { categoriesDeSaison } from '../content/categories';
import { CardFace } from './cards/GameCard';
import { Icon } from './ui/Icon';
import { Ulysscoin } from './ui/Ulysscoin';

const BASE = import.meta.env.BASE_URL;
const CLE = 'team-ulysse-saison2-annonce';

function dejaVu() {
  try {
    return localStorage.getItem(CLE) === '1';
  } catch {
    return false;
  }
}

const APERCU = ['s2-iso-45001', 's2-caces-r489', 's2-ceinture'];

export function LancementSaison2() {
  const [ouvert, setOuvert] = useState(() => !dejaVu());
  const [page, setPage] = useState(0);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (!ouvert || pathname.startsWith('/admin')) return null;

  const fermer = (versPack = false) => {
    try {
      localStorage.setItem(CLE, '1');
    } catch {
      /* stockage indisponible : l'annonce reviendra à la prochaine visite */
    }
    setOuvert(false);
    if (versPack) navigate('/cartes');
    window.dispatchEvent(new Event('saison2-annonce-vue'));
  };

  const themes = categoriesDeSaison(2).filter((c) => c.id !== 'ulysse');

  return (
    <div
      className="fixed inset-0 z-[360] overflow-y-auto bg-navy-950 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 text-white"
      role="dialog"
      aria-modal="true"
      aria-label="La Saison 2 des cartes est lancée"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, #2563A6 0%, transparent 55%), repeating-conic-gradient(from 0deg at 50% 22%, rgba(245,197,66,0.08) 0 8deg, transparent 8deg 20deg)',
        }}
      />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {[0, 1].map((i) => (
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
          {page === 0 ? (
            <motion.div
              key="s2"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-1 flex-col"
            >
              <div className="relative mx-auto mt-4 h-[170px] w-[260px]">
                {APERCU.map((id, i) => {
                  const c = CARDS_SAISON_2.find((x) => x.id === id)!;
                  return (
                    <motion.div
                      key={id}
                      initial={{ y: 40, opacity: 0, rotate: 0 }}
                      animate={{ y: 0, opacity: 1, rotate: (i - 1) * 12 }}
                      transition={{ delay: 0.15 + i * 0.12, type: 'spring', damping: 14 }}
                      className="absolute top-0 aspect-[5/7] w-[110px]"
                      style={{ left: 75 + (i - 1) * 70, zIndex: i === 1 ? 2 : 1 }}
                    >
                      <CardFace card={c} total={36} size="sm" />
                    </motion.div>
                  );
                })}
              </div>
              <p className="mt-8 text-center text-[11px] font-extrabold tracking-[0.18em] text-sun uppercase">
                Team Ulysse · Nouvelle saison
              </p>
              <h1 className="mt-1 text-center font-display text-[30px] leading-tight font-extrabold">
                La Saison 2 est lancée&nbsp;!
              </h1>
              <p className="mt-2 text-center text-[15px] text-white/85">
                36 nouvelles cartes sécurité à collectionner, dès ton pack d’aujourd’hui.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {themes.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-2 rounded-xl bg-white/8 px-2.5 py-2 ring-1 ring-white/10"
                  >
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-lg"
                      style={{ background: t.couleur }}
                    >
                      <Icon name={t.icone} size={16} color="white" />
                    </span>
                    <span className="text-[12.5px] leading-tight font-bold">{t.nom}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-2xl bg-sun/15 p-3 text-[13.5px] leading-snug ring-1 ring-sun/40">
                <p className="font-extrabold text-sun">
                  <Sparkles size={14} className="mr-1 inline" />
                  Tout le monde repart à zéro, à égalité&nbsp;!
                </p>
                <p className="mt-1 text-white/85">
                  Le classement repart de 0. Ta Saison 1 reste dans ton album. Réunis les 5 normes
                  pour débloquer « Ulysse, Capitaine de la Team ».
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPage(1)}
                className="mt-auto inline-flex h-14 w-full items-center justify-center gap-1 rounded-2xl bg-sun pt-0 font-display text-[17px] font-extrabold text-navy-950 active:scale-[0.98]"
                style={{ marginTop: 20 }}
              >
                Suivant <ChevronRight size={18} />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="quila"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-1 flex-col"
            >
              <img
                src={`${BASE}mascotte.webp`}
                alt=""
                className="mx-auto mt-4 h-40 w-auto object-contain"
              />
              <p className="mt-4 text-center text-[11px] font-extrabold tracking-[0.18em] text-sun uppercase">
                Nouveauté Saison 2
              </p>
              <h1 className="mt-1 text-center font-display text-[30px] leading-tight font-extrabold">
                <Search size={26} className="mr-1 inline -translate-y-0.5" />
                Qui l’a&nbsp;?
              </h1>
              <p className="mt-2 text-center text-[15px] text-white/85">
                Une carte te manque ? Découvre quels collègues l’ont en double.
              </p>
              <ol className="mt-5 space-y-2.5">
                {[
                  'Dans ton album, touche une carte qui te manque.',
                  'Touche « Qui l’a ? » : Ulysse te montre qui l’a en double.',
                  'Va le voir et proposez-vous un échange en face à face.',
                ].map((t, i) => (
                  <li key={t} className="flex items-start gap-3 rounded-2xl bg-white/8 p-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun font-display text-sm font-extrabold text-navy-950">
                      {i + 1}
                    </span>
                    <span className="text-[14px] leading-snug">{t}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-center text-[12.5px] text-white/60">
                Tu as masqué ton nom dans le classement ? Tu n’apparais pas dans « Qui l’a ? ».
              </p>
              <div className="mt-3 rounded-2xl p-3 text-center text-[13px] ring-1 ring-white/15">
                🔒 Bientôt : le <b>Marché des transferts</b> et les <b>Ulysscoins</b> <Ulysscoin />
              </div>
              <button
                type="button"
                onClick={() => fermer(true)}
                className="mt-5 h-14 w-full rounded-2xl bg-sun font-display text-[17px] font-extrabold text-navy-950 active:scale-[0.98]"
              >
                Ouvrir mon pack Saison 2 🚀
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
