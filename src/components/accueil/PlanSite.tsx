// Plan du site pour les transporteurs, redessiné (mêmes zones et mêmes repères que le plan
// d'origine) et interactif : on touche un repère ou une zone, il s'allume sur le plan.
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { Langue } from '../../domain/accueilSecurite';
import { cx } from '../ui/primitives';

const BASE = import.meta.env.BASE_URL;
const P = (f: string) => `${BASE}pictos/${f}`;

type Sel = { t: 'repere'; i: number } | { t: 'zone'; id: ZoneId } | null;
type ZoneId = 'retournement' | 'pl' | 'vl' | 'interdit';

const ZONES: Record<Langue, Record<ZoneId, [string, string]> & { aide: string }> = {
  fr: {
    retournement: [
      'Zone de retournement',
      'Faites demi-tour ici pour vous placer en marche arrière devant la réception / expédition.',
    ],
    pl: [
      'SAS réception / expédition machines (PL)',
      'Accès poids lourds : réception et expédition de machines et de sous-ensembles.',
    ],
    vl: [
      'SAS envoi / expédition de colis (VL)',
      'Accès véhicules légers : envoi et expédition de colis.',
    ],
    interdit: ['Ateliers : accès interdit', 'Accès interdit aux personnes non autorisées.'],
    aide: 'Touchez un repère ou une zone pour le voir sur le plan.',
  },
  en: {
    retournement: [
      'Turning area',
      'Turn around here to reverse up to the receiving / shipping area.',
    ],
    pl: [
      'Machine receiving / shipping airlock (HGV)',
      'Heavy goods vehicles: receiving and shipping of machines and sub-assemblies.',
    ],
    vl: ['Parcel shipping airlock (LCV)', 'Light vehicles: sending and shipping parcels.'],
    interdit: ['Workshops: no entry', 'No access for unauthorised persons.'],
    aide: 'Tap an item or an area to see it on the map.',
  },
  es: {
    retournement: [
      'Zona de giro',
      'Dé la vuelta aquí para colocarse marcha atrás frente a recepción / expedición.',
    ],
    pl: [
      'Esclusa de recepción / expedición de máquinas (camiones)',
      'Camiones: recepción y expedición de máquinas y subconjuntos.',
    ],
    vl: [
      'Esclusa de envío de paquetes (furgonetas)',
      'Vehículos ligeros: envío y expedición de paquetes.',
    ],
    interdit: ['Talleres: prohibido el paso', 'Prohibido el acceso a personas no autorizadas.'],
    aide: 'Toque un elemento o una zona para verlo en el plano.',
  },
};

/** Repères du plan, dans l'ordre de la légende (parking, WC, rassemblement…). */
const REPERES: { x: number; y: number; s: number }[][] = [
  [{ x: 530, y: 312, s: 116 }],
  [{ x: 672, y: 522, s: 105 }],
  [{ x: 240, y: 410, s: 150 }],
  [{ x: 1290, y: 690, s: 86 }],
  [{ x: 1160, y: 706, s: 78 }],
  [
    { x: 1240, y: 776, s: 78 },
    { x: 1088, y: 1048, s: 78 },
  ],
  [
    { x: 1232, y: 880, s: 78 },
    { x: 1086, y: 968, s: 78 },
  ],
  [{ x: 1370, y: 1215, s: 130 }],
];

const COULEUR_LEGENDE = [
  '#1D4ED8',
  '#475569',
  '#237F52',
  '#237F52',
  '#B71F2E',
  '#B71F2E',
  '#B71F2E',
  '#CA8A04',
];

