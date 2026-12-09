// Page du poste de garde, ouverte par un QR code (clé secrète dans le lien, gardée ensuite sur
// l'appareil) : qui fait son accueil sécurité aujourd'hui, en direct. Interface claire et
// sobre : une liste, un statut par personne, rien d'autre à comprendre.
import {
  BookOpen,
  Check,
  ChevronDown,
  ClipboardList,
  HardHat,
  Trash2,
  Truck,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cx } from '../components/ui/primitives';
import { ApiError, api, type AccueilEnDirect } from '../data/api';

const BASE = import.meta.env.BASE_URL;
const CLE = 'team-ulysse-poste-garde';
const RAFRAICHIR = 4000;

const LIVRET: Record<
  AccueilEnDirect['livret'],
  { nom: string; icone: LucideIcon; couleur: string; fond: string }
> = {
  intervenants: { nom: 'Intervenant', icone: HardHat, couleur: '#C2410C', fond: '#FFF1E7' },
  visiteurs: { nom: 'Visiteur', icone: UserRound, couleur: '#1D4ED8', fond: '#EAF1FF' },
  transporteurs: { nom: 'Transporteur', icone: Truck, couleur: '#047857', fond: '#E6F6EF' },
};

const STATUT = {
  en_cours: {
    label: 'Lit le livret',
    court: 'En cours',
    icone: BookOpen,
    couleur: '#2563EB',
    fond: '#EAF1FF',
  },
  quiz: {
    label: 'Au quiz',
    court: 'Au quiz',
    icone: ClipboardList,
    couleur: '#B45309',
    fond: '#FEF3C7',
  },
  reussi: { label: 'Validé', court: 'Validés', icone: Check, couleur: '#0F9F8F', fond: '#E3F7F4' },
  echoue: { label: 'À refaire', court: 'À refaire', icone: X, couleur: '#DC2626', fond: '#FDECEC' },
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
  const [cle, setCle] = useState(lireCle);
  const [liste, setListe] = useState<AccueilEnDirect[] | null>(null);
  const [refuse, setRefuse] = useState(false);
  const [horsLigne, setHorsLigne] = useState(false);
  const [maintenant, setMaintenant] = useState(() => new Date());
  const [arrivee, setArrivee] = useState<AccueilEnDirect | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const connus = useRef<Set<string> | null>(null);
  // Personnes supprimées : elles ne réapparaissent pas si un rafraîchissement croise la suppression.
  const supprimes = useRef(new Set<string>());

  useEffect(() => {
    if (!cle) return;
    let fini = false;
    const charger = async () => {
      if (document.hidden) return;
      try {
        const l = (await api.posteGardeListe(cle)).filter((p) => !supprimes.current.has(p.id));
        if (fini) return;
        // Nouvelle personne : bandeau d'arrivée.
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

  const supprimer = async (p: AccueilEnDirect) => {
    if (!cle) return;
    supprimes.current.add(p.id);
    setMenu(null);
    setListe((l) => l?.filter((x) => x.id !== p.id) ?? l);
    try {
      await api.posteGardeSupprimer(cle, p.id);
    } catch {
      // Échec : la personne réapparaît au prochain rafraîchissement.
      supprimes.current.delete(p.id);
    }
  };

  if (!cle || refuse)
    return (
      <Verrou
        erreur={refuse}
        onCle={(c) => {
          try {
            localStorage.setItem(CLE, c);
          } catch {
            // Stockage indisponible : la clé vaut pour cette ouverture.
          }
          setRefuse(false);
          setListe(null);
          setCle(c);
        }}
      />
    );

  const tri = [...(liste ?? [])].sort((a, b) => {
    const actif = (p: AccueilEnDirect) => (p.statut === 'en_cours' || p.statut === 'quiz' ? 0 : 1);
    return actif(a) - actif(b) || b.maj.localeCompare(a.maj);
  });
  const compte = (s: keyof typeof STATUT) => (liste ?? []).filter((p) => p.statut === s).length;

  return (
    <div className="min-h-dvh bg-[#F3F5F9] pb-10 text-[#1E293B]" onClick={() => setMenu(null)}>
      {/* Barre du haut. */}
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3 sm:px-6">
          <img
            src={`${BASE}ulysse-avatar.webp`}
            alt=""
            className="size-10 shrink-0 rounded-full bg-[#EAF1FF] object-cover ring-1 ring-[#E2E8F0]"
          />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[18px] leading-tight font-extrabold sm:text-[20px]">
              Accueils sécurité
            </h1>
            <p className="truncate text-[13px] text-[#64748B] first-letter:uppercase">
              {maintenant.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}{' '}
              · <span className="tabular-nums">{maintenant.toLocaleTimeString('fr-FR')}</span>
            </p>
          </div>
          <span
            className={cx(
              'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold',
              horsLigne ? 'bg-[#FDECEC] text-[#DC2626]' : 'bg-[#E3F7F4] text-[#0F9F8F]',
            )}
          >
            <span className="relative flex size-2">
              {!horsLigne && (
                <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />
              )}
              <span className="relative size-2 rounded-full bg-current" />
            </span>
            {horsLigne ? 'Hors ligne' : 'En direct'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        {/* Compteurs. */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(Object.keys(STATUT) as (keyof typeof STATUT)[]).map((s) => {
            const S = STATUT[s];
            return (
              <div
                key={s}
                className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3"
              >
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-full"
                  style={{ background: S.fond, color: S.couleur }}
                >
                  <S.icone size={18} strokeWidth={2.5} />
                </span>
                <div>
                  <motion.p
                    key={compte(s)}
                    initial={{ scale: 1.3 }}
                    animate={{ scale: 1 }}
                    className="font-display text-[24px] leading-none font-extrabold tabular-nums"
                  >
                    {compte(s)}
                  </motion.p>
                  <p className="text-[13px] text-[#64748B]">{S.court}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Liste du jour. */}
        <section className="mt-5 rounded-xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
            <h2 className="text-[15px] font-bold">Aujourd’hui</h2>
            <span className="text-[13px] text-[#64748B]">
              {tri.length} personne{tri.length > 1 ? 's' : ''}
            </span>
          </div>
          {/* En-têtes (ordinateur). */}
          <div className="hidden grid-cols-[minmax(0,2.2fr)_1.1fr_1fr_.7fr_1.3fr_1.2fr_40px] gap-3 bg-[#2563EB] px-4 py-2 text-[12px] font-semibold text-white md:grid">
            <span>Personne</span>
            <span>Type</span>
            <span>Plaque</span>
            <span>Arrivée</span>
            <span>Avancement</span>
            <span>Statut</span>
            <span />
          </div>

          {liste === null ? (
            <p className="px-4 py-10 text-center text-[15px] text-[#64748B]">Chargement…</p>
          ) : tri.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-10 text-center">
              <img src={`${BASE}mascotte.webp`} alt="" className="h-28 w-auto opacity-90" />
              <p className="mt-3 text-[16px] font-bold">Personne pour l’instant</p>
              <p className="text-[14px] text-[#64748B]">
                Les arrivées apparaîtront ici toutes seules.
              </p>
            </div>
          ) : (
            <ul>
              <AnimatePresence initial={false}>
                {tri.map((p) => (
                  <Ligne
                    key={p.id}
                    p={p}
                    maintenant={maintenant}
                    ouvert={menu === p.id}
                    onMenu={() => setMenu((m) => (m === p.id ? null : p.id))}
                    onSupprimer={() => supprimer(p)}
                  />
                ))}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </main>

      {/* Nouvelle arrivée. */}
      <AnimatePresence>
        {arrivee && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3 shadow-xl"
          >
            <Pastille livret={arrivee.livret} />
            <span className="min-w-0">
              <b className="block text-[14px] text-[#2563EB]">Nouvelle arrivée</b>
              <span className="block truncate text-[15px] font-semibold">
                {arrivee.prenom} {arrivee.nom} · {arrivee.societe}
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Écran sans clé : on colle le lien (ou le code) une fois, il est retenu sur l'appareil.
 * Utile sur iPhone, où l'icône de l'écran d'accueil ne partage pas la mémoire de Safari. */
function Verrou({ erreur, onCle }: { erreur: boolean; onCle: (cle: string) => void }) {
  const [texte, setTexte] = useState('');
  const valider = () => {
    const t = texte.trim();
    const c = /cle=([A-Za-z0-9-]+)/.exec(t)?.[1] ?? (/^[A-Za-z0-9-]{16,}$/.test(t) ? t : null);
    if (c) onCle(c);
  };
  return (
    <div className="grid min-h-dvh place-items-center bg-[#F3F5F9] p-6 text-center text-[#1E293B]">
      <div className="w-full max-w-sm">
        <img src={`${BASE}mascotte.webp`} alt="" className="mx-auto h-36 w-auto" />
        <p className="mt-4 font-display text-[24px] font-extrabold">Poste de garde</p>
        <p className="mt-2 text-[15px] text-[#64748B]">
          Scannez le QR code du poste de garde, ou collez ici le lien d’accès.
        </p>
        <form
          className="mt-5 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            valider();
          }}
        >
          <input
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Lien ou code d’accès"
            aria-label="Lien ou code d’accès"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="h-12 rounded-xl border border-[#CBD5E1] bg-white px-4 text-[15px] outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            className="h-12 rounded-xl bg-[#2563EB] text-[15px] font-bold text-white disabled:opacity-50"
            disabled={!texte.trim()}
          >
            Ouvrir
          </button>
          {erreur && (
            <p className="text-[14px] font-semibold text-[#DC2626]">
              Ce lien n’est pas valide. Vérifiez-le et réessayez.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

function Pastille({ livret }: { livret: AccueilEnDirect['livret'] }) {
  const l = LIVRET[livret];
  return (
    <span
      className="grid size-10 shrink-0 place-items-center rounded-full"
      style={{ background: l.fond, color: l.couleur }}
      title={l.nom}
    >
      <l.icone size={20} strokeWidth={2.2} />
    </span>
  );
}

function Plaque({ plaque }: { plaque: string }) {
  return (
    <span className="inline-flex overflow-hidden rounded border border-[#94A3B8] font-mono text-[13px] font-bold tracking-wider">
      <span className="w-1.5 bg-[#1D4ED8]" />
      <span className="px-1.5">{plaque}</span>
    </span>
  );
}

function Statut({ p }: { p: AccueilEnDirect }) {
  const s = STATUT[p.statut];
  const fini = p.statut === 'reussi' || p.statut === 'echoue';
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-bold whitespace-nowrap',
        p.statut === 'quiz' && 'animate-pulse',
      )}
      style={{ background: s.fond, color: s.couleur }}
    >
      <s.icone size={15} strokeWidth={3} />
      {s.label}
      {fini && p.score !== null && (
        <span className="font-semibold tabular-nums opacity-80">
          · {p.score}/{p.score_total}
        </span>
      )}
    </span>
  );
}

function Ligne({
  p,
  maintenant,
  ouvert,
  onMenu,
  onSupprimer,
}: {
  p: AccueilEnDirect;
  maintenant: Date;
  ouvert: boolean;
  onMenu: () => void;
  onSupprimer: () => void;
}) {
  const l = LIVRET[p.livret];
  const s = STATUT[p.statut];
  const fini = p.statut === 'reussi' || p.statut === 'echoue';
  const inactif = !fini && maintenant.getTime() - new Date(p.maj).getTime() > 15 * 60 * 1000;
  const [confirmer, setConfirmer] = useState(false);
  const consigne =
    p.statut === 'reussi'
      ? { t: 'Peut entrer', c: '#0F9F8F' }
      : p.statut === 'echoue'
        ? { t: 'Ne pas laisser entrer', c: '#DC2626' }
        : null;

  const progression = (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
        <motion.div
          className="h-full rounded-full"
          style={{ background: s.couleur }}
          initial={false}
          animate={{ width: `${fini ? 100 : p.progression}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
      <span className="w-9 text-right text-[12px] text-[#64748B] tabular-nums">
        {fini ? 100 : p.progression}%
      </span>
    </div>
  );

  const action = (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Actions"
        onClick={() => {
          setConfirmer(false);
          onMenu();
        }}
        className={cx(
          'grid size-8 place-items-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9]',
          ouvert && 'bg-[#F1F5F9] text-[#1E293B]',
        )}
      >
        <ChevronDown size={18} className={cx('transition-transform', ouvert && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {ouvert && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-9 right-0 z-10 w-56 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg"
          >
            {confirmer ? (
              <div className="p-1.5">
                <p className="text-[13px] font-semibold">
                  Supprimer {p.prenom} {p.nom} de la liste ?
                </p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={onSupprimer}
                    className="flex-1 rounded-lg bg-[#DC2626] py-1.5 text-[13px] font-bold text-white"
                  >
                    Supprimer
                  </button>
                  <button
                    type="button"
                    onClick={onMenu}
                    className="flex-1 rounded-lg bg-[#F1F5F9] py-1.5 text-[13px] font-bold"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmer(true)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[14px] font-semibold text-[#DC2626] hover:bg-[#FDECEC]"
              >
                <Trash2 size={16} /> Supprimer de la liste
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <motion.li
      layout
      initial={{ opacity: 0, backgroundColor: '#EAF1FF' }}
      animate={{ opacity: 1, backgroundColor: '#FFFFFF' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4 }}
      className={cx('border-b border-[#EEF2F6] last:border-0', ouvert && 'relative z-10')}
    >
      {/* Ordinateur : une ligne de tableau. */}
      <div className="hidden grid-cols-[minmax(0,2.2fr)_1.1fr_1fr_.7fr_1.3fr_1.2fr_40px] items-center gap-3 px-4 py-2.5 md:grid">
        <div className="flex min-w-0 items-center gap-3">
          <Pastille livret={p.livret} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold">
              {p.prenom} {p.nom}
            </p>
            <p className="truncate text-[13px] text-[#64748B]">{p.societe}</p>
          </div>
        </div>
        <span className="text-[14px] font-semibold" style={{ color: l.couleur }}>
          {l.nom}
        </span>
        <span>
          {p.plaque ? <Plaque plaque={p.plaque} /> : <span className="text-[#CBD5E1]">—</span>}
        </span>
        <span className="text-[14px] text-[#475569] tabular-nums">{heure(p.debut)}</span>
        <div>
          {progression}
          {inactif && (
            <p className="mt-0.5 text-[11px] text-[#94A3B8]">Rien depuis {heure(p.maj)}</p>
          )}
          {!fini && !inactif && p.chapitre && (
            <p className="mt-0.5 truncate text-[11px] text-[#94A3B8]">{p.chapitre}</p>
          )}
        </div>
        <div>
          <Statut p={p} />
          {consigne && (
            <p className="mt-0.5 text-[12px] font-semibold" style={{ color: consigne.c }}>
              {consigne.t}
            </p>
          )}
        </div>
        {action}
      </div>

      {/* Téléphone : une carte compacte. */}
      <div className="px-4 py-3 md:hidden">
        <div className="flex items-center gap-3">
          <Pastille livret={p.livret} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold">
              {p.prenom} {p.nom}
            </p>
            <p className="truncate text-[13px] text-[#64748B]">
              {p.societe} · {l.nom}
            </p>
          </div>
          {action}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 pl-[52px]">
          <Statut p={p} />
          {p.plaque && <Plaque plaque={p.plaque} />}
          <span className="text-[12px] text-[#64748B] tabular-nums">{heure(p.debut)}</span>
          {consigne && (
            <span className="text-[12px] font-semibold" style={{ color: consigne.c }}>
              {consigne.t}
            </span>
          )}
        </div>
        {!fini && <div className="mt-2 pl-[52px]">{progression}</div>}
      </div>
    </motion.li>
  );
}
