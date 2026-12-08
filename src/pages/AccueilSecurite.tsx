// Espace Sécurité › Accueil sécurité (Lucas, Vincent, administrateur) : trois livrets
// (intervenants, visiteurs, transporteurs). Chaque livret : les pages de la présentation à
// tourner en plein écran (portrait ou paysage), puis le quiz de fin, adapté au téléphone et à la
// tablette.
import { Check, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { Parcours } from '../components/accueil/Parcours';
import { cx } from '../components/ui/primitives';
import { chapitresDuLivret } from '../domain/livretsAccueil';
import {
  LIVRETS,
  TEXTES,
  estComplete,
  estJuste,
  estLivret,
  quizDuLivret,
  score,
  type Langue,
  type LivretId,
  type Question,
  type Reponse,
} from '../domain/accueilSecurite';

const BASE = import.meta.env.BASE_URL;

export const COULEUR_ACCUEIL = {
  fond: 'linear-gradient(150deg, #38BDF8 0%, #0284C7 50%, #0C4A6E 100%)',
  vif: '#0369A1',
  doux: '#ECF7FD',
};

const STYLE: Record<
  LivretId,
  { fond: string; ombre: string; image: string; classeImage: string; pages: string }
> = {
  intervenants: {
    fond: 'linear-gradient(135deg, #F97316 0%, #EA580C 45%, #9A3412 100%)',
    ombre: '#9A3412',
    image: 'accueil-securite/ulysse-casque.webp',
    classeImage: 'right-1 bottom-0 h-[190px]',
    pages: '12 chapitres · quiz de 5 questions',
  },
  visiteurs: {
    fond: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 45%, #1E3A8A 100%)',
    ombre: '#1E3A8A',
    image: 'mascotte.webp',
    classeImage: 'right-3 -bottom-2 h-[196px]',
    pages: '11 chapitres · quiz de 5 questions',
  },
  transporteurs: {
    fond: 'linear-gradient(135deg, #10B981 0%, #059669 45%, #064E3B 100%)',
    ombre: '#064E3B',
    image: 'accueil-securite/ulysse-camion.webp',
    classeImage: '-right-3 bottom-1 h-[150px]',
    pages: '9 chapitres · quiz de 6 questions · 🇫🇷 🇬🇧 🇪🇸',
  },
};

/** Petite animation propre à chaque grande carte. */
function Decor({ id }: { id: LivretId }) {
  if (id === 'intervenants')
    return (
      <span className="pointer-events-none absolute top-3 right-4" aria-hidden>
        <span className="as-cle block text-[30px]">🔧</span>
      </span>
    );
  if (id === 'visiteurs')
    return (
      <span
        className="as-bulle pointer-events-none absolute top-3 right-3 rounded-2xl rounded-br-sm bg-white px-3 py-1.5 font-display text-[15px] font-extrabold text-[#1E3A8A] shadow-lg"
        aria-hidden
      >
        Bienvenue ! 👋
      </span>
    );
  return (
    <span
      className="pointer-events-none absolute inset-x-0 bottom-0 h-3 overflow-hidden"
      aria-hidden
    >
      <span className="as-route absolute inset-y-[5px] -left-10 right-0 border-t-[3px] border-dashed border-white/60" />
    </span>
  );
}

/** L'accueil de la rubrique : trois grandes cartes. */
export function OngletAccueilSecurite() {
  const navigate = useNavigate();
  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <img src={`${BASE}mascotte.webp`} alt="" className="h-24 w-auto shrink-0" />
        <p className="mb-3 rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm font-semibold text-navy-950 shadow-soft">
          Choisis le livret, puis tends le téléphone ou la tablette à la personne accueillie. Le
          livret se lit chapitre par chapitre, le quiz est à la fin !
        </p>
      </div>
      {LIVRETS.map((l, i) => {
        const s = STYLE[l.id];
        return (
          <motion.button
            key={l.id}
            type="button"
            onClick={() => navigate(`/securite/accueil-securite/${l.id}`)}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.08 + i * 0.12, type: 'spring', stiffness: 320, damping: 20 }}
            whileTap={{ scale: 0.97 }}
            className="relative flex min-h-[176px] w-full flex-col justify-end overflow-hidden rounded-[28px] p-5 text-left text-white shadow-lift"
            style={{ background: s.fond }}
          >
            <span
              className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10"
              aria-hidden
            />
            <span
              className="pointer-events-none absolute -bottom-20 left-1/3 size-48 rounded-full bg-black/10"
              aria-hidden
            />
            <img
              src={`${BASE}${s.image}`}
              alt=""
              className={cx(
                'as-ulysse absolute w-auto drop-shadow-[0_8px_14px_rgba(0,0,0,.3)]',
                s.classeImage,
              )}
              style={{ animationDelay: `${i * 0.4}s` }}
            />
            <Decor id={l.id} />
            <span className="relative max-w-[58%]">
              <b className="block font-display text-[27px] leading-none font-black tracking-tight uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,.3)]">
                {l.titre}
              </b>
              <span className="mt-1.5 block text-[14px] leading-snug font-semibold text-white/90">
                {l.sous}
              </span>
              <span
                className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12.5px] font-extrabold"
                style={{ color: s.ombre }}
              >
                Commencer <ChevronRight size={15} />
              </span>
              <span className="mt-2 block text-[11.5px] font-semibold text-white/80">
                {s.pages}
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

// ─────────────────────────────── Livret plein écran ───────────────────────────────

type Etape = 'langue' | 'pages' | 'quiz' | 'resultat';

const DRAPEAU: Record<Langue, { drapeau: string; nom: string }> = {
  fr: { drapeau: '🇫🇷', nom: 'Français' },
  en: { drapeau: '🇬🇧', nom: 'English' },
  es: { drapeau: '🇪🇸', nom: 'Español' },
};

export function LivretAccueil() {
  const { livret } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const id = estLivret(livret) ? livret : null;
  const info = LIVRETS.find((l) => l.id === id);
  const langueParam = params.get('langue') as Langue | null;
  const [langue, setLangue] = useState<Langue | null>(
    info && info.langues.length === 1
      ? info.langues[0]
      : langueParam && info?.langues.includes(langueParam)
        ? langueParam
        : null,
  );
  const [etape, setEtape] = useState<Etape>(langue ? 'pages' : 'langue');
  const [essai, setEssai] = useState(0);
  const [reponses, setReponses] = useState<Reponse[]>([]);

  // Le livret prend tout l'écran : on bloque le défilement de la page derrière.
  useEffect(() => {
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);

  if (!id || !info) return <Navigate to="/securite/accueil-securite" replace />;
  const fermer = () => navigate('/securite/accueil-securite');

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#0B1220] text-white select-none">
      {etape === 'langue' && (
        <ChoixLangue
          titre={info.titre}
          langues={info.langues}
          onFermer={fermer}
          onChoisir={(l) => {
            setLangue(l);
            setEtape('pages');
          }}
        />
      )}
      {etape === 'pages' && langue && (
        <Parcours
          titre={info.titre}
          chapitres={chapitresDuLivret(id, langue)}
          langue={langue}
          onFermer={fermer}
          onQuiz={() => {
            setReponses([]);
            setEssai((e) => e + 1);
            setEtape('quiz');
          }}
        />
      )}
      {etape === 'quiz' && langue && (
        <Quiz
          key={essai}
          titre={info.titre}
          questions={quizDuLivret(id, langue)}
          langue={langue}
          onFermer={fermer}
          onFini={(r) => {
            setReponses(r);
            setEtape('resultat');
          }}
        />
      )}
      {etape === 'resultat' && langue && (
        <Resultat
          id={id}
          questions={quizDuLivret(id, langue)}
          reponses={reponses}
          langue={langue}
          onRecommencer={() => {
            setReponses([]);
            setEssai((e) => e + 1);
            setEtape('quiz');
          }}
          onRevoir={() => setEtape('pages')}
          onTerminer={fermer}
        />
      )}
    </div>
  );
}

function BarreHaut({
  titre,
  droite,
  onFermer,
}: {
  titre: string;
  droite?: React.ReactNode;
  onFermer: () => void;
}) {
  return (
    <div className="relative z-10 flex h-14 shrink-0 items-center gap-2 px-3 pt-[env(safe-area-inset-top)] paysage-bas:h-11">
      <button
        type="button"
        onClick={onFermer}
        aria-label="Fermer"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 active:bg-white/20 paysage-bas:size-8"
      >
        <X size={20} />
      </button>
      <p className="min-w-0 flex-1 truncate font-display text-[16px] font-extrabold">
        Accueil sécurité · {titre}
      </p>
      {droite}
    </div>
  );
}

function ChoixLangue({
  titre,
  langues,
  onChoisir,
  onFermer,
}: {
  titre: string;
  langues: Langue[];
  onChoisir: (l: Langue) => void;
  onFermer: () => void;
}) {
  return (
    <>
      <BarreHaut titre={titre} onFermer={onFermer} />
      <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-6 pb-8 landscape:flex-row landscape:gap-10">
        <img
          src={`${BASE}accueil-securite/ulysse-camion.webp`}
          alt=""
          className="w-[min(78vw,360px)] landscape:w-[min(38vw,360px)]"
        />
        <div className="w-full max-w-sm">
          <p className="mb-4 text-center font-display text-[22px] font-extrabold">
            Langue · Language · Idioma
          </p>
          <div className="space-y-3">
            {langues.map((l, i) => (
              <motion.button
                key={l}
                type="button"
                onClick={() => onChoisir(l)}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="flex h-16 w-full items-center gap-4 rounded-2xl bg-white px-5 text-left font-display text-[20px] font-extrabold text-navy-950 shadow-lift active:scale-[0.98]"
              >
                <span className="text-[30px]">{DRAPEAU[l].drapeau}</span>
                {DRAPEAU[l].nom}
                <ChevronRight className="ml-auto text-muted" />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────── Quiz ───────────────────────────────

function Quiz({
  titre,
  questions,
  langue,
  onFermer,
  onFini,
}: {
  titre: string;
  questions: Question[];
  langue: Langue;
  onFermer: () => void;
  onFini: (r: Reponse[]) => void;
}) {
  const t = TEXTES[langue];
  const [n, setN] = useState(0);
  const [reponses, setReponses] = useState<Reponse[]>(() => questions.map(() => []));
  const [corrige, setCorrige] = useState(false);
  const [selection, setSelection] = useState<number | null>(null);
  const q = questions[n];
  const r = reponses[n];
  const juste = corrige && estJuste(q, r);

  const changer = (nouvelle: Reponse) =>
    setReponses((tout) => tout.map((x, i) => (i === n ? nouvelle : x)));

  const toucherChoix = (i: number) => {
    if (corrige || q.type === 'tri') return;
    if (q.type === 'unique') changer([i]);
    else changer(r.includes(i) ? r.filter((x) => x !== i) : [...r, i]);
  };

  const suivant = () => {
    if (!corrige) {
      setCorrige(true);
      return;
    }
    if (n === questions.length - 1) {
      onFini(reponses);
      return;
    }
    setN(n + 1);
    setCorrige(false);
    setSelection(null);
  };

  return (
    <>
      <BarreHaut titre={titre} onFermer={onFermer} />
      <div className="flex shrink-0 gap-1.5 px-4 pb-2">
        {questions.map((_, i) => (
          <span
            key={i}
            className={cx(
              'h-1.5 flex-1 rounded-full transition-colors',
              i < n || (i === n && corrige) ? 'bg-sun' : i === n ? 'bg-white/60' : 'bg-white/15',
            )}
          />
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={n}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.22 }}
            className="mx-auto grid max-w-5xl gap-4 pt-2 landscape:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] landscape:items-start landscape:gap-6"
          >
            {/* La question (à gauche en paysage). */}
            <div className="landscape:sticky landscape:top-0">
              <div className="flex items-end gap-3">
                <img
                  src={`${BASE}mascotte.webp`}
                  alt=""
                  className="h-20 w-auto shrink-0 paysage-bas:h-14"
                />
                <span className="mb-2 rounded-full bg-sun px-3 py-1 text-[13px] font-extrabold text-navy-950">
                  {t.question} {n + 1} / {questions.length}
                </span>
              </div>
              <h2 className="mt-3 font-display text-[22px] leading-snug font-extrabold sm:text-[26px] paysage-bas:text-[18px]">
                {q.texte}
              </h2>
              <p className="mt-2 text-[14px] font-semibold text-white/65">
                {q.type === 'tri' ? t.tri : q.type === 'multiple' ? t.plusieurs : t.une}
              </p>
            </div>

            {/* Les réponses. */}
            <div>
              {q.type === 'tri' ? (
                <Tri
                  q={q}
                  r={r}
                  corrige={corrige}
                  selection={selection}
                  onSelection={setSelection}
                  onPlacer={(el, bac) => {
                    const nv = q.elements.map((_, i) => r[i] ?? -1);
                    nv[el] = bac;
                    changer(nv);
                    setSelection(null);
                  }}
                />
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-1">
                  {q.choix.map((c, i) => {
                    const coche = r.includes(i);
                    const bonne = q.bonnes.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toucherChoix(i)}
                        className={cx(
                          'flex min-h-[60px] w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[16px] font-bold transition-colors sm:text-[18px] paysage-bas:min-h-[48px] paysage-bas:text-[15px]',
                          !corrige &&
                            (coche
                              ? 'border-sun bg-sun/15 text-white'
                              : 'border-white/15 bg-white/[.06] text-white active:bg-white/10'),
                          corrige && bonne && 'border-[#22C55E] bg-[#22C55E]/20 text-white',
                          corrige &&
                            !bonne &&
                            coche &&
                            'border-[#EF4444] bg-[#EF4444]/20 text-white',
                          corrige &&
                            !bonne &&
                            !coche &&
                            'border-white/10 bg-white/[.03] text-white/50',
                        )}
                      >
                        <span
                          className={cx(
                            'grid size-7 shrink-0 place-items-center border-2',
                            q.type === 'unique' ? 'rounded-full' : 'rounded-lg',
                            coche ? 'border-sun bg-sun text-navy-950' : 'border-white/40',
                            corrige && bonne && 'border-[#22C55E] bg-[#22C55E] text-white',
                          )}
                        >
                          {(coche || (corrige && bonne)) && <Check size={17} strokeWidth={3} />}
                        </span>
                        {c}
                      </button>
                    );
                  })}
                </div>
              )}

              <AnimatePresence>
                {corrige && (
                  <motion.p
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={cx(
                      'mt-4 rounded-2xl px-4 py-3 text-center font-display text-[18px] font-extrabold',
                      juste ? 'bg-[#22C55E]/20 text-[#86EFAC]' : 'bg-[#EF4444]/20 text-[#FCA5A5]',
                    )}
                  >
                    {juste ? `✅ ${t.juste}` : `❌ ${t.faux}`}
                  </motion.p>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={suivant}
                disabled={!estComplete(q, r)}
                className="mt-4 h-14 w-full rounded-2xl bg-sun font-display text-[18px] font-extrabold text-navy-950 shadow-lift transition-opacity disabled:opacity-35 paysage-bas:h-12"
              >
                {corrige ? t.continuer : t.valider}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}

/** Question « tri » : on touche un élément, puis sa poubelle. */
function Tri({
  q,
  r,
  corrige,
  selection,
  onSelection,
  onPlacer,
}: {
  q: Extract<Question, { type: 'tri' }>;
  r: Reponse;
  corrige: boolean;
  selection: number | null;
  onSelection: (i: number | null) => void;
  onPlacer: (element: number, bac: number) => void;
}) {
  const libres = q.elements.map((_, i) => i).filter((i) => (r[i] ?? -1) < 0);
  return (
    <div>
      <div className="flex min-h-[52px] flex-wrap gap-2">
        {libres.map((i) => (
          <motion.button
            layout
            key={i}
            type="button"
            onClick={() => onSelection(selection === i ? null : i)}
            className={cx(
              'rounded-full border-2 px-4 py-2.5 text-[15px] font-bold',
              selection === i
                ? 'border-sun bg-sun text-navy-950'
                : 'border-white/25 bg-white/10 text-white',
            )}
          >
            {q.elements[i]}
          </motion.button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {q.bacs.map((b, bi) => {
          const dedans = q.elements.map((_, i) => i).filter((i) => r[i] === bi);
          return (
            <button
              key={b.nom}
              type="button"
              onClick={() => selection !== null && !corrige && onPlacer(selection, bi)}
              className={cx(
                'flex min-h-[170px] flex-col items-center rounded-2xl border-2 p-2 pt-3 text-center transition-transform',
                selection !== null && !corrige ? 'border-sun active:scale-95' : 'border-white/15',
              )}
              style={{ background: `${b.couleur}33` }}
            >
              {/* Poubelle dessinée. */}
              <svg viewBox="0 0 60 64" className="h-12 w-auto" aria-hidden>
                <rect x="6" y="8" width="48" height="8" rx="3" fill={b.couleur} />
                <rect x="24" y="3" width="12" height="6" rx="2" fill={b.couleur} />
                <path
                  d="M10 18 H50 L46 60 H14 Z"
                  fill={b.couleur}
                  stroke="#fff"
                  strokeOpacity=".35"
                />
                <path
                  d="M22 26 V52 M30 26 V52 M38 26 V52"
                  stroke="#fff"
                  strokeOpacity=".5"
                  strokeWidth="3"
                />
              </svg>
              <b className="mt-1 text-[14px] leading-tight">{b.nom}</b>
              <span className="text-[11.5px] leading-tight text-white/70">{b.detail}</span>
              <span className="mt-2 flex w-full flex-col gap-1">
                {dedans.map((i) => {
                  const ok = q.bonnes[i] === bi;
                  return (
                    <span
                      key={i}
                      onClick={(e) => {
                        if (corrige) return;
                        e.stopPropagation();
                        // Toucher un déchet déjà placé le remet dans la liste.
                        onPlacer(i, -1);
                      }}
                      className={cx(
                        'rounded-lg px-1.5 py-1 text-[12px] leading-tight font-bold',
                        !corrige && 'bg-white text-navy-950',
                        corrige && ok && 'bg-[#22C55E] text-white',
                        corrige && !ok && 'bg-[#EF4444] text-white',
                      )}
                    >
                      {q.elements[i]}
                      {corrige && !ok && <> → {q.bacs[q.bonnes[i]].nom}</>}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Resultat({
  id,
  questions,
  reponses,
  langue,
  onRecommencer,
  onRevoir,
  onTerminer,
}: {
  id: LivretId;
  questions: Question[];
  reponses: Reponse[];
  langue: Langue;
  onRecommencer: () => void;
  onRevoir: () => void;
  onTerminer: () => void;
}) {
  const t = TEXTES[langue];
  const s = score(questions, reponses);
  const pct = Math.round((s.justes / s.total) * 100);
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-6 py-8 landscape:flex-row landscape:gap-12">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        className="relative shrink-0"
      >
        {s.reussi && (
          <span
            className="as-halo absolute inset-0 -m-6 rounded-full bg-sun/30 blur-2xl"
            aria-hidden
          />
        )}
        <img
          src={`${BASE}${s.reussi ? 'mascotte.webp' : 'securite/risque.webp'}`}
          alt=""
          className="relative h-[min(34vh,240px)] w-auto paysage-bas:h-[48vh]"
        />
      </motion.div>
      <div className="w-full max-w-md text-center">
        <p className="eyebrow text-white/60">{t.resultat}</p>
        <p
          className={cx(
            'font-display text-[64px] leading-none font-black tabular-nums paysage-bas:text-[48px]',
            s.reussi ? 'text-sun' : 'text-[#FCA5A5]',
          )}
        >
          {s.justes}/{s.total}
        </p>
        <p className="mt-1 text-[15px] font-semibold text-white/70">
          {pct} % {t.bonnesReponses}
        </p>
        <p className="mt-4 font-display text-[21px] leading-snug font-extrabold">
          {s.reussi ? (id === 'transporteurs' ? t.reussiTransport : t.reussi) : t.rate}
        </p>
        <div className="mt-6 grid gap-2.5">
          {s.reussi ? (
            <button
              type="button"
              onClick={onTerminer}
              className="h-14 rounded-2xl bg-sun font-display text-[18px] font-extrabold text-navy-950"
            >
              {t.terminer}
            </button>
          ) : (
            <button
              type="button"
              onClick={onRecommencer}
              className="h-14 rounded-2xl bg-sun font-display text-[18px] font-extrabold text-navy-950"
            >
              {t.recommencer}
            </button>
          )}
          <button
            type="button"
            onClick={onRevoir}
            className="h-12 rounded-2xl bg-white/10 text-[15px] font-bold"
          >
            {t.revoir}
          </button>
          {s.reussi && (
            <button
              type="button"
              onClick={onRecommencer}
              className="h-12 rounded-2xl text-[15px] font-bold text-white/70"
            >
              {t.recommencer}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
