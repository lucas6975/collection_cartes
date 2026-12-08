import { Check, HelpCircle, Lightbulb, Smartphone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { MASCOTTE_URL } from '../../components/cards/CardBack';
import { cx } from '../../components/ui/primitives';
import { etoilesAnomalies } from '../logic';
import type { Jeu, ResultatJeu } from '../types';

type Props = { jeu: Extract<Jeu, { type: 'anomalies' }>; onFini: (r: ResultatJeu) => void };

interface Rate {
  id: number;
  x: number;
  y: number;
}

/**
 * Cherche et trouve : Ulysse raconte (contexte + consigne), on touche l'image.
 * Chaque erreur trouvée affiche une pastille numérotée, fait avancer la barre et explique
 * le bon réflexe. Quand il n'en reste qu'une, un indice est proposé.
 */
export function Anomalies({ jeu, onFini }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [trouvees, setTrouvees] = useState<string[]>([]);
  const [rates, setRates] = useState<Rate[]>([]);
  const [nbRates, setNbRates] = useState(0);
  const [derniere, setDerniere] = useState<string | null>(null);
  const [indice, setIndice] = useState(false);
  const [fini, setFini] = useState<'gagne' | 'abandon' | null>(null);
  // En plein écran, l'explication s'affiche quelques secondes puis s'efface.
  const [bulle, setBulle] = useState<string | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  const total = jeu.anomalies.length;
  const restantes = jeu.anomalies.filter((a) => !trouvees.includes(a.id));

  const toucher = (e: MouseEvent<HTMLDivElement>) => {
    if (fini || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    // Distance en pourcentage de la largeur, en tenant compte des proportions de l'image.
    const dist = (c: { x: number; y: number }) =>
      Math.hypot(x - c.x, (y - c.y) * (rect.height / rect.width));
    let meilleure: { id: string; d: number } | null = null;
    for (const a of jeu.anomalies) {
      for (const c of a.cibles) {
        const d = dist(c);
        if (d <= c.r && (!meilleure || d < meilleure.d)) meilleure = { id: a.id, d };
      }
    }
    if (meilleure) {
      setDerniere(meilleure.id);
      setBulle(meilleure.id);
      clearTimeout(minuteur.current);
      minuteur.current = setTimeout(() => setBulle(null), 3500);
      if (!trouvees.includes(meilleure.id)) {
        const next = [...trouvees, meilleure.id];
        setTrouvees(next);
        setIndice(false);
        if (next.length === total) {
          setFini('gagne');
          setTimeout(() => onFini(etoilesAnomalies(total, total, nbRates, false)), 1100);
        }
      }
      return;
    }
    const id = nbRates + 1;
    setRates((r) => [...r, { id, x, y }]);
    setNbRates(id);
    setTimeout(() => setRates((r) => r.filter((m) => m.id !== id)), 900);
  };

  const abandonner = () => {
    const n = trouvees.length;
    setFini('abandon');
    setTrouvees(jeu.anomalies.map((a) => a.id));
    onFini(etoilesAnomalies(n, total, nbRates, true));
  };

  // Panorama : la scène défile en largeur ; la mini-carte montre la partie visible.
  const defile = useRef<HTMLDivElement>(null);
  const [vue, setVue] = useState({ g: 0, l: 100 });
  const majVue = () => {
    const d = defile.current;
    if (!d) return;
    setVue({ g: (d.scrollLeft / d.scrollWidth) * 100, l: (d.clientWidth / d.scrollWidth) * 100 });
  };
  useEffect(() => {
    const d = defile.current;
    if (!jeu.panorama || !d) return;
    d.scrollLeft = (d.scrollWidth - d.clientWidth) / 2;
    majVue();
    window.addEventListener('resize', majVue);
    return () => window.removeEventListener('resize', majVue);
  }, [jeu.panorama]);
  const allerA = (e: MouseEvent<HTMLDivElement>) => {
    const d = defile.current;
    if (!d) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    d.scrollTo({ left: x * d.scrollWidth - d.clientWidth / 2, behavior: 'smooth' });
  };

  // Mode paysage : téléphone tourné, la scène prend tout l'écran.
  const [paysage, setPaysage] = useState(
    () => typeof matchMedia !== 'undefined' && matchMedia('(orientation: landscape)').matches,
  );
  useEffect(() => {
    if (!jeu.panorama) return;
    const m = matchMedia('(orientation: landscape)');
    const suivre = () => setPaysage(m.matches);
    m.addEventListener('change', suivre);
    return () => m.removeEventListener('change', suivre);
  }, [jeu.panorama]);
  const [sansTourner, setSansTourner] = useState(false);
  const pleinEcran = !!jeu.panorama && paysage && !fini;
  const aTourner = !!jeu.panorama && !paysage && !sansTourner && !fini;
  useEffect(() => {
    if (!pleinEcran) return;
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = avant;
    };
  }, [pleinEcran]);

  const derniereA = jeu.anomalies.find((a) => a.id === derniere);
  const bulleA = jeu.anomalies.find((a) => a.id === bulle);
  const seule = restantes.length === 1 ? restantes[0] : null;

  const scene = (style: React.CSSProperties) => (
    <div
      ref={ref}
      onClick={toucher}
      className={cx(
        'relative select-none overflow-hidden rounded-2xl',
        fini ? 'cursor-default' : 'cursor-crosshair',
      )}
      style={{ aspectRatio: jeu.ratio, ...style }}
      role="img"
      aria-label="Scène à inspecter : touche les erreurs"
    >
      <img
        src={jeu.image}
        alt=""
        className="absolute inset-0 size-full object-cover"
        draggable={false}
      />
      {jeu.anomalies.map((a, i) => {
        if (!trouvees.includes(a.id)) return null;
        const c = a.cibles[0];
        return (
          <motion.span
            key={a.id}
            className="absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white bg-success font-display text-sm font-extrabold text-white shadow-lg"
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.35, 1] }}
            transition={{ duration: 0.45 }}
          >
            {fini === 'abandon' ? i + 1 : trouvees.indexOf(a.id) + 1}
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-success"
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.8 }}
            />
          </motion.span>
        );
      })}
      <AnimatePresence>
        {rates.map((r) => (
          <motion.span
            key={r.id}
            className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-danger/85 text-white"
            style={{ left: `${r.x}%`, top: `${r.y}%` }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, rotate: [0, -12, 12, 0] }}
            exit={{ scale: 0.6, opacity: 0 }}
          >
            <X size={16} strokeWidth={3} />
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );

  if (pleinEcran)
    return (
      <div className="fixed inset-0 z-[80] grid place-items-center bg-[#0B1220]">
        {scene({
          width: `min(calc(100vw - 12px), calc((100svh - 12px) * ${jeu.ratio}))`,
        })}
        {/* Compteur et progression */}
        <div className="pointer-events-none fixed top-2 left-2 z-10 flex items-center gap-2 rounded-full bg-black/65 py-1 pr-3 pl-1 text-white shadow-lg">
          <span className="rounded-full bg-sun px-2.5 py-0.5 font-display text-sm font-extrabold text-navy-950">
            {trouvees.length} / {total}
          </span>
          <span className="flex gap-1">
            {jeu.anomalies.map((a, i) => (
              <span
                key={a.id}
                className={cx(
                  'size-2 rounded-full',
                  i < trouvees.length ? 'bg-success' : 'bg-white/30',
                )}
              />
            ))}
          </span>
        </div>
        <div className="fixed top-2 right-2 z-10 flex flex-col items-end gap-1.5">
          {seule?.indice &&
            (indice ? (
              <p className="max-w-[45vw] rounded-2xl bg-sun px-3 py-1.5 text-[13px] font-bold text-navy-950 shadow-lg">
                💡 {seule.indice}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setIndice(true)}
                className="rounded-full bg-sun px-3 py-1.5 text-[13px] font-extrabold text-navy-950 shadow-lg"
              >
                💡 Un indice ?
              </button>
            ))}
          {nbRates >= 3 && (
            <button
              type="button"
              onClick={abandonner}
              className="rounded-full bg-black/60 px-3 py-1 text-[12px] font-semibold text-white/85"
            >
              Je donne ma langue au chat
            </button>
          )}
        </div>
        {/* Le bon réflexe, quelques secondes */}
        <AnimatePresence>
          {bulleA && (
            <motion.div
              key={bulleA.id + trouvees.length}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              className="pointer-events-none fixed bottom-2 left-1/2 z-10 flex w-max max-w-[70vw] -translate-x-1/2 items-start gap-2 rounded-2xl bg-white/95 px-3.5 py-2 text-[13px] leading-snug text-[#14532D] shadow-xl"
            >
              <span className="text-xl leading-none">{bulleA.emoji ?? '✅'}</span>
              <span>
                <b className="block font-display text-[14px] text-navy-950">{bulleA.label}</b>
                {bulleA.explication}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );

  return (
    <div className="mx-auto max-w-[520px] space-y-3">
      {/* Ulysse raconte : contexte et consigne */}
      <div className="flex items-end gap-2.5">
        <motion.img
          src={MASCOTTE_URL}
          alt="Ulysse"
          className="h-24 w-auto shrink-0 drop-shadow-[0_6px_10px_rgba(11,35,71,0.25)]"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        />
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="relative mb-2 flex-1 rounded-2xl rounded-bl-sm border border-line bg-white px-3.5 py-2.5 text-[13.5px] leading-snug text-ink/85 shadow-soft"
        >
          {jeu.contexte && (
            <p>
              <b className="text-navy-950">Contexte : </b>
              {jeu.contexte}
            </p>
          )}
          <p className={cx(jeu.contexte && 'mt-0.5')}>
            <b className="text-navy-950">Consigne : </b>
            {jeu.consigne}
          </p>
        </motion.div>
      </div>

      {/* Téléphone en portrait : on invite à le tourner. */}
      {aTourner && (
        <div className="relative overflow-hidden rounded-[22px] bg-[#15171C] p-1.5 shadow-lift">
          <img
            src={jeu.image}
            alt=""
            className="w-full rounded-2xl opacity-40"
            style={{ aspectRatio: jeu.ratio }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-white">
            <Smartphone size={44} className="as-tourne" />
            <p className="font-display text-[19px] leading-tight font-extrabold">
              Tourne ton téléphone pour jouer !
            </p>
            <button
              type="button"
              onClick={() => setSansTourner(true)}
              className="mt-1 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white/85"
            >
              Mon écran ne tourne pas
            </button>
          </div>
        </div>
      )}

      {/* La scène */}
      <div
        className={cx(
          'relative rounded-[22px] bg-[#15171C] p-1.5 shadow-lift',
          aTourner && 'hidden',
        )}
      >
        <span className="pointer-events-none absolute right-3.5 top-3.5 z-10 rounded-full bg-sun px-2.5 py-1 font-display text-xs font-extrabold text-navy-950 shadow">
          {trouvees.length} / {total}
        </span>
        <div
          ref={defile}
          onScroll={jeu.panorama ? majVue : undefined}
          className={cx(
            'rounded-2xl',
            jeu.panorama && 'overflow-x-auto overscroll-x-contain [scrollbar-width:none]',
          )}
        >
          {scene({
            width:
              jeu.panorama && !fini ? `max(100%, calc(min(58svh, 520px) * ${jeu.ratio}))` : '100%',
          })}
        </div>
        {jeu.panorama && vue.l < 99 && trouvees.length === 0 && !fini && (
          <span className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 animate-pulse rounded-full bg-black/60 px-3 py-1 text-xs font-bold whitespace-nowrap text-white">
            👈 Fais glisser l’image 👉
          </span>
        )}
      </div>

      {/* Mini-carte du panorama : où je suis, ce que j'ai trouvé. */}
      {jeu.panorama && vue.l < 99 && (
        <div
          onClick={allerA}
          className="relative mx-auto w-2/3 cursor-pointer overflow-hidden rounded-xl border-2 border-navy-950/15"
          style={{ aspectRatio: jeu.ratio }}
          aria-hidden
        >
          <img src={jeu.image} alt="" className="size-full object-cover opacity-70" />
          {jeu.anomalies
            .filter((a) => trouvees.includes(a.id))
            .map((a) => (
              <span
                key={a.id}
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-success"
                style={{ left: `${a.cibles[0].x}%`, top: `${a.cibles[0].y}%` }}
              />
            ))}
          <span
            className="absolute inset-y-0 rounded-md border-[3px] border-sun shadow-[0_0_0_999px_rgba(0,0,0,.25)]"
            style={{ left: `${vue.g}%`, width: `${vue.l}%` }}
          />
        </div>
      )}

      {/* Barre de progression */}
      <div className="flex gap-1.5" aria-label={`${trouvees.length} erreurs trouvées sur ${total}`}>
        {jeu.anomalies.map((a, i) => (
          <span
            key={a.id}
            className={cx(
              'h-2 flex-1 rounded-full transition-colors duration-500',
              i < trouvees.length ? 'bg-success' : 'bg-line',
            )}
          />
        ))}
      </div>

      {/* Explication de la dernière erreur trouvée */}
      <AnimatePresence mode="wait">
        {!fini && derniereA && (
          <motion.div
            key={derniereA.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success/[0.08] px-3.5 py-2.5 text-[13px] leading-snug text-[#14532D]"
          >
            <span className="text-xl leading-none">{derniereA.emoji ?? '✅'}</span>
            <span>
              <b className="block font-display text-[14px]">{derniereA.label}</b>
              {derniereA.explication}
              {seule && ' Plus qu’une erreur !'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {!fini && !aTourner && trouvees.length === 0 && (
        <p className="text-center text-sm font-semibold text-navy">
          👆 Touche l’image là où tu vois une erreur
        </p>
      )}

      {/* Indice pour la dernière */}
      {!fini && seule?.indice && (
        <div className="flex justify-center">
          {indice ? (
            <motion.p
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 rounded-full bg-sun/20 px-4 py-2 text-sm font-semibold text-navy-950"
            >
              <Lightbulb size={16} className="text-sun-dark" /> {seule.indice}
            </motion.p>
          ) : (
            <button
              type="button"
              onClick={() => setIndice(true)}
              className="inline-flex items-center gap-2 rounded-full bg-sun/20 px-4 py-2 text-sm font-bold text-navy-950 hover:bg-sun/30"
            >
              <Lightbulb size={16} className="text-sun-dark" /> Un indice ?
            </button>
          )}
        </div>
      )}

      {/* Récapitulatif à la fin */}
      {fini && (
        <motion.ul
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white"
        >
          {jeu.anomalies.map((a, i) => (
            <li key={a.id} className="flex items-start gap-3 px-3.5 py-2.5 text-[13px]">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-success text-[11px] font-bold text-white">
                {fini === 'abandon' ? i + 1 : <Check size={13} strokeWidth={3} />}
              </span>
              <span className="leading-snug">
                <b className="text-navy-950">
                  {a.emoji} {a.label}
                </b>
                {a.explication && <span className="block text-muted">{a.explication}</span>}
              </span>
            </li>
          ))}
        </motion.ul>
      )}

      {!fini && nbRates >= 3 && (
        <button
          type="button"
          onClick={abandonner}
          className="mx-auto flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-navy"
        >
          <HelpCircle size={14} /> Je donne ma langue au chat
        </button>
      )}
    </div>
  );
}
