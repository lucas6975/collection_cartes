// Livret d'accueil sécurité en chapitres : un sommaire (en haut sur téléphone, sur le côté sur
// tablette ou en paysage), chaque chapitre se lit en faisant défiler, avec les pictos de l'appli,
// puis « Suivant » jusqu'à l'engagement et au quiz.
import { PlanSite } from './PlanSite';
import * as L from 'lucide-react';
import { Check, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TEXTES, type Langue } from '../../domain/accueilSecurite';
import type { Bloc, Carte, Chapitre, Ton } from '../../domain/livretsAccueil';
import { cx } from '../ui/primitives';

const BASE = import.meta.env.BASE_URL;

/** Les pictos utilisés par les livrets (noms lucide). */
export const ICONES: Record<string, L.LucideIcon> = {
  Bike: L.Bike,
  BadgeCheck: L.BadgeCheck,
  Ban: L.Ban,
  BellRing: L.BellRing,
  Building2: L.Building2,
  Camera: L.Camera,
  CameraOff: L.CameraOff,
  Car: L.Car,
  Cigarette: L.Cigarette,
  CigaretteOff: L.CigaretteOff,
  Clock: L.Clock,
  Coffee: L.Coffee,
  Construction: L.Construction,
  CupSoda: L.CupSoda,
  Disc: L.Disc,
  DoorOpen: L.DoorOpen,
  Droplets: L.Droplets,
  Ear: L.Ear,
  FileLock: L.FileLock,
  FireExtinguisher: L.FireExtinguisher,
  Flame: L.Flame,
  Footprints: L.Footprints,
  Forklift: L.Forklift,
  Gauge: L.Gauge,
  Gem: L.Gem,
  Hand: L.Hand,
  Handshake: L.Handshake,
  HardHat: L.HardHat,
  HeartPulse: L.HeartPulse,
  IdCard: L.IdCard,
  Link: L.Link,
  ListChecks: L.ListChecks,
  Lock: L.Lock,
  Map: L.Map,
  Microwave: L.Microwave,
  Monitor: L.Monitor,
  Package: L.Package,
  PersonStanding: L.PersonStanding,
  Phone: L.Phone,
  PhoneOff: L.PhoneOff,
  Recycle: L.Recycle,
  Scale: L.Scale,
  Scissors: L.Scissors,
  Shield: L.Shield,
  ShieldCheck: L.ShieldCheck,
  Shirt: L.Shirt,
  Signpost: L.Signpost,
  SquareParking: L.SquareParking,
  Toilet: L.Toilet,
  Trees: L.Trees,
  Truck: L.Truck,
  Users: L.Users,
  Utensils: L.Utensils,
  Video: L.Video,
  Watch: L.Watch,
  Wine: L.Wine,
  WineOff: L.WineOff,
  Zap: L.Zap,
};

const Icone = ({
  nom,
  size = 22,
  className,
}: {
  nom: string;
  size?: number;
  className?: string;
}) => {
  const I = ICONES[nom] ?? L.Info;
  return <I size={size} className={className} strokeWidth={2.2} />;
};

/** Pictogramme normalisé : code ISO 7010 (M008…) ou fichier de public/pictos. */
export const picto = (code: string) =>
  `${BASE}pictos/${code.includes('.') ? code : `${code}.webp`}`;

const TON: Record<Ton, { fond: string; bord: string; pastille: string; texte: string }> = {
  // Couleurs de la signalisation de sécurité (ISO 7010) : bleu = obligation, rouge = interdiction,
  // vert = évacuation et secours.
  ok: { fond: '#EEF5FC', bord: '#B9D3EC', pastille: '#005387', texte: '#00345A' },
  interdit: { fond: '#FDF1F2', bord: '#F1C2C7', pastille: '#B71F2E', texte: '#6E1019' },
  evac: { fond: '#EEF8F2', bord: '#B7DEC6', pastille: '#237F52', texte: '#11452B' },
  info: { fond: '#EFF6FF', bord: '#BFDBFE', pastille: '#2563EB', texte: '#1E3A8A' },
  attention: { fond: '#FFFBEB', bord: '#FDE68A', pastille: '#D97706', texte: '#78350F' },
  secours: { fond: '#FFFFFF', bord: '#FECACA', pastille: '#DC2626', texte: '#7F1D1D' },
};

