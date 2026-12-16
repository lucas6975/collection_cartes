// Grand vote de la Team : « On ouvre la Saison 2 des cartes ? ». Écran plein à l'ouverture de
// l'appli le jour du vote, résultats en direct après le vote, pack bonus pour remercier.
// Une carte sur l'accueil permet de rouvrir le vote et de suivre les résultats.
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CARDS } from '../content/cards';
import { ApiError, api, type ResultatsSondage, type VoteAdmin } from '../data/api';
import { maintenant, useDecalageHorloge } from '../data/heure';
import { useIdentite } from '../data/identite';
import { game, useGame, type PackResultat } from '../data/store';
import {
  FIN_VOTE,
  SONDAGE,
  SONDAGE_ACTIF,
  pourcentages,
  sondageVisible,
  voteOuvert,
} from '../domain/sondage';
import { PackArt } from './cards/Pack';
import { PackOpening } from './cards/PackOpening';
import { CardFace } from './cards/GameCard';
import { Ulysscoin } from './ui/Ulysscoin';

const BASE = import.meta.env.BASE_URL;
const CLE_FERME = 'team-ulysse-sondage-s2-ferme';

// ── Ouverture de l'écran (depuis l'accueil ou au lancement) ──
let ouvert = false;
let apercu = false;
const abonnes = new Set<() => void>();
const changer = (o: boolean, a = false) => {
  ouvert = o;
  apercu = a;
  abonnes.forEach((f) => f());
};
export const ouvrirSondage = (enApercu = false) => changer(true, enApercu);
const useOuvert = () =>
  useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => ouvert,
  );

function useMaintenant() {
  const decalage = useDecalageHorloge();
  const [local, setLocal] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setLocal(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  return new Date(local + decalage);
}

/** Résultats en direct (actualisés toutes les 10 secondes tant qu'on les regarde). */
function useResultats(actif: boolean) {
  const [r, setR] = useState<ResultatsSondage | null>(null);
  const charger = useCallback(() => {
    api
      .sondageResultats(SONDAGE)
      .then(setR)
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!actif) return;
    charger();
    const t = setInterval(charger, 10_000);
    return () => clearInterval(t);
  }, [actif, charger]);
  return { resultats: r, setResultats: setR };
}

function Mini({ id, w, rot }: { id: string; w: number; rot: number }) {
  const carte = CARDS.find((c) => c.id === id);
  if (!carte) return null;
  return (
    <div
      style={{ width: w, height: (w * 7) / 5, transform: `rotate(${rot}deg)` }}
      className="shrink-0"
    >
      <div
        style={{
          width: 132,
          height: (132 * 7) / 5,
          transform: `scale(${w / 132})`,
          transformOrigin: 'top left',
        }}
      >
        <CardFace card={carte} total={CARDS.length} size="sm" />
      </div>
    </div>
  );
}

function Fond({ children, onFermer }: { children: ReactNode; onFermer: () => void }) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Grand vote de la Team"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[350] overflow-y-auto px-4 pt-[max(2.5rem,env(safe-area-inset-top))] pb-8"
      style={{ background: 'radial-gradient(120% 70% at 50% 0%, #2563A6, #0B2347 55%, #071733)' }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(#fff 1px, transparent 1.2px)',
          backgroundSize: '18px 18px',
        }}
      />
      <button
        type="button"
        onClick={onFermer}
        aria-label="Fermer (voter plus tard)"
        className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-10 grid size-10 place-items-center rounded-full bg-white/10 text-white/80"
      >
        <X size={18} />
      </button>
      <div className="relative mx-auto max-w-md">{children}</div>
    </motion.div>
  );
}

function Barre({
  titre,
  emoji,
  pct,
  n,
  moi,
}: {
  titre: string;
  emoji: string;
  pct: number;
  n: number;
  moi: boolean;
}) {
  return (
    <div className={`rounded-2xl p-3 ${moi ? 'bg-white/15 ring-2 ring-sun' : 'bg-white/[0.08]'}`}>
      <div className="flex items-center justify-between gap-2 text-white">
        <span className="min-w-0 font-bold">
          {emoji} {titre}{' '}
          {moi && (
            <span className="ml-1 rounded-full bg-sun px-1.5 py-0.5 text-[10px] font-extrabold whitespace-nowrap text-navy-950">
              TON VOTE
            </span>
          )}
        </span>
        <span className="shrink-0 font-display text-xl font-extrabold whitespace-nowrap">
          {pct} %
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            background: moi ? 'linear-gradient(90deg,#F5C542,#F59E0B)' : 'rgba(255,255,255,.55)',
          }}
        />
      </div>
      <p className="mt-1 text-[11px] text-white/65">
        {n} vote{n > 1 ? 's' : ''}
      </p>
    </div>
  );
}

