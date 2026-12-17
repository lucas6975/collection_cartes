// Message fort affiché une fois, à l'ouverture de l'appli, après la scène choc du 17 décembre 2026 :
// peu de monde s'est arrêté pour secourir Ulysse. Il passe devant les autres présentations.
import { motion } from 'motion/react';
import { useState } from 'react';
import { useLocation } from 'react-router';
import { ETAPES_SCENE, OUVERTURE_SCENE } from '../domain/sceneChoc';

const CLE = 'team-ulysse-alerte-scene-choc';
const BASE = import.meta.env.BASE_URL;

function dejaVue() {
  try {
    return localStorage.getItem(CLE) === '1';
  } catch {
    return false;
  }
}

const GESTES = [
  { t: 'Protéger', d: 'Je supprime le danger autour de lui.' },
  {
    t: 'Examiner',
    d: 'Je lui parle, je lui prends la main : est-ce qu’il répond ? Est-ce qu’il respire ?',
  },
  { t: 'Alerter', d: 'Je préviens un SST et j’appelle le 15, le 18 ou le 112.' },
  { t: 'Secourir', d: 'Je reste avec lui et je fais les gestes jusqu’à l’arrivée des secours.' },
];

export function AlerteSceneChoc() {
  const { pathname } = useLocation();
  // Avant la scène choc, rien à dire : on ne l'affiche qu'après.
  const [vue, setVue] = useState(() => dejaVue() || Date.now() < OUVERTURE_SCENE);
  if (vue || pathname.startsWith('/admin')) return null;

  const fermer = (revoir = false) => {
    try {
      localStorage.setItem(CLE, '1');
    } catch {
      /* stockage indisponible : le message reviendra à la prochaine ouverture */
    }
    setVue(true);
    if (revoir) {
      location.hash = `#/scene/${ETAPES_SCENE[0].id}`;
      location.reload();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[400] overflow-y-auto bg-[#0B0B0F] px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-10 text-white"
      role="alertdialog"
      aria-modal="true"
      aria-label="Ulysse est resté au sol"
    >
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 h-[55vh]"
        style={{
          background: 'radial-gradient(circle at 50% 30%, rgba(220,38,38,.45), transparent 60%)',
        }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.6, repeat: Infinity }}
      />
      <div className="relative mx-auto flex max-w-md flex-col items-center text-center">
        <p className="text-[11px] font-extrabold tracking-[0.22em] text-red-400 uppercase">
          Scène choc · jeudi 17 décembre
        </p>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="relative mt-6"
        >
          <motion.span
            className="absolute -inset-3 rounded-full ring-4 ring-red-600"
            animate={{ scale: [1, 1.12, 1], opacity: [0.9, 0.2, 0.9] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
          <img
            src={`${BASE}ulysse-malaise.webp`}
            alt="Ulysse, inconscient"
            className="relative size-40 rounded-full object-cover grayscale-[.6]"
          />
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-7 font-display text-[34px] leading-[1.05] font-extrabold"
        >
          Ulysse est resté au sol.
          <br />
          <span className="text-red-500">Presque personne ne s’est arrêté.</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
          className="mt-5 space-y-3 text-[15.5px] leading-snug text-white/85"
        >
          <p>
            Ce jeudi, Ulysse a fait un malaise à l’entrée du site. Les QR codes posés sur lui vous
            guidaient, pas à pas, pour lui porter secours.
          </p>
          <p className="font-bold text-white">
            Beaucoup sont passés à côté. Ou ont regardé… puis ont continué leur chemin.
          </p>
          <p>
            Cette fois, c’était un mannequin. Demain, ce sera peut-être <b>ton collègue</b>, ton
            ami, ton chef. Ou <b>toi</b>.
          </p>
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-6 w-full rounded-2xl bg-red-600 p-4 text-left"
        >
          <p className="font-display text-[44px] leading-none font-extrabold">− 10 %</p>
          <p className="mt-1 text-[14.5px] leading-snug font-semibold">
            de chances de survie à chaque minute sans massage cardiaque, quand un malaise tourne à
            l’arrêt cardiaque. Les secours mettent souvent plus de 10 minutes à arriver.
          </p>
          <p className="mt-2 text-[14.5px] leading-snug font-extrabold">
            Les premières minutes, ce n’est pas le SAMU. C’est toi.
          </p>
        </motion.div>

        <p className="mt-7 font-display text-2xl leading-tight font-extrabold">
          Passer à côté, c’est déjà décider.
        </p>

        <ol className="mt-5 w-full space-y-2 text-left">
          {GESTES.map((g, i) => (
            <li key={g.t} className="flex gap-3 rounded-xl bg-white/8 p-3 ring-1 ring-white/10">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-red-600 font-display text-sm font-extrabold">
                {i + 1}
              </span>
              <span className="text-[14px] leading-snug">
                <b>{g.t}.</b> {g.d}
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-5 text-[14px] text-white/70">
          Tu ne sais pas quoi faire ? Ne pars pas : <b className="text-white">appelle un SST</b> et
          reste avec la victime. Et si toi, tu ne te sens pas bien : dis-le, ne reste jamais seul.
        </p>

        <button
          type="button"
          onClick={() => fermer(true)}
          className="mt-7 h-14 w-full rounded-2xl bg-white font-display text-[17px] font-extrabold text-[#0B0B0F] active:scale-[0.98]"
        >
          Je revois les bons gestes
        </button>
        <button
          type="button"
          onClick={() => fermer()}
          className="mt-3 h-12 w-full rounded-2xl font-bold text-white/80 ring-1 ring-white/25 active:scale-[0.98]"
        >
          La prochaine fois, je m’arrête
        </button>
      </div>
    </div>
  );
}