/** Apparition douce des blocs quand on fait défiler. */
function Apparait({ children, i = 0 }: { children: ReactNode; i?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.35, delay: Math.min(i, 6) * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

const Titre = ({ children }: { children: ReactNode }) => (
  <h3 className="mb-2.5 font-display text-[17px] leading-snug font-extrabold text-navy-950">
    {children}
  </h3>
);

function CarteRegle({ c, couleur }: { c: Carte; couleur: string }) {
  const t = c.ton ? TON[c.ton] : null;
  return (
    <div
      className="flex h-full items-start gap-3 rounded-2xl border p-3.5"
      style={{ background: t?.fond ?? '#FFFFFF', borderColor: t?.bord ?? '#E2E8F0' }}
    >
      {c.picto ? (
        // Vrai pictogramme normalisé (ISO 7010).
        <img src={picto(c.picto)} alt="" className="size-12 shrink-0 drop-shadow-sm" />
      ) : (
        <span
          className="relative grid size-11 shrink-0 place-items-center rounded-full text-white"
          style={{ background: t?.pastille ?? couleur }}
        >
          <Icone nom={c.icone} />
          {c.ton === 'interdit' && (
            <span className="absolute inset-0 rounded-full border-[3px] border-white/0">
              <span className="absolute top-1/2 left-1/2 h-[3px] w-[130%] -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded bg-white/90" />
            </span>
          )}
        </span>
      )}
      <div className="min-w-0 pt-0.5">
        <p
          className="font-display text-[15.5px] leading-snug font-extrabold"
          style={{ color: t?.texte ?? '#0B2347' }}
        >
          {c.titre}
        </p>
        {c.texte && <p className="mt-0.5 text-[14px] leading-snug text-[#334155]">{c.texte}</p>}
      </div>
    </div>
  );
}

function ImageZoom({ src, legende }: { src: string; legende?: string }) {
  const [grand, setGrand] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setGrand(true)}
        className="relative block w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-soft"
      >
        <img src={`${BASE}${src}`} alt={legende ?? ''} className="w-full" />
        <span className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-navy-950/80 text-[12px] font-bold text-white">
          <Maximize2 size={14} />
        </span>
      </button>
      {legende && <p className="mt-1.5 text-center text-[13px] text-muted">{legende}</p>}
      <AnimatePresence>
        {grand && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-black/95"
          >
            <div className="flex justify-end p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
              <button
                type="button"
                onClick={() => setGrand(false)}
                aria-label="Fermer"
                className="grid size-11 place-items-center rounded-full bg-white/15 text-white"
              >
                <X size={22} />
              </button>
            </div>
            {/* Défilement natif pour se déplacer dans l'image agrandie. */}
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
              <img
                src={`${BASE}${src}`}
                alt={legende ?? ''}
                className="max-w-none"
                style={{ width: 'max(100%, 1300px)' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Motif({ m }: { m: 'rouge' | 'jaune' | 'pieton' | 'passage' }) {
  const fond =
    m === 'rouge'
      ? 'repeating-linear-gradient(135deg,#DC2626 0 14px,#FFFFFF 14px 28px)'
      : m === 'jaune'
        ? 'repeating-linear-gradient(135deg,#FACC15 0 14px,#111827 14px 28px)'
        : m === 'pieton'
          ? 'linear-gradient(#2563EB,#1D4ED8)'
          : 'repeating-linear-gradient(90deg,#FFFFFF 0 14px,#475569 14px 28px)';
  return (
    <span
      className="relative grid h-14 w-full place-items-center rounded-xl"
      style={{ background: fond }}
    >
      {(m === 'pieton' || m === 'passage') && (
        <span className="grid size-9 place-items-center rounded-full bg-white text-navy-950 shadow">
          {m === 'pieton' ? <L.PersonStanding size={22} /> : <L.Forklift size={20} />}
        </span>
      )}
    </span>
  );
}

function Poubelle({ couleur }: { couleur: string }) {
  return (
    <svg viewBox="0 0 60 64" className="h-14 w-auto" aria-hidden>
      <rect x="6" y="8" width="48" height="8" rx="3" fill={couleur} />
      <rect x="24" y="3" width="12" height="6" rx="2" fill={couleur} />
      <path d="M10 18 H50 L46 60 H14 Z" fill={couleur} />
      <path
        d="M22 26 V52 M30 26 V52 M38 26 V52"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="3"
      />
    </svg>
  );
}

function RenduBloc({
  b,
  couleur,
  engage,
  onEngage,
}: {
  b: Bloc;
  couleur: string;
  engage: boolean;
  onEngage: (v: boolean) => void;
}) {
  switch (b.k) {
    case 'texte':
      return <p className="text-[16px] leading-relaxed font-semibold text-[#334155]">{b.texte}</p>;
    case 'ulysse':
      return (
        <div className="flex items-end gap-3">
          <img src={`${BASE}mascotte.webp`} alt="" className="h-28 w-auto shrink-0" />
          <p className="mb-4 rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-[15px] leading-snug font-semibold text-navy-950 shadow-soft">
            {b.texte}
          </p>
        </div>
      );
    case 'cartes':
      return (
        <div>
          {b.titre && <Titre>{b.titre}</Titre>}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {b.items.map((c, i) => (
              <Apparait key={c.titre} i={i}>
                <CarteRegle c={c} couleur={couleur} />
              </Apparait>
            ))}
          </div>
        </div>
      );
    case 'etapes':
      return (
        <div>
          {b.titre && <Titre>{b.titre}</Titre>}
          <ol className="relative space-y-2.5">
            {b.items.map((e, i) => (
              <Apparait key={e.titre} i={i}>
                <li className="flex gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-soft">
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full font-display text-[16px] font-black text-white"
                    style={{ background: couleur }}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="font-display text-[15.5px] leading-snug font-extrabold text-navy-950">
                      {e.titre}
                    </p>
                    {e.texte && (
                      <p className="mt-0.5 text-[14px] leading-snug text-[#334155]">{e.texte}</p>
                    )}
                  </div>
                </li>
              </Apparait>
            ))}
          </ol>
        </div>
      );
    case 'alerte': {
      const t = TON[b.ton];
      const I =
        b.ton === 'interdit' ? L.OctagonX : b.ton === 'attention' ? L.TriangleAlert : L.Info;
      return (
        <div
          className="flex gap-3 rounded-2xl border-l-[6px] p-4"
          style={{ background: t.fond, borderColor: t.pastille }}
        >
          {b.picto ? (
            <img src={picto(b.picto)} alt="" className="size-11 shrink-0" />
          ) : (
            <I size={24} className="mt-0.5 shrink-0" style={{ color: t.pastille }} />
          )}
          <div>
            {b.titre && (
              <p
                className="font-display text-[16px] leading-snug font-extrabold"
                style={{ color: t.texte }}
              >
                {b.titre}
              </p>
            )}
            <p className="mt-0.5 text-[14.5px] leading-snug" style={{ color: t.texte }}>
              {b.texte}
            </p>
          </div>
        </div>
      );
    }
    case 'plan':
      return <PlanSite langue={b.langue} legende={b.legende} />;
    case 'image':
      return <ImageZoom src={b.src} legende={b.legende} />;
    case 'chiffres':
      return (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {b.items.map((c, i) => {
            const t = TON[c.ton ?? 'info'];
            return (
              <Apparait key={c.valeur + c.label} i={i}>
                <div
                  className="flex h-full flex-col items-center justify-center rounded-2xl border-2 bg-white p-3 text-center"
                  style={{ borderColor: t.pastille }}
                >
                  <span
                    className="font-display text-[30px] leading-none font-black"
                    style={{ color: t.pastille }}
                  >
                    {c.valeur}
                  </span>
                  <span className="mt-1.5 text-[13px] leading-tight font-bold text-[#334155]">
                    {c.label}
                  </span>
                </div>
              </Apparait>
            );
          })}
        </div>
      );
    case 'citation':
      return (
        <figure className="relative overflow-hidden rounded-2xl bg-navy-950 p-5 text-white">
          <L.Quote size={56} className="absolute -top-1 right-3 text-white/10" />
          <p className="eyebrow text-sun">{b.titre}</p>
          {b.lignes.map((l) => (
            <p key={l} className="mt-2 font-display text-[17px] leading-snug font-bold">
              {l}
            </p>
          ))}
        </figure>
      );
    case 'regle':
      return (
        <Apparait>
          <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-soft">
            <header
              className="flex items-center gap-3 px-4 py-3 text-white"
              style={{ background: couleur }}
            >
              <span
                className="grid size-10 shrink-0 place-items-center rounded-full bg-white font-display text-[18px] font-black"
                style={{ color: couleur }}
              >
                {b.numero}
              </span>
              <p className="min-w-0 flex-1 font-display text-[17px] leading-tight font-extrabold">
                {b.titre}
              </p>
              <Icone nom={b.icone} size={26} className="shrink-0 opacity-90" />
            </header>
            <div className="space-y-2.5 p-4">
              <p className="text-[15px] leading-snug font-semibold text-navy-950">{b.regle}</p>
              {b.concerne && (
                <p className="rounded-xl bg-[#F1F5F9] px-3 py-2 text-[14px] leading-snug text-[#334155]">
                  <b>Cela concerne : </b>
                  {b.concerne}
                </p>
              )}
              {b.nota && (
                <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-[14px] leading-snug text-[#7F1D1D]">
                  <b>Nota : </b>
                  {b.nota}
                </p>
              )}
            </div>
          </article>
        </Apparait>
      );
    case 'pas':
      return (
        <div className="grid gap-3 md:grid-cols-3">
          {b.colonnes.map((c, i) => (
            <Apparait key={c.titre} i={i}>
              <div className="h-full overflow-hidden rounded-2xl bg-white shadow-soft">
                <div
                  className="flex items-center gap-2.5 px-4 py-3 text-white"
                  style={{ background: c.couleur }}
                >
                  <Icone nom={c.icone} size={24} />
                  <p className="font-display text-[19px] font-black uppercase">{c.titre}</p>
                </div>
                <ul className="space-y-2 p-4">
                  {c.points.map((p) => (
                    <li key={p} className="flex gap-2 text-[14.5px] leading-snug text-[#334155]">
                      <span
                        className="mt-[7px] size-2 shrink-0 rounded-full"
                        style={{ background: c.couleur }}
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </Apparait>
          ))}
        </div>
      );
    case 'balisage':
      return (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {b.items.map((x, i) => (
            <Apparait key={x.titre} i={i}>
              <div className="h-full rounded-2xl border border-[#E2E8F0] bg-white p-3 shadow-soft">
                <Motif m={x.motif} />
                <p className="mt-2.5 font-display text-[15.5px] font-extrabold text-navy-950">
                  {x.titre}
                </p>
                <p className="text-[14px] leading-snug text-[#334155]">{x.texte}</p>
              </div>
            </Apparait>
          ))}
        </div>
      );
    case 'bacs':
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {b.items.map((bac, i) => (
              <Apparait key={bac.nom} i={i}>
                <div
                  className="flex h-full flex-col items-center rounded-2xl border-2 bg-white p-2.5 text-center"
                  style={{ borderColor: bac.couleur }}
                >
                  <Poubelle couleur={bac.couleur} />
                  <p className="mt-1.5 font-display text-[13.5px] leading-tight font-extrabold text-navy-950">
                    {bac.nom}
                  </p>
                  <div className="mt-2 w-full space-y-1 text-left">
                    {bac.oui.map((o) => (
                      <p key={o} className="flex gap-1 text-[12.5px] leading-tight text-[#14532D]">
                        <Check size={14} className="shrink-0 text-[#16A34A]" />
                        {o}
                      </p>
                    ))}
                    {bac.non?.map((o) => (
                      <p key={o} className="flex gap-1 text-[12.5px] leading-tight text-[#7F1D1D]">
                        <X size={14} className="shrink-0 text-[#DC2626]" />
                        {o}
                      </p>
                    ))}
                  </div>
                </div>
              </Apparait>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {b.autres.map((a, i) => (
              <Apparait key={a.titre} i={i}>
                <div className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                    <Icone nom={a.icone} size={20} />
                  </span>
                  <p className="text-[14px] leading-snug">
                    <b className="text-navy-950">{a.titre}</b>
                    <span className="text-[#334155]"> → {a.ou}</span>
                  </p>
                </div>
              </Apparait>
            ))}
          </div>
        </div>
      );
    case 'engagement':
      return (
        <div className="overflow-hidden rounded-3xl bg-white shadow-lift">
          <div className="space-y-2 bg-navy-950 p-5 text-white">
            {b.lignes.map((l) => (
              <p key={l} className="font-display text-[18px] leading-snug font-bold">
                {l}
              </p>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onEngage(!engage)}
            className="flex w-full items-center gap-3 p-5 text-left"
          >
            <span
              className={cx(
                'grid size-9 shrink-0 place-items-center rounded-xl border-[3px] transition-colors',
                engage ? 'border-[#16A34A] bg-[#16A34A] text-white' : 'border-[#94A3B8]',
              )}
            >
              {engage && <Check size={22} strokeWidth={3} />}
            </span>
            <span className="font-display text-[19px] font-extrabold text-navy-950">{b.coche}</span>
          </button>
        </div>
      );
  }
}

/** Le livret en chapitres. */
export function Parcours({
  titre,
  chapitres,
  langue,
  onFermer,
  onQuiz,
  onChapitre,
}: {
  titre: string;
  chapitres: Chapitre[];
  langue: Langue;
  onFermer: () => void;
  onQuiz: () => void;
  /** Chapitres déjà lus, pour le suivi en direct du poste de garde. */
  onChapitre?: (lus: number, total: number, titre: string) => void;
}) {
  const t = TEXTES[langue];
  const [n, setN] = useState(0);
  const [vus, setVus] = useState<Set<number>>(() => new Set([0]));
  const [engage, setEngage] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const puces = useRef<HTMLDivElement>(null);
  const ch = chapitres[n];
  const dernier = n === chapitres.length - 1;
  const avecEngagement = ch.blocs.some((b) => b.k === 'engagement');

  const aller = (i: number) => {
    const lus = new Set(vus).add(i);
    setN(i);
    setVus(lus);
    onChapitre?.(lus.size, chapitres.length, chapitres[i].court);
  };

  // Nouveau chapitre : on remonte en haut et la puce du sommaire se place au centre.
  useEffect(() => {
    zone.current?.scrollTo({ top: 0 });
    puces.current
      ?.querySelector<HTMLElement>(`[data-i="${n}"]`)
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [n]);

  return (
    <div className="flex min-h-0 flex-1 bg-[#EEF1F6] text-navy-950">
      {/* Sommaire sur le côté (tablette, paysage). */}
      <aside className="hidden w-64 shrink-0 flex-col bg-navy-950 text-white lg:flex landscape:flex">
        <div className="flex items-center gap-2 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10"
          >
            <X size={20} />
          </button>
          <p className="min-w-0 font-display text-[15px] leading-tight font-extrabold">
            Accueil sécurité
            <span className="block text-sun">{titre}</span>
          </p>
        </div>
        <p className="eyebrow px-4 pt-2 pb-1 text-white/50">{t.sommaire}</p>
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-4">
          {chapitres.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => aller(i)}
              className={cx(
                'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[14px] font-bold transition-colors',
                i === n ? 'bg-white text-navy-950' : 'text-white/80 hover:bg-white/10',
              )}
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full text-white"
                style={{ background: vus.has(i) && i !== n ? '#16A34A' : c.couleur }}
              >
                {vus.has(i) && i !== n ? (
                  <Check size={16} strokeWidth={3} />
                ) : (
                  <Icone nom={c.icone} size={16} />
                )}
              </span>
              <span className="min-w-0 truncate">{c.court}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* En-tête et sommaire en puces (téléphone en portrait). */}
        <div className="shrink-0 bg-navy-950 text-white lg:hidden landscape:hidden">
          <div className="flex h-14 items-center gap-2 px-3 pt-[env(safe-area-inset-top)] box-content">
            <button
              type="button"
              onClick={onFermer}
              aria-label="Fermer"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10"
            >
              <X size={20} />
            </button>
            <p className="min-w-0 flex-1 truncate font-display text-[16px] font-extrabold">
              Accueil sécurité · {titre}
            </p>
          </div>
          <div
            ref={puces}
            className="flex gap-1.5 overflow-x-auto px-3 pb-3 [scrollbar-width:none]"
          >
            {chapitres.map((c, i) => (
              <button
                key={c.id}
                data-i={i}
                type="button"
                onClick={() => aller(i)}
                className={cx(
                  'flex shrink-0 items-center gap-1.5 rounded-full py-1.5 pr-3 pl-1.5 text-[13px] font-bold transition-colors',
                  i === n ? 'bg-white text-navy-950' : 'bg-white/10 text-white/80',
                )}
              >
                <span
                  className="grid size-6 place-items-center rounded-full text-white"
                  style={{ background: vus.has(i) && i !== n ? '#16A34A' : c.couleur }}
                >
                  {vus.has(i) && i !== n ? (
                    <Check size={13} strokeWidth={3} />
                  ) : (
                    <Icone nom={c.icone} size={13} />
                  )}
                </span>
                {c.court}
              </button>
            ))}
          </div>
        </div>

        <div ref={zone} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait">
            <motion.div
              key={n}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.22 }}
              className="mx-auto max-w-3xl px-4 pt-4 pb-6"
            >
              {/* Bandeau du chapitre. */}
              <section
                className="relative overflow-hidden rounded-[26px] p-5 pr-32 text-white shadow-lift sm:pr-44"
                style={{
                  background: `linear-gradient(135deg, ${ch.couleur} 0%, ${ch.couleur}E6 55%, #0B2347 140%)`,
                }}
              >
                <span className="pointer-events-none absolute -top-14 -right-8 size-48 rounded-full bg-white/10" />
                <img
                  src={`${BASE}${ch.image}`}
                  alt=""
                  className="as-ulysse absolute right-1 bottom-0 h-[86%] max-h-[170px] w-auto drop-shadow-[0_6px_12px_rgba(0,0,0,.3)]"
                />
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[12px] font-extrabold">
                  <Icone nom={ch.icone} size={14} /> {t.chapitre} {n + 1} / {chapitres.length}
                </span>
                <h2 className="relative mt-2 font-display text-[25px] leading-tight font-black sm:text-[30px]">
                  {ch.titre}
                </h2>
              </section>

              <div className="mt-5 space-y-5">
                {ch.blocs.map((b, i) => (
                  <RenduBloc
                    key={i}
                    b={b}
                    couleur={ch.couleur}
                    engage={engage}
                    onEngage={setEngage}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation. */}
        <div className="shrink-0 border-t border-[#E2E8F0] bg-white px-3 pt-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))]">
          <div className="mx-auto mb-2 h-1.5 max-w-3xl overflow-hidden rounded-full bg-[#E2E8F0]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: ch.couleur }}
              animate={{ width: `${((n + 1) / chapitres.length) * 100}%` }}
            />
          </div>
          <div className="mx-auto flex max-w-3xl items-center gap-2">
            <button
              type="button"
              onClick={() => aller(n - 1)}
              disabled={n === 0}
              aria-label={t.precedent}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-[#EEF1F6] text-navy-950 disabled:opacity-30"
            >
              <ChevronLeft size={22} />
            </button>
            {dernier ? (
              <button
                type="button"
                onClick={onQuiz}
                disabled={avecEngagement && !engage}
                className="flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-sun px-4 font-display text-[16px] font-extrabold text-navy-950 transition-opacity disabled:opacity-40"
              >
                <span className="truncate">
                  {avecEngagement && !engage ? t.engagezVous : t.versQuiz}
                </span>
                <ChevronRight size={20} className="shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => aller(n + 1)}
                className="flex h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-full pr-3 pl-5 text-white"
                style={{ background: chapitres[n + 1].couleur }}
              >
                <span className="min-w-0 truncate text-left text-[15px] font-bold">
                  <span className="opacity-75">{t.suivant} : </span>
                  <b className="font-display font-extrabold">{chapitres[n + 1].court}</b>
                </span>
                <ChevronRight size={22} className="shrink-0" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