/** Dessin d'un repère (vrai pictogramme quand il existe). */
function Repere({ i, x, y, s }: { i: number; x: number; y: number; s: number }) {
  const h = s / 2;
  const img = (f: string) => <image href={P(f)} x={x - h} y={y - h} width={s} height={s} />;
  switch (i) {
    case 0:
      return (
        <g>
          <rect
            x={x - h}
            y={y - h}
            width={s}
            height={s}
            rx="10"
            fill="#1D4ED8"
            stroke="#fff"
            strokeWidth="5"
          />
          <text
            x={x}
            y={y + 8}
            textAnchor="middle"
            fontSize={s * 0.62}
            fontWeight="900"
            fill="#fff"
            fontFamily="Arial, sans-serif"
          >
            P
          </text>
          <text x={x} y={y + h - 8} textAnchor="middle" fontSize={s * 0.2} fill="#fff">
            🚚
          </text>
        </g>
      );
    case 1:
      return (
        <g>
          <rect
            x={x - h}
            y={y - h}
            width={s}
            height={s}
            rx="12"
            fill="#fff"
            stroke="#334155"
            strokeWidth="4"
          />
          <text
            x={x}
            y={y + 12}
            textAnchor="middle"
            fontSize={s * 0.42}
            fontWeight="900"
            fill="#1E293B"
            fontFamily="Arial, sans-serif"
          >
            WC
          </text>
        </g>
      );
    case 2:
      return img('E007.webp');
    case 3:
      return img('E001.webp');
    case 4:
      return img('F005.webp');
    case 5:
      return img('F001.webp');
    case 6:
      return img('F002.webp');
    default:
      return (
        <g>
          <rect
            x={x - h}
            y={y - h}
            width={s}
            height={s}
            rx="12"
            fill="#1E3A8A"
            stroke="#fff"
            strokeWidth="4"
          />
          <path
            d={`M${x} ${y - h + 12} L${x + h - 14} ${y + 14} L${x - h + 14} ${y + 14} Z`}
            fill="#FACC15"
            stroke="#111"
            strokeWidth="3"
          />
          <text x={x} y={y + 8} textAnchor="middle" fontSize="26" fontWeight="900" fill="#111">
            !
          </text>
          <text
            x={x}
            y={y + h - 10}
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="#fff"
            fontFamily="Arial, sans-serif"
          >
            KIT
          </text>
        </g>
      );
  }
}

