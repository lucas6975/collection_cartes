// Page du poste de garde, ouverte par un QR code (clé secrète dans le lien, gardée ensuite sur
// l'appareil) : qui fait son accueil sécurité aujourd'hui, en direct. Une seule page, gros
// chiffres et couleurs, rien d'autre à toucher.
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cx } from '../components/ui/primitives';
import { ApiError, api, type AccueilEnDirect } from '../data/api';

const BASE = import.meta.env.BASE_URL;
const CLE = 'team-ulysse-poste-garde';
const RAFRAICHIR = 4000;

const LIVRET: Record<
  AccueilEnDirect['livret'],
  { nom: string; emoji: string; couleur: string; image: string; position: string }
> = {
  intervenants: {
    nom: 'Intervenant',
    emoji: '🛠️',
    couleur: '#EA580C',
    image: 'carte-intervenants.webp',
    position: '40% 30%',
  },
  visiteurs: {
    nom: 'Visiteur',
    emoji: '👋',
    couleur: '#2563EB',
    image: 'carte-visiteurs.webp',
    position: '30% 25%',
  },
  transporteurs: {
    nom: 'Transporteur',
    emoji: '🚛',
    couleur: '#059669',
    image: 'carte-transporteurs.webp',
    position: '50% 35%',
  },
};

const STATUT = {
  en_cours: { label: 'Lit le livret', emoji: '📖', couleur: '#3B82F6', fond: '#DBEAFE' },
  quiz: { label: 'Au quiz', emoji: '📝', couleur: '#F59E0B', fond: '#FEF3C7' },
  reussi: { label: 'VALIDÉ', emoji: '✅', couleur: '#16A34A', fond: '#DCFCE7' },
  echoue: { label: 'À REFAIRE', emoji: '❌', couleur: '#DC2626', fond: '#FEE2E2' },
} as const;

function lireCle(): string | null {
  const m = /[?&]cle=([A-Za-z0-9-]+)/.exec(location.hash);
  try {
    if (m) {
      localStorage.setItem(CLE, m[1]);
      // On retire la clé de la barre d'adresse (écran visible de tous).
      history.replaceState(null, '', `${location.pathname}#/poste-garde`);
      return m[1];
    }
    return localStorage.getItem(CLE);
  } catch {
    return m?.[1] ?? null;
  }
}

