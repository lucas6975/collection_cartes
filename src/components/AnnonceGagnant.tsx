// Annonce du gagnant de la case du jour, pour tout le monde (accueil et page de la case).
import { Gift, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { NOEL } from '../avent/ui';
import { useAnnoncesGagnants } from '../data/annonces';

const fr = (j: number) => (j === 1 ? '1er' : String(j));

/** Encadré d'un jour précis (page de la case). */
export function AnnonceDuJour({ jour }: { jour: number }) {
  const { annonces } = useAnnoncesGagnants();
  const a = annonces?.find((x) => x.jour === jour);
  if (!a) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 rounded-2xl p-4 text-white shadow-soft"
      style={{ background: `linear-gradient(135deg, ${NOEL.rouge}, #7F1D1D)` }}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15">
        <Trophy size={22} className="text-sun" />
      </span>
      <p className="min-w-0 text-sm leading-snug">
        <span className="block text-[11px] font-extrabold tracking-wider text-white/80 uppercase">
          Gagnant du tirage · {fr(jour)} décembre
        </span>
        <b className="font-display text-lg">🎉 Félicitations {a.nom} !</b>
      </p>
    </motion.div>
  );
}

/** Bandeau de la page du calendrier : le dernier gagnant annoncé (du jour, ou le plus récent dans les 3 jours). */
export function AnnonceAccueil() {
  const { annonces } = useAnnoncesGagnants();
  const now = new Date();
  if (!annonces?.length || now.getMonth() !== 11) return null;
  const recentes = annonces.filter((x) => x.jour <= now.getDate() && now.getDate() - x.jour <= 3);
  const a = recentes[recentes.length - 1];
  if (!a) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Link
        to={`/avent/${a.jour}`}
        className="relative flex items-center gap-3 overflow-hidden rounded-3xl p-4 text-white shadow-lift"
        style={{ background: `linear-gradient(120deg, ${NOEL.rouge}, #8E1424 60%, #5A0F1C)` }}
      >
        <motion.span
          className="grid size-12 shrink-0 place-items-center rounded-full bg-sun text-navy-950"
          animate={{ rotate: [0, -10, 10, -6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5 }}
        >
          <Gift size={24} />
        </motion.span>
        <span className="min-w-0">
          <span className="block text-[11px] font-extrabold tracking-wider text-white/80 uppercase">
            Gagnant du {fr(a.jour)} décembre
          </span>
          <span className="block font-display text-[19px] leading-tight font-extrabold">
            🎉 Félicitations {a.nom} !
          </span>
          <span className="block text-[12px] text-white/85">
            Tiré(e) au sort pour la case du jour. Rendez-vous demain pour le prochain !
          </span>
        </span>
      </Link>
    </motion.div>
  );
}