export function PlanSite({ langue, legende }: { langue: Langue; legende: string[] }) {
  const [sel, setSel] = useState<Sel>(null);
  const z = ZONES[langue];
  const actifRepere = (i: number) => sel?.t === 'repere' && sel.i === i;
  const actifZone = (id: ZoneId) => sel?.t === 'zone' && sel.id === id;
  const attenue = (oui: boolean) => (sel && !oui ? 0.3 : 1);
  const choisir = (s: Sel) =>
    setSel((avant) => (JSON.stringify(avant) === JSON.stringify(s) ? null : s));

  const zone = (id: ZoneId, forme: React.ReactNode, badge: { x: number; y: number; l: string }) => (
    <g
      className="cursor-pointer"
      onClick={() => choisir({ t: 'zone', id })}
      opacity={sel && !actifZone(id) && sel.t === 'zone' ? 0.55 : 1}
    >
      {forme}
      <g
        className={cx(actifZone(id) && 'plan-pulse')}
        style={{ transformOrigin: `${badge.x}px ${badge.y}px` }}
      >
        <circle
          cx={badge.x}
          cy={badge.y}
          r="30"
          fill={actifZone(id) ? '#FACC15' : '#0B2347'}
          stroke="#fff"
          strokeWidth="5"
        />
        <text
          x={badge.x}
          y={badge.y + 15}
          textAnchor="middle"
          fontSize="32"
          fontWeight="900"
          fill={actifZone(id) ? '#0B2347' : '#fff'}
          fontFamily="Arial, sans-serif"
        >
          {badge.l}
        </text>
      </g>
    </g>
  );

  const info =
    sel?.t === 'zone'
      ? { titre: z[sel.id][0], texte: z[sel.id][1] }
      : sel?.t === 'repere'
        ? { titre: legende[sel.i], texte: '' }
        : null;

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-soft">
      <svg
        viewBox="0 0 1625 1355"
        className="block w-full select-none"
        role="img"
        aria-label="Plan du site"
      >
        <defs>
          <linearGradient id="pl-gazon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4ADE80" />
            <stop offset="1" stopColor="#22A35A" />
          </linearGradient>
          <linearGradient id="pl-route" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6B7280" />
            <stop offset="1" stopColor="#4B5563" />
          </linearGradient>
          <pattern
            id="pl-hachures"
            width="34"
            height="34"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="34" height="34" fill="#9333EA" />
            <rect width="14" height="34" fill="#A855F7" />
          </pattern>
          <linearGradient id="pl-batiment" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D6B48C" />
            <stop offset="1" stopColor="#B48A5E" />
          </linearGradient>
          <marker
            id="pl-fleche"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="2.6"
            markerHeight="2.6"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 Z" fill="#DCFCE7" />
          </marker>
          <filter id="pl-ombre" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Routes et parkings */}
        <rect width="1625" height="1355" fill="url(#pl-route)" />

        {/* Espaces verts */}
        <g fill="url(#pl-gazon)" stroke="#15803D" strokeWidth="4">
          <path d="M610 340 C600 220 620 120 700 85 L830 65 L1340 60 L1420 75 C1500 100 1560 200 1600 330 L1612 1355 L1560 1355 L1555 700 L1485 690 L1245 690 L1245 560 C1240 450 1180 380 1080 370 C990 365 940 420 860 430 C760 440 680 410 640 380 Z" />
          <path d="M0 395 C120 340 300 285 470 248 C520 240 556 270 558 300 L558 335 L320 335 L320 495 L0 495 Z" />
          <path d="M100 495 L560 495 L560 835 L100 835 Z" />
          <path d="M100 835 L560 835 L560 1355 L470 1355 L470 880 L100 880 Z" />
          <path d="M615 570 L720 570 L720 780 L615 780 Z" />
          <path d="M720 490 L880 490 L900 560 L720 560 Z" />
          <path d="M615 820 L735 820 L735 1355 L615 1355 Z" />
        </g>
        {/* Allée intérieure et route d'accès en boucle */}
        <rect x="215" y="655" width="235" height="120" rx="14" fill="#6B7280" />
        <path
          d="M650 92 C595 200 610 330 770 425"
          fill="none"
          stroke="#9CA3AF"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path d="M20 880 C60 1000 80 1200 90 1355" fill="none" stroke="#9CA3AF" strokeWidth="6" />

        {/* Marquages au sol */}
        <g stroke="#F8FAFC" strokeWidth="6" strokeLinecap="round">
          {[335, 360, 385, 410, 435, 460].map((x) => (
            <g key={x}>
              <line x1={x} y1="342" x2={x} y2="398" />
              <line x1={x} y1="412" x2={x} y2="468" />
            </g>
          ))}
        </g>
        <g fill="none" stroke="#F8FAFC" strokeWidth="6" strokeDasharray="18 16" opacity="0.85">
          <path d="M85 470 L85 430 L320 430" />
          <path d="M478 430 C540 440 580 470 600 495" />
          <path d="M612 300 L612 560" />
          <path d="M640 405 L780 460" />
        </g>

        {/* Bâtiments */}
        <g fill="url(#pl-batiment)" stroke="#8B5E34" strokeWidth="4" filter="url(#pl-ombre)">
          <path d="M318 590 L432 590 Q442 590 442 600 L442 768 L318 768 Q306 768 306 756 L306 602 Q306 590 318 590 Z" />
          <path d="M735 840 L690 840 C655 900 645 1100 660 1355 L735 1355 Z" />
        </g>

        {/* Ateliers : accès interdit */}
        {zone(
          'interdit',
          <g stroke="#6B21A8" strokeWidth="5" filter="url(#pl-ombre)">
            <rect
              x="725"
              y="860"
              width="367"
              height="495"
              fill="url(#pl-hachures)"
              opacity={actifZone('interdit') ? 1 : 0.92}
            />
            <rect
              x="1240"
              y="690"
              width="242"
              height="665"
              fill="url(#pl-hachures)"
              opacity={actifZone('interdit') ? 1 : 0.92}
            />
          </g>,
          { x: 760, y: 1310, l: 'D' },
        )}
        <g pointerEvents="none">
          <image href={P('P080.webp')} x="790" y="955" width="170" height="170" />
          <image href={P('P080.webp')} x="1290" y="870" width="150" height="150" />
        </g>

        {/* SAS (couloir de réception / expédition) */}
        <rect
          x="1092"
          y="690"
          width="148"
          height="665"
          fill="url(#pl-batiment)"
          stroke="#8B5E34"
          strokeWidth="4"
        />
        {zone(
          'pl',
          <rect
            x="1096"
            y="790"
            width="140"
            height="140"
            rx="16"
            fill={actifZone('pl') ? '#FACC1566' : '#FFFFFF22'}
            stroke="#FACC15"
            strokeWidth="6"
            strokeDasharray="16 10"
          />,
          { x: 1140, y: 860, l: 'B' },
        )}
        {zone(
          'vl',
          <rect
            x="1180"
            y="628"
            width="150"
            height="58"
            rx="14"
            fill={actifZone('vl') ? '#FACC1566' : '#FFFFFF22'}
            stroke="#FACC15"
            strokeWidth="6"
            strokeDasharray="16 10"
          />,
          { x: 1380, y: 628, l: 'C' },
        )}
        {zone(
          'retournement',
          <ellipse
            cx="1060"
            cy="470"
            rx="175"
            ry="95"
            fill={actifZone('retournement') ? '#FACC1555' : '#FFFFFF18'}
            stroke="#FACC15"
            strokeWidth="6"
            strokeDasharray="18 12"
          />,
          { x: 1060, y: 470, l: 'A' },
        )}

        {/* Sens de circulation vers les SAS */}
        <g
          pointerEvents="none"
          fill="none"
          stroke="#DCFCE7"
          strokeWidth="26"
          strokeLinecap="round"
          opacity="0.95"
        >
          <path d="M1132 440 L1180 440 Q1210 440 1210 470 L1210 600" markerEnd="url(#pl-fleche)" />
          <path d="M1045 548 L1085 548 Q1112 548 1112 575 L1112 770" markerEnd="url(#pl-fleche)" />
        </g>

        {/* Panneaux routiers */}
        <g>
          <circle cx="440" cy="362" r="30" fill="#DC2626" stroke="#fff" strokeWidth="5" />
          <rect x="420" y="355" width="40" height="14" rx="3" fill="#fff" />
          <image href={P('vitesse-20.svg')} x="752" y="334" width="86" height="86" />
          <text x="437" y="440" textAnchor="middle" fontSize="44">
            🚚
          </text>
        </g>

        {/* Repères de la légende */}
        {REPERES.map((liste, i) => (
          <g
            key={i}
            className="cursor-pointer"
            opacity={attenue(actifRepere(i) || sel?.t === 'zone')}
            onClick={() => choisir({ t: 'repere', i })}
          >
            {liste.map((r, j) => (
              <g key={j}>
                {actifRepere(i) && (
                  <circle
                    cx={r.x}
                    cy={r.y}
                    r={r.s * 0.75}
                    fill="none"
                    stroke="#FACC15"
                    strokeWidth="14"
                    className="plan-halo"
                    style={{ transformOrigin: `${r.x}px ${r.y}px` }}
                  />
                )}
                <g filter="url(#pl-ombre)">
                  <Repere i={i} {...r} />
                </g>
              </g>
            ))}
          </g>
        ))}
      </svg>

      {/* Ce qui est sélectionné */}
      <div className="min-h-[58px] border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
        <AnimatePresence mode="wait">
          <motion.p
            key={info ? info.titre : 'aide'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[14.5px] leading-snug text-[#334155]"
          >
            {info ? (
              <>
                <b className="block font-display text-[16px] text-navy-950">{info.titre}</b>
                {info.texte}
              </>
            ) : (
              <span className="font-semibold">👆 {z.aide}</span>
            )}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Légende touchable */}
      <div className="grid gap-2 p-3 sm:grid-cols-2">
        {legende.map((nom, i) => (
          <button
            key={nom}
            type="button"
            onClick={() => choisir({ t: 'repere', i })}
            className={cx(
              'flex items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left text-[14.5px] font-bold transition-colors',
              actifRepere(i) ? 'border-[#FACC15] bg-[#FEF9C3]' : 'border-[#E2E8F0] bg-white',
            )}
          >
            <svg viewBox="-50 -50 100 100" className="size-10 shrink-0">
              <Repere i={i} x={0} y={0} s={i === 2 ? 96 : 88} />
            </svg>
            <span style={{ color: COULEUR_LEGENDE[i] }} className="leading-tight">
              {nom}
            </span>
          </button>
        ))}
        {(['retournement', 'pl', 'vl', 'interdit'] as ZoneId[]).map((id, k) => (
          <button
            key={id}
            type="button"
            onClick={() => choisir({ t: 'zone', id })}
            className={cx(
              'flex items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left text-[14.5px] font-bold text-navy-950 transition-colors',
              actifZone(id) ? 'border-[#FACC15] bg-[#FEF9C3]' : 'border-[#E2E8F0] bg-white',
            )}
          >
            <span
              className={cx(
                'grid size-10 shrink-0 place-items-center rounded-full font-display text-[18px] font-black text-white',
                id === 'interdit' ? 'bg-[#9333EA]' : 'bg-navy-950',
              )}
            >
              {'ABCD'[k]}
            </span>
            <span className="leading-tight">{z[id][0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