const heure = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export function PosteGarde() {
  const [cle] = useState(lireCle);
  const [liste, setListe] = useState<AccueilEnDirect[] | null>(null);
  const [refuse, setRefuse] = useState(false);
  const [horsLigne, setHorsLigne] = useState(false);
  const [maintenant, setMaintenant] = useState(() => new Date());
  const [arrivee, setArrivee] = useState<AccueilEnDirect | null>(null);
  const connus = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!cle) return;
    let fini = false;
    const charger = async () => {
      if (document.hidden) return;
      try {
        const l = await api.posteGardeListe(cle);
        if (fini) return;
        // Nouvelle personne : grand bandeau d'arrivée.
        if (connus.current) {
          const nouveau = l.find((p) => !connus.current!.has(p.id));
          if (nouveau) setArrivee(nouveau);
        }
        connus.current = new Set(l.map((p) => p.id));
        setListe(l);
        setHorsLigne(false);
      } catch (e) {
        if (fini) return;
        if (e instanceof ApiError && !e.horsLigne) setRefuse(true);
        else setHorsLigne(true);
      }
    };
    void charger();
    const t = setInterval(charger, RAFRAICHIR);
    const h = setInterval(() => setMaintenant(new Date()), 1000);
    return () => {
      fini = true;
      clearInterval(t);
      clearInterval(h);
    };
  }, [cle]);

  useEffect(() => {
    if (!arrivee) return;
    const t = setTimeout(() => setArrivee(null), 6000);
    return () => clearTimeout(t);
  }, [arrivee]);

  if (!cle || refuse)
    return (
      <div className="grid min-h-dvh place-items-center bg-[#1E1B4B] p-6 text-center text-white">
        <div>
          <img src={`${BASE}mascotte.webp`} alt="" className="mx-auto h-48 w-auto" />
          <p className="mt-4 font-display text-[28px] font-extrabold">Poste de garde</p>
          <p className="mt-2 text-[17px] text-white/75">
            Scannez le QR code du poste de garde pour ouvrir cette page.
          </p>
        </div>
      </div>
    );

  const tri = [...(liste ?? [])].sort((a, b) => {
    const actif = (p: AccueilEnDirect) => (p.statut === 'en_cours' || p.statut === 'quiz' ? 0 : 1);
    return actif(a) - actif(b) || b.maj.localeCompare(a.maj);
  });
  const compte = (s: keyof typeof STATUT) => (liste ?? []).filter((p) => p.statut === s).length;

  return (
    <div className="min-h-dvh bg-[radial-gradient(circle_at_15%_0%,#4F46E5_0%,#1E1B4B_45%,#0F0A2E_100%)] pb-10 text-white">
      {/* Bandeau : titre, direct, heure, Ulysse au camion. */}
      <header className="relative overflow-hidden">
        <img
          src={`${BASE}accueil-securite/carte-garde.webp`}
          alt=""
          className="as-zoom absolute inset-y-0 right-0 h-full w-[70%] object-cover opacity-90"
          style={{
            maskImage: 'linear-gradient(90deg, transparent 0%, #000 45%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 45%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1E1B4B] via-[#1E1B4B]/80 to-transparent" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-2 px-5 pt-[max(20px,env(safe-area-inset-top))] pb-6 sm:px-8 sm:pt-10 sm:pb-16">
          <span
            className={cx(
              'inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-[13px] font-black tracking-wider',
              horsLigne ? 'bg-[#DC2626]' : 'bg-[#16A34A]',
            )}
          >
            <span className="relative flex size-2.5">
              {!horsLigne && (
                <span className="absolute inset-0 animate-ping rounded-full bg-white" />
              )}
              <span className="relative size-2.5 rounded-full bg-white" />
            </span>
            {horsLigne ? 'CONNEXION PERDUE' : 'EN DIRECT'}
          </span>
          <h1 className="font-display text-[30px] leading-none font-black tracking-tight sm:text-[44px]">
            Accueils sécurité
          </h1>
          <p className="text-[16px] font-semibold text-white/80 sm:text-[19px]">
            {maintenant.toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}{' '}
            ·{' '}
            <b className="font-display text-white tabular-nums">
              {maintenant.toLocaleTimeString('fr-FR')}
            </b>
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Les 4 compteurs. */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.keys(STATUT) as (keyof typeof STATUT)[]).map((s, i) => (
            <motion.div
              key={s}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-3xl p-4 shadow-lg"
              style={{ background: STATUT[s].couleur }}
            >
              <motion.p
                key={compte(s)}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="font-display text-[44px] leading-none font-black tabular-nums sm:text-[56px]"
              >
                {compte(s)}
              </motion.p>
              <p className="mt-1 text-[15px] font-extrabold">
                {STATUT[s].emoji} {s === 'reussi' ? 'Validés' : STATUT[s].label}
              </p>
            </motion.div>
          ))}
        </div>

        {liste === null ? (
          <p className="mt-16 text-center text-[18px] text-white/60">Chargement…</p>
        ) : tri.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center">
            <img src={`${BASE}mascotte.webp`} alt="" className="as-ulysse h-44 w-auto" />
            <p className="mt-3 font-display text-[24px] font-extrabold">Personne pour l’instant</p>
            <p className="text-[16px] text-white/65">
              Les arrivées apparaîtront ici toutes seules.
            </p>
          </div>
        ) : (
          <motion.div layout className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {tri.map((p) => (
                <CartePersonne key={p.id} p={p} maintenant={maintenant} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      {/* Nouvelle arrivée. */}
      <AnimatePresence>
        {arrivee && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-xl items-center gap-4 rounded-3xl bg-sun p-4 text-navy-950 shadow-2xl"
          >
            <span className="text-[40px]">{LIVRET[arrivee.livret].emoji}</span>
            <span>
              <b className="block font-display text-[20px] leading-tight font-black">
                Nouvelle arrivée !
              </b>
              <span className="text-[16px] font-bold">
                {arrivee.prenom} {arrivee.nom} · {arrivee.societe}
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Anneau({ valeur, couleur, emoji }: { valeur: number; couleur: string; emoji?: string }) {
  const r = 40;
  const tour = 2 * Math.PI * r;
  return (
    <div className="relative size-[96px] shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#E2E8F0" strokeWidth="11" />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={couleur}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={tour}
          initial={{ strokeDashoffset: tour }}
          animate={{ strokeDashoffset: tour * (1 - valeur / 100) }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>
      <span
        className={cx(
          'absolute inset-0 grid place-items-center font-display font-black tabular-nums',
          emoji ? 'text-[38px]' : 'text-[22px]',
        )}
        style={{ color: couleur }}
      >
        {emoji ?? `${valeur}%`}
      </span>
    </div>
  );
}

function CartePersonne({ p, maintenant }: { p: AccueilEnDirect; maintenant: Date }) {
  const l = LIVRET[p.livret];
  const s = STATUT[p.statut];
  const fini = p.statut === 'reussi' || p.statut === 'echoue';
  const inactif = !fini && maintenant.getTime() - new Date(p.maj).getTime() > 15 * 60 * 1000;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.8, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className={cx(
        'relative overflow-hidden rounded-[28px] bg-white text-navy-950 shadow-xl',
        p.statut === 'reussi' && 'ring-4 ring-[#22C55E]',
        p.statut === 'echoue' && 'ring-4 ring-[#EF4444]',
      )}
    >
      {/* Bandeau illustré du livret. */}
      <div className="relative flex h-[72px] items-end gap-2 overflow-hidden px-4 pb-2 text-[15px] font-extrabold text-white">
        <img
          src={`${BASE}accueil-securite/${l.image}`}
          alt=""
          className="absolute inset-0 size-full object-cover"
          style={{ objectPosition: l.position }}
        />
        <span
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, ${l.couleur} 0%, ${l.couleur}CC 40%, ${l.couleur}33 100%)`,
          }}
        />
        <span className="relative text-[20px]">{l.emoji}</span>
        <span className="relative drop-shadow">{l.nom}</span>
        <span className="relative ml-auto rounded-full bg-black/35 px-2.5 py-0.5 text-[13px] font-bold">
          Arrivé à {heure(p.debut)}
        </span>
      </div>
      <div className="flex items-center gap-4 p-4">
        <Anneau valeur={p.progression} couleur={s.couleur} emoji={fini ? s.emoji : undefined} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-display text-[23px] leading-tight font-black break-words">
            {p.prenom} {p.nom}
          </p>
          <p className="truncate text-[16px] font-bold text-navy-950/65">{p.societe}</p>
          {p.plaque && (
            <span className="mt-1.5 inline-flex overflow-hidden rounded-md border-2 border-navy-950 font-mono text-[17px] font-black tracking-[.1em]">
              <span className="w-2.5 bg-[#003399]" />
              <span className="px-2">{p.plaque}</span>
              <span className="w-2.5 bg-[#003399]" />
            </span>
          )}
        </div>
      </div>
      <div
        className={cx(
          'mx-4 mb-4 flex items-center gap-2 rounded-2xl px-4 py-2.5 font-display text-[18px] font-black',
          p.statut === 'quiz' && 'animate-pulse',
        )}
        style={{ background: s.fond, color: s.couleur }}
      >
        <span className="text-[22px]">{s.emoji}</span>
        {s.label}
        {fini && p.score !== null && (
          <span className="ml-auto tabular-nums">
            {p.score}/{p.score_total}
          </span>
        )}
        {p.statut === 'en_cours' && p.chapitre && (
          <span className="ml-auto truncate text-[14px] font-bold opacity-80">{p.chapitre}</span>
        )}
      </div>
      {inactif && (
        <p className="-mt-2 mb-3 px-4 text-[13px] font-bold text-navy-950/50">
          ⏸ Rien depuis {heure(p.maj)}
        </p>
      )}
      {p.statut === 'reussi' && (
        <p className="-mt-2 mb-4 px-4 text-[15px] font-extrabold text-[#16A34A]">
          👉 Peut entrer sur le site
        </p>
      )}
      {p.statut === 'echoue' && (
        <p className="-mt-2 mb-4 px-4 text-[15px] font-extrabold text-[#DC2626]">
          ✋ Ne pas laisser entrer : quiz à refaire
        </p>
      )}
    </motion.article>
  );
}