export function ResultatsSondageBarres({
  resultats,
  moi,
}: {
  resultats: ResultatsSondage | null;
  moi: 'saison2' | 'album' | null;
}) {
  const s2 = resultats?.saison2 ?? 0;
  const al = resultats?.album ?? 0;
  const [p2, pa] = pourcentages(s2, al);
  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
        📊 En direct · {s2 + al} votant{s2 + al > 1 ? 's' : ''}
      </p>
      <Barre titre="Saison 2, on fonce !" emoji="🚀" pct={p2} n={s2} moi={moi === 'saison2'} />
      <Barre titre="Je finis mon album d’abord" emoji="🧩" pct={pa} n={al} moi={moi === 'album'} />
    </div>
  );
}

/** Annonce avant le vote : 1 mois de Team Ulysse, merci à tous, et les vrais chiffres. */
function Annonce({ onSuite }: { onSuite: () => void }) {
  const [stats, setStats] = useState<{ joueurs: number; packs: number; cartes: number } | null>(
    null,
  );
  useEffect(() => {
    api
      .statsTeam()
      .then(setStats)
      .catch(() => undefined);
  }, []);
  const chiffres = [
    {
      v: stats?.joueurs,
      l: 'collègues dans la Team',
      visuel: (
        <img
          src={`${BASE}coalition-equipe.webp`}
          alt=""
          className="size-full object-cover object-[60%_30%]"
        />
      ),
    },
    {
      v: stats?.packs,
      l: 'packs ouverts',
      visuel: (
        <div className="flex size-full items-center justify-center">
          {/* Le vrai pack de l'appli (paquet cadeau pendant les fêtes), réduit. */}
          <div style={{ width: 54, height: (54 * 7) / 5 }} className="-rotate-6">
            <div
              style={{ width: 260, transform: `scale(${54 / 260})`, transformOrigin: 'top left' }}
            >
              <PackArt />
            </div>
          </div>
        </div>
      ),
    },
    {
      v: stats?.cartes,
      l: 'cartes sécurité découvertes',
      visuel: (
        <div className="flex size-full items-center justify-center">
          <Mini id="extincteur-co2" w={40} rot={-14} />
          <div className="relative z-10 -mx-4 -translate-y-1">
            <Mini id="ulysse" w={46} rot={0} />
          </div>
          <Mini id="casque" w={40} rot={14} />
        </div>
      ),
    },
  ];
  return (
    <div className="text-center text-white">
      <motion.p
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 14 }}
        className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-[12px] font-extrabold tracking-wider text-navy-950 uppercase"
      >
        🎉 1 mois de Team Ulysse !
      </motion.p>
      <motion.img
        src={`${BASE}ulysse-accueil.webp`}
        alt="Ulysse"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mx-auto mt-4 h-44 w-44 rounded-full object-cover object-top ring-4 ring-sun/70 shadow-[0_12px_30px_rgba(0,0,0,.45)]"
      />
      <h1 className="mt-4 font-display text-[30px] leading-[1.05] font-extrabold">
        Merci la Team ! 💛
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-white/85">
        1 mois après le lancement de l’appli, on vous a vus ouvrir vos packs chaque matin, traquer
        la carte qui manque, échanger dans les couloirs… Tout le monde s’est pris au jeu&nbsp;! 🔥
        Et votre culture sécurité s’est renforcée en vous amusant. Merci&nbsp;!
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {chiffres.map((c, i) => (
          <motion.div
            key={c.l}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            className="overflow-hidden rounded-2xl bg-white/10 pb-3 ring-1 ring-white/15"
          >
            <div className="h-[84px] overflow-hidden">{c.visuel}</div>
            <p className="mt-2 font-display text-[24px] leading-none font-extrabold text-sun tabular-nums">
              {c.v?.toLocaleString('fr-FR') ?? '…'}
            </p>
            <p className="mt-1 px-1.5 text-[11.5px] leading-tight text-white/75">{c.l}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-5 text-[15px] font-semibold text-white/90">
        Et maintenant… Ulysse a une surprise. C’est vous qui décidez&nbsp;!
      </p>
      <button
        type="button"
        onClick={onSuite}
        className="mt-5 h-14 w-full rounded-2xl bg-sun font-display text-[17px] font-extrabold text-navy-950 shadow-[0_10px_24px_rgba(245,197,66,.35)] active:scale-[0.98]"
      >
        Découvrir la suite 👉
      </button>
    </div>
  );
}

/** Teaser de la Saison 2 : le marché des transferts, annoncé sans tout dévoiler. */
function TeaserMarche() {
  const prix = [
    { id: 'consignation', p: 40, rot: -10 },
    { id: 'ulysse', p: 200, rot: 2 },
    { id: 'lsr-2-dispositifs', p: 80, rot: 12 },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="relative mt-5 overflow-hidden rounded-3xl p-4 text-white ring-1 ring-sun/40"
      style={{ background: 'linear-gradient(135deg, rgba(245,197,66,.16), rgba(255,255,255,.04))' }}
    >
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
        🔒 Nouveauté Saison 2
      </p>
      <p className="mt-1 max-w-[64%] font-display text-[21px] leading-tight font-extrabold">
        Le Marché des transferts arrive…
      </p>
      <p className="mt-1 max-w-[62%] text-[13px] leading-snug text-white/80">
        Vends tes doublons, achète les cartes qui te manquent, avec une nouvelle monnaie virtuelle.
      </p>
      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-sun px-2.5 py-1 text-[11.5px] font-extrabold text-navy-950">
        <Ulysscoin /> Les Ulysscoins · bientôt dévoilés
      </span>
      <div className="absolute top-10 right-3 flex" aria-hidden>
        {prix.map((c, i) => (
          <div key={c.id} className={i ? 'ml-1' : ''} style={{ transform: `rotate(${c.rot}deg)` }}>
            <div className="blur-[1.5px] saturate-[.6]">
              <Mini id={c.id} w={38} rot={0} />
            </div>
            <span className="relative -mt-2.5 block rounded-full bg-navy-950 px-1 py-0.5 text-center text-[10px] font-extrabold whitespace-nowrap text-sun ring-1 ring-sun/60">
              {c.p} <Ulysscoin />
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/** Écran plein du vote, monté une fois dans l'appli (AppShell). */
export function SondageSaison2() {
  const { identite } = useIdentite();
  const { progress, cards } = useGame();
  const navigate = useNavigate();
  const now = useMaintenant();
  const estOuvert = useOuvert();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [pack, setPack] = useState<PackResultat | null>(null);
  const [voteApercu, setVoteApercu] = useState<'saison2' | 'album' | null>(null);
  // D'abord l'annonce « 1 mois de Team Ulysse », puis le vote.
  const [annonceVue, setAnnonceVue] = useState(false);
  const jeton = identite?.jeton ?? null;
  const vote = apercu ? voteApercu : (progress.sondageS2?.choix ?? null);
  const { resultats, setResultats } = useResultats(estOuvert && !!vote);

  // Déjà voté sur un autre téléphone : on retrouve le vote.
  useEffect(() => {
    if (!jeton || progress.sondageS2 || !sondageVisible(maintenant())) return;
    api
      .sondageMonVote(jeton, SONDAGE)
      .then((c) => {
        if (c) game.noterVoteSondage(c);
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jeton]);

  // Ouverture automatique le jour du vote, une fois par lancement de l'appli.
  useEffect(() => {
    if (!jeton || progress.sondageS2 || !voteOuvert(now)) return;
    try {
      if (sessionStorage.getItem(CLE_FERME)) return;
    } catch {
      /* rien */
    }
    changer(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jeton, progress.sondageS2, voteOuvert(now)]);

  const fermer = () => {
    try {
      sessionStorage.setItem(CLE_FERME, '1');
    } catch {
      /* rien */
    }
    setVoteApercu(null);
    setAnnonceVue(false);
    changer(false);
  };

  const voter = async (choix: 'saison2' | 'album') => {
    setErreur(null);
    if (apercu) {
      setVoteApercu(choix);
      setResultats({ saison2: 37, album: 21 });
      return;
    }
    if (!jeton) return;
    setEnvoi(true);
    try {
      const r = await api.sondageVoter(jeton, SONDAGE, choix);
      setResultats(r);
      game.noterVoteSondage(choix);
      navigator.vibrate?.(60);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Le vote n’est pas passé, réessaie.');
    } finally {
      setEnvoi(false);
    }
  };

  const possedees = new Set(progress.cards.map((c) => c.cardId)).size;
  const manque = Math.max(0, cards.length - possedees);
  const packAOuvrir = !apercu && progress.sondageS2 && !progress.sondageS2.pack;

  return (
    <>
      <AnimatePresence>
        {estOuvert && (
          <Fond onFermer={fermer}>
            {!vote && !annonceVue ? (
              <Annonce
                onSuite={() => {
                  setAnnonceVue(true);
                  document.querySelector('[aria-label="Grand vote de la Team"]')?.scrollTo(0, 0);
                }}
              />
            ) : !vote ? (
              <>
                <div className="flex items-end gap-2">
                  <motion.img
                    src={`${BASE}mascotte.webp`}
                    alt="Ulysse"
                    className="h-40 w-auto shrink-0 drop-shadow-[0_10px_18px_rgba(0,0,0,.45)]"
                    initial={{ x: -30, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 14 }}
                  />
                  <motion.div
                    className="mb-6 rounded-[20px] rounded-bl-[4px] bg-white px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,.3)]"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 220, damping: 15 }}
                  >
                    <p className="font-display text-[17px] leading-tight font-extrabold text-navy-950">
                      La Team, j’ai besoin de vous ! 📣
                    </p>
                    <p className="mt-1 text-[13px] leading-snug text-ink/75">
                      C’est vous qui décidez de la suite de l’aventure.
                    </p>
                  </motion.div>
                </div>
                <p className="mt-2 text-center text-[11px] font-extrabold tracking-[0.18em] text-sun uppercase">
                  🗳️ Grand vote de la Team {apercu && '· aperçu admin'}
                </p>
                <h1 className="mt-1 text-center font-display text-[28px] leading-[1.05] font-extrabold text-white">
                  On ouvre la Saison 2<br />
                  des cartes ?
                </h1>
                <p className="mt-2 text-center text-sm text-white/80">
                  Beaucoup d’entre vous ont déjà complété leur album. Ulysse a d’autres cartes dans
                  sa cape…
                </p>
                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    disabled={envoi}
                    onClick={() => void voter('saison2')}
                    className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#F5C542] to-[#F59E0B] p-4 text-left text-navy-950 shadow-[0_10px_24px_rgba(245,197,66,.35)] transition-transform active:scale-[0.98] disabled:opacity-70"
                  >
                    <div className="absolute -right-2 -bottom-3 flex" aria-hidden>
                      <Mini id="lsr-2-dispositifs" w={50} rot={-12} />
                      <div className="-ml-6 translate-y-1">
                        <Mini id="ulysse" w={56} rot={4} />
                      </div>
                      <div className="-ml-6">
                        <Mini id="consignation" w={50} rot={14} />
                      </div>
                    </div>
                    <p className="text-3xl">🚀</p>
                    <p className="mt-1 max-w-[62%] font-display text-[19px] leading-tight font-extrabold">
                      Saison 2, on fonce !
                    </p>
                    <p className="mt-1 max-w-[60%] text-[12.5px] font-semibold text-navy-950/80">
                      De nouvelles cartes sécurité très bientôt. Ma collection Saison 1 reste dans
                      mon album.
                    </p>
                    <span className="mt-2 inline-flex max-w-[64%] items-center gap-1.5 rounded-full bg-navy-950/12 px-2.5 py-1 text-[11.5px] leading-tight font-bold">
                      🏁 Arrivé(e) plus tard ? Tout le monde repart de zéro, à égalité !
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={envoi}
                    onClick={() => void voter('album')}
                    className="relative w-full overflow-hidden rounded-3xl bg-white/10 p-4 text-left text-white ring-2 ring-white/25 transition-transform active:scale-[0.98] disabled:opacity-70"
                  >
                    <p className="text-3xl">🧩</p>
                    <p className="mt-1 font-display text-[19px] leading-tight font-extrabold">
                      Pas si vite, je finis mon album d’abord !
                    </p>
                    <p className="mt-1 text-[12.5px] text-white/80">
                      Il me manque encore des cartes : je veux décrocher les {cards.length} avant de
                      passer à la suite.
                    </p>
                    <p className="mt-1 text-[11.5px] text-white/60 italic">
                      (Bon à savoir : avec la Saison 2, tout le monde repart à zéro, à égalité.)
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-bold">
                      📚 Toi : {possedees}/{cards.length}
                      {manque ? ` · il t’en manque ${manque}` : ' · album complet !'}
                    </span>
                  </button>
                </div>
                {erreur && (
                  <p className="mt-3 rounded-xl bg-white/15 px-3 py-2 text-center text-sm font-bold text-white">
                    {erreur}
                  </p>
                )}
                <TeaserMarche />
                <p className="mt-4 text-center text-[11.5px] text-white/60">
                  Vote ouvert jusqu’à jeudi minuit · 1 vote par personne · Résultat annoncé vendredi
                  matin
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center text-center">
                  <img
                    src={`${BASE}mascotte.webp`}
                    alt=""
                    className="h-36 w-auto drop-shadow-[0_10px_18px_rgba(0,0,0,.45)]"
                  />
                  <motion.span
                    className="mt-2 grid size-12 place-items-center rounded-full bg-[#16A34A] text-white shadow-[0_0_0_8px_rgba(22,163,74,.25)]"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                  >
                    <Check size={26} strokeWidth={3} />
                  </motion.span>
                  <h1 className="mt-3 font-display text-[26px] leading-tight font-extrabold text-white">
                    Vote enregistré, merci !
                  </h1>
                  <p className="mt-1 text-sm text-white/80">
                    Ulysse compte les bulletins… 🧮
                    <br />
                    Résultat officiel vendredi matin.
                  </p>
                </div>
                <div className="mt-6">
                  <ResultatsSondageBarres resultats={resultats} moi={vote} />
                </div>
                {packAOuvrir ? (
                  <>
                    <div className="mt-5 rounded-2xl bg-white/10 p-3 text-center text-[13px] text-white/85">
                      🎁 Pour te remercier d’avoir voté : <b className="text-sun">+1 pack bonus</b>{' '}
                      à ouvrir tout de suite !
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        changer(false);
                        setPack(game.ouvrirPackSondage());
                      }}
                      className="mt-4 h-14 w-full rounded-2xl bg-sun font-display text-[17px] font-extrabold text-navy-950"
                    >
                      Ouvrir mon pack bonus
                    </button>
                  </>
                ) : (
                  !apercu && (
                    <p className="mt-5 text-center text-sm text-white/75">
                      🎁 Ton pack bonus de remerciement est ouvert.
                    </p>
                  )
                )}
                <TeaserMarche />
                <button
                  type="button"
                  onClick={fermer}
                  className="mt-2 h-11 w-full rounded-2xl text-sm font-bold text-white/70"
                >
                  Continuer vers l’appli
                </button>
              </>
            )}
          </Fond>
        )}
      </AnimatePresence>
      <PackOpening
        result={pack}
        total={cards.length}
        onClose={() => setPack(null)}
        onCollection={() => {
          setPack(null);
          changer(false);
          navigate('/collection');
        }}
      />
    </>
  );
}

/** Admin : qui a voté quoi, avec prénom et nom (actualisé toutes les 30 secondes une fois ouvert). */
function VotantsAdmin({ code }: { code: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [votes, setVotes] = useState<VoteAdmin[] | null>(null);
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
    if (!ouvert) return;
    const charger = () =>
      api
        .adminSondageVotes(code, SONDAGE)
        .then((v) => {
          setVotes(v);
          setErreur(false);
        })
        .catch(() => setErreur(true));
    charger();
    const t = setInterval(charger, 30_000);
    return () => clearInterval(t);
  }, [ouvert, code]);
  const colonne = (choix: VoteAdmin['choix'], titre: string) => {
    const liste = (votes ?? []).filter((v) => v.choix === choix);
    return (
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-[11px] font-extrabold text-sun">
          {titre} · {liste.length}
        </p>
        <ul className="space-y-0.5 text-[12px] text-white/90">
          {liste.map((v) => (
            <li key={`${v.prenom}-${v.nom}`} className="truncate">
              {v.prenom} {v.nom}
            </li>
          ))}
        </ul>
      </div>
    );
  };
  return (
    <div className="relative mt-3 rounded-2xl bg-white/10 p-3">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        className="w-full text-left text-[12px] font-bold text-white/85"
      >
        🔐 Admin · {ouvert ? 'Masquer' : 'Voir'} qui a voté quoi
      </button>
      {ouvert &&
        (erreur ? (
          <p className="mt-2 text-[12px] text-white/70">Impossible de charger les votes.</p>
        ) : !votes ? (
          <p className="mt-2 text-[12px] text-white/70">Chargement…</p>
        ) : (
          <div className="mt-2 flex gap-3">
            {colonne('saison2', '🚀 Oui, Saison 2')}
            {colonne('album', '🧩 Non, album')}
          </div>
        ))}
    </div>
  );
}

/** Carte de l'accueil : rouvrir le vote, puis suivre les résultats jusqu'à vendredi soir. */
export function CarteSondage() {
  const { identite, codeAdmin } = useIdentite();
  const { progress } = useGame();
  const now = useMaintenant();
  const visible = sondageVisible(now);
  const aVoter = voteOuvert(now) && !progress.sondageS2 && !!identite?.jeton;
  const { resultats } = useResultats(visible && !aVoter);
  // Administrateur : aperçu avant le jour J.
  if (!visible)
    return codeAdmin && SONDAGE_ACTIF && now.getTime() < FIN_VOTE ? (
      <button
        type="button"
        onClick={() => ouvrirSondage(true)}
        className="w-full rounded-2xl border-2 border-dashed border-[#2563A6] bg-white p-3 text-sm font-bold text-[#1E40AF]"
      >
        🗳️ Aperçu du sondage Saison 2 (admin) · il s’ouvrira à tous jeudi à 0 h
      </button>
    ) : null;
  return (
    <div
      className="relative overflow-hidden rounded-3xl p-4 text-white shadow-lift"
      style={{ background: 'radial-gradient(120% 90% at 0% 0%, #2563A6, #0B2347 60%)' }}
    >
      <img
        src={`${BASE}mascotte.webp`}
        alt=""
        className={`pointer-events-none absolute -right-2 h-28 w-auto ${aVoter ? '-bottom-4 opacity-90' : 'top-2 opacity-25'}`}
      />
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
        🗳️ Grand vote de la Team
      </p>
      <p className="mt-1 max-w-[70%] font-display text-xl leading-tight font-extrabold">
        On ouvre la Saison 2 des cartes ?
      </p>
      {aVoter ? (
        <>
          <p className="mt-1 max-w-[68%] text-[13px] text-white/85">
            Vote avant jeudi minuit : un pack bonus t’attend pour te remercier !
          </p>
          <button
            type="button"
            onClick={() => ouvrirSondage()}
            className="mt-3 rounded-xl bg-sun px-4 py-2.5 text-sm font-extrabold text-navy-950"
          >
            Je vote !
          </button>
        </>
      ) : (
        <div className="relative mt-3">
          <ResultatsSondageBarres resultats={resultats} moi={progress.sondageS2?.choix ?? null} />
          {voteOuvert(now) ? (
            <p className="mt-2 text-[11.5px] text-white/70">
              Vote ouvert jusqu’à jeudi minuit · résultat officiel vendredi matin
            </p>
          ) : (
            <div className="mt-3 rounded-2xl bg-sun/15 p-3 text-[13px] leading-snug text-white">
              <b className="text-sun">Vote clos, merci à tous pour vos votes ! 💛</b>
              <br />
              La Saison 2 se prépare en coulisses… Encore un peu de patience avant son lancement,
              Ulysse vous réserve des surprises ! 🔥
            </div>
          )}
        </div>
      )}
      {codeAdmin && <VotantsAdmin code={codeAdmin} />}
    </div>
  );
}
