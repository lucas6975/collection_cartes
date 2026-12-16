import { ArrowRight, CalendarDays, Gift, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { RejoindreCoalition } from '../components/Coalition';
import { BanniereJeudiFou } from '../components/JeudiFou';
import { RoueAccueil } from '../components/roue/RoueAccueil';
import { AnnonceAccueil } from '../components/AnnonceGagnant';
import { CarteSondage } from '../components/SondageSaison2';
import { ClassementAccueil } from '../components/classement/ClassementAccueil';
import { PropositionRappels } from '../components/Rappels';
import { ANNEE_AVENT, JOURS } from '../avent/jours';
import { caseDuJour, joursAvantDebut } from '../avent/logic';
import { useAvent } from '../avent/progress';
import { NOEL, Neige } from '../avent/ui';
import { useIdentite } from '../data/identite';
import { useDecalageHorloge } from '../data/heure';
import { nbPossedees, useGame } from '../data/store';
import { packDuJourOuvert } from '../domain/packs';
import { ScenePack } from '../components/cards/ScenePack';
import { useNoel } from '../data/noel';

const ULYSSE_AVENT = `${import.meta.env.BASE_URL}avent/ulysse-noel-carte.webp`;
const ULYSSE_COUCOU = `${import.meta.env.BASE_URL}ulysse-accueil.webp`;

/** Salutation d'Ulysse selon l'heure de la journée. */
export function salut(now: Date, prenom?: string) {
  const h = now.getHours() + now.getMinutes() / 60;
  const p = prenom ? ` ${prenom}` : '';
  if (h >= 5 && h < 11.5) return `Bonjour${p} ! ☀️`;
  if (h >= 11.5 && h < 14) return `Bon appétit${p} ! 🍽️`;
  if (h >= 14 && h < 18) return `Bon après-midi${p} ! 😎`;
  if (h >= 18 && h < 22) return `Bonsoir${p} ! 🌙`;
  return `Encore debout${p} ? 🦉`;
}

/** Deuxième ligne de la bulle : ce qui attend la personne aujourd'hui. */
export function sousTitre(o: { packOuvert: boolean; caseDuJour: boolean; caseFaite: boolean }) {
  if (o.caseDuJour) return 'La case du jour est ouverte 🎄';
  if (!o.packOuvert) return 'Ton pack du jour t’attend 🎁';
  if (o.caseFaite) return 'Pack ouvert et case réussie, bravo ! 🏆';
  return 'Pack ouvert, bien joué. À demain ! 👊';
}

export function Menu() {
  const { progress, cards } = useGame();
  const { identite } = useIdentite();
  const avent = useAvent();
  const decalage = useDecalageHorloge();
  const [base] = useState(() => Date.now());
  const now = new Date(base + decalage);
  const packOuvert = packDuJourOuvert(progress, now);
  const duJour = caseDuJour(ANNEE_AVENT, now);
  const avantDebut = joursAvantDebut(ANNEE_AVENT, now);
  const caseFaite = duJour ? !!avent[duJour] : false;
  const noel = useNoel();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Accueil d'Ulysse : il fait coucou et salue selon l'heure. */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative h-[236px] overflow-hidden rounded-3xl text-white sm:h-[290px]"
        style={{ background: 'linear-gradient(125deg, #0B3C86 0%, #062A66 55%, #041F4F 100%)' }}
      >
        <motion.div
          className="absolute inset-y-0 -left-[9%] sm:left-0"
          initial={{ x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.05 }}
        >
          <img
            src={ULYSSE_COUCOU}
            alt="Ulysse, la mascotte, fait coucou"
            className="h-full w-auto max-w-none"
            style={{
              maskImage: 'linear-gradient(90deg, #000 85%, transparent)',
              WebkitMaskImage: 'linear-gradient(90deg, #000 85%, transparent)',
            }}
          />
          {/* Traits « coucou » qui clignotent près de la main. */}
          <svg
            viewBox="0 0 1536 1024"
            className="pointer-events-none absolute inset-0 size-full"
            aria-hidden
          >
            {['M150 238 L178 282', 'M132 300 L176 308', 'M196 214 L206 262'].map((d, i) => (
              <path
                key={d}
                d={d}
                stroke="#FFE600"
                strokeWidth="14"
                strokeLinecap="round"
                className="coucou-trait"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </svg>
        </motion.div>
        {noel && <Neige flocons={14} />}
        <div className="absolute inset-y-0 right-0 left-[52%] flex flex-col justify-center pr-3.5 sm:left-[430px] sm:pr-8">
          <motion.div
            className="mb-2.5 rounded-[18px] rounded-bl-[4px] bg-white px-3 py-2 shadow-[0_8px_18px_rgba(0,0,0,0.3)]"
            initial={{ opacity: 0, scale: 0.8, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 15, delay: 0.35 }}
          >
            <p className="font-display text-[16px] leading-tight font-extrabold text-navy-950 sm:text-xl">
              {salut(now, identite?.prenom)}
            </p>
            <p className="mt-0.5 text-[12px] leading-snug text-ink/70 sm:text-[13px]">
              {sousTitre({ packOuvert, caseDuJour: !!duJour && !caseFaite, caseFaite })}
            </p>
          </motion.div>
          <h1 className="font-display text-[26px] leading-tight font-extrabold sm:text-4xl">
            Team Ulysse
          </h1>
          <p className="font-display text-[13px] leading-snug font-bold text-sun italic sm:text-lg">
            La sécurité, notre Odyssée
          </p>
        </div>
      </motion.section>

      <BanniereJeudiFou />

      <CarteSondage />

      <AnnonceAccueil />

      <RoueAccueil />

      <ClassementAccueil />

      <PropositionRappels />

      <div className="grid gap-5 md:grid-cols-2">
        {/* Calendrier de l'Avent */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
        >
          <Link
            to="/avent"
            className="group relative flex h-full flex-col overflow-hidden rounded-3xl text-white shadow-lift transition-transform hover:-translate-y-1"
            style={{ background: `linear-gradient(180deg, #173A6B, ${NOEL.nuit})` }}
          >
            {/* Ulysse en bonnet de Noël devant le sapin. */}
            <div className="relative aspect-[1604/873] w-full shrink-0 overflow-hidden">
              <img
                src={ULYSSE_AVENT}
                alt=""
                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* L'étoile du sapin scintille. */}
              <span className="avent-etoile absolute top-[2%] left-[66%] size-[9%] rounded-full bg-[#FFE58A] mix-blend-screen blur-md" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0F2B52] to-transparent" />
            </div>
            <div className="relative -mt-3 flex flex-1 flex-col px-5 pb-5">
              <span
                className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase"
                style={{ background: NOEL.rouge }}
              >
                <Gift size={12} /> Décembre {ANNEE_AVENT}
              </span>
              <h2 className="mt-3 font-display text-2xl leading-tight font-extrabold sm:text-3xl">
                Calendrier de l’Avent
              </h2>
              <p className="mt-1.5 max-w-xs text-sm text-white/80">
                Une case par jour, un défi sécurité à relever.
              </p>
              <div className="mt-auto pt-4">
                <p className="text-sm font-semibold text-white/90">
                  {duJour
                    ? caseFaite
                      ? `Case du ${duJour} déjà relevée · ${Object.keys(avent).length}/${JOURS.length}`
                      : `La case du ${duJour} décembre est ouverte !`
                    : avantDebut > 0
                      ? `Ouverture dans ${avantDebut} jour${avantDebut > 1 ? 's' : ''} · le mardi 1er décembre`
                      : `${Object.keys(avent).length}/${JOURS.length} cases relevées`}
                </p>
                <span className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-navy-950 shadow-lg">
                  <CalendarDays size={16} /> Voir le calendrier{' '}
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
            </div>
            {/* La neige tombe sur toute la carte. */}
            <Neige flocons={70} />
          </Link>
        </motion.div>

        {/* Cartes à collectionner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
        >
          <Link
            to="/cartes"
            className="group relative flex h-full min-h-80 flex-col overflow-hidden rounded-3xl bg-[#15171C] p-5 text-white shadow-lift transition-transform hover:-translate-y-1"
          >
            {/* Ulysse ouvre le vrai pack du jeu, les vraies cartes en sortent. */}
            <ScenePack decalage="7%" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(10,12,18,.96) 0%, rgba(10,12,18,.85) 28%, rgba(10,12,18,.15) 46%, transparent 56%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0A0C12]/85 to-transparent" />
            <div className="relative max-w-[42%]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-2.5 py-1 text-[11px] font-extrabold tracking-wider whitespace-nowrap text-navy-950 uppercase">
                <Layers size={12} /> Tous les jours
              </span>
              <h2 className="mt-3 font-display text-[21px] leading-tight font-extrabold sm:text-3xl">
                Cartes à collectionner
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Un pack de 5 cartes sécurité à ouvrir chaque jour.
              </p>
            </div>
            <div className="relative mt-auto pt-6">
              <p className="text-sm font-semibold text-white/90">
                Saison 2 · {nbPossedees(progress, cards)}/{cards.length} cartes ·{' '}
                {packOuvert ? 'pack du jour ouvert' : 'ton pack t’attend !'}
              </p>
              <span className="mt-3 inline-flex items-center gap-2 rounded-xl bg-sun px-4 py-2.5 text-sm font-bold text-navy-950 shadow-lg shadow-sun/20">
                {packOuvert ? 'Voir ma collection' : 'Ouvrir mon pack'}{' '}
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </motion.div>
      </div>

      <Link
        to="/marche"
        className="group relative mt-4 flex items-center gap-4 overflow-hidden rounded-3xl bg-navy-950 p-5 text-white shadow-lift transition-transform hover:-translate-y-1"
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 90% 30%, rgba(245,197,66,.35), transparent 55%)',
          }}
        />
        <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-sun text-3xl">
          🪙
        </span>
        <div className="relative min-w-0 flex-1">
          <span className="text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
            Nouveau · Saison 2
          </span>
          <h2 className="font-display text-xl leading-tight font-extrabold">
            Marché des transferts
          </h2>
          <p className="mt-0.5 text-sm text-white/70">
            Vends tes doublons, achète les cartes qui te manquent en Ulysscoins.
          </p>
        </div>
        <ArrowRight
          size={20}
          className="relative shrink-0 text-sun transition-transform group-hover:translate-x-1"
        />
      </Link>

      <RejoindreCoalition />
    </div>
  );
}
