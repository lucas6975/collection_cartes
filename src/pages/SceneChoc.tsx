// Scène choc (17 décembre 2026) : pages ouvertes par les QR codes posés sur la scène et sur le
// mannequin, sans inscription. Chaque QR ouvre une étape (#/scene/<id>) ; l'ordre est suivi sur
// ce téléphone pour signaler une étape sautée et afficher le temps total à la fin.
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Lightbulb,
  Phone,
  RotateCcw,
  UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { api, type ContactSst } from '../data/api';
import { useIdentite } from '../data/identite';
import {
  ETAPES_SCENE,
  OUVERTURE_SCENE,
  SCENE,
  etapeScene,
  idSceneDe,
  sceneOuverte,
  type EtapeScene,
} from '../domain/sceneChoc';

const BASE = import.meta.env.BASE_URL;
const CLE = 'team-ulysse-scene-choc';

interface Suivi {
  debut: number | null;
  faites: number[];
  fin: number | null;
}

function lire(): Suivi {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Suivi | null;
    if (v && Array.isArray(v.faites)) return v;
  } catch {
    /* stockage indisponible */
  }
  return { debut: null, faites: [], fin: null };
}
function ecrire(s: Suivi) {
  try {
    localStorage.setItem(CLE, JSON.stringify(s));
  } catch {
    /* stockage indisponible */
  }
}

/** Note l'étape comme vue ; renvoie les étapes sautées avant elle. */
function noterEtape(n: number): number[] {
  const s = lire();
  if (n === 1 && (s.fin || !s.debut)) {
    s.debut = Date.now();
    s.faites = [];
    s.fin = null;
  }
  if (!s.debut) s.debut = Date.now();
  const sautees = ETAPES_SCENE.map((e) => e.n).filter((k) => k < n && !s.faites.includes(k));
  if (!s.faites.includes(n)) s.faites.push(n);
  if (n === ETAPES_SCENE.length && !s.fin) s.fin = Date.now();
  ecrire(s);
  return sautees;
}

function useId() {
  const [id, setId] = useState(() => idSceneDe(location.hash));
  useEffect(() => {
    const suivre = () => {
      setId(idSceneDe(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  return id;
}

export function SceneChoc() {
  const id = useId();
  const { codeAdmin } = useIdentite();
  const [now, setNow] = useState(() => Date.now());
  const ouverte = sceneOuverte(now, !!codeAdmin);
  useEffect(() => {
    if (ouverte) return;
    const t = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(t);
  }, [ouverte]);
  const etape = id ? etapeScene(id) : null;
  if (!ouverte) return <Patience />;
  return (
    <div className="min-h-dvh bg-[#F3F5F9] text-ink">
      <div className="mx-auto max-w-md pb-28">
        {id === 'sst' ? <FicheSst /> : etape ? <PageEtape key={etape.id} e={etape} /> : <Accueil />}
      </div>
      <RetourAppli />
    </div>
  );
}

/** Toujours visible : revenir à l'appli (la scène choc s'affiche sans le reste de l'appli). */
function RetourAppli() {
  return (
    <button
      type="button"
      onClick={() => {
        location.hash = '#/';
        location.reload();
      }}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-navy-950 px-5 py-3 text-sm font-extrabold whitespace-nowrap text-white shadow-lg shadow-navy-950/30 active:scale-95"
    >
      ← Retour à l’appli Team Ulysse
    </button>
  );
}

function Patience() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-navy-950 px-6 text-center text-white">
      <div className="max-w-sm">
        <img src={`${BASE}mascotte.webp`} alt="" className="mx-auto h-40 w-40 object-contain" />
        <p className="mt-4 text-[11px] font-extrabold tracking-[0.18em] text-sun uppercase">
          Scène choc · Team Ulysse
        </p>
        <h1 className="mt-2 text-2xl font-extrabold">Encore un peu de patience…</h1>
        <p className="mt-3 text-white/80">
          Ce QR code s'activera jeudi 17 décembre à 00 h. Reviens le scanner à ce moment-là !
        </p>
        <p className="mt-5 text-sm font-bold text-sun">
          Ouverture le{' '}
          {new Date(OUVERTURE_SCENE).toLocaleString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Europe/Paris',
          })}
        </p>
      </div>
    </div>
  );
}

function Bandeau({ couleur, children }: { couleur: string; children: React.ReactNode }) {
  return (
    <header
      className="relative overflow-hidden rounded-b-[32px] px-5 pt-6 pb-7 text-white shadow-lift"
      style={{ background: `linear-gradient(150deg, ${couleur}, #0B2347 120%)` }}
    >
      <p className="text-[11px] font-extrabold tracking-[0.18em] text-white/80 uppercase">
        🚨 Scène choc · Team Ulysse
      </p>
      {children}
    </header>
  );
}

function Points({ n }: { n: number }) {
  return (
    <div className="mt-4 flex items-center gap-1.5">
      {ETAPES_SCENE.map((e) => (
        <span
          key={e.n}
          className={`h-1.5 flex-1 rounded-full ${e.n <= n ? 'bg-white' : 'bg-white/25'}`}
        />
      ))}
    </div>
  );
}

function Accueil() {
  return (
    <>
      <Bandeau couleur="#C8283A">
        <h1 className="mt-2 font-display text-[28px] leading-tight font-extrabold">
          {SCENE.titre}
        </h1>
        <img
          src={`${BASE}mascotte.webp`}
          alt=""
          className="pointer-events-none absolute -right-4 -bottom-6 h-36 opacity-90"
        />
        <p className="mt-2 max-w-[68%] text-sm text-white/85">
          Tu es le premier témoin. Suis les QR codes de la scène, dans l’ordre.
        </p>
      </Bandeau>
      <section className="mx-4 mt-5 rounded-3xl bg-white p-5 shadow-soft">
        <p className="eyebrow">La situation</p>
        <p className="mt-2 text-[15px] leading-relaxed">{SCENE.contexte}</p>
      </section>
      <section className="mx-4 mt-4 rounded-3xl bg-white p-5 shadow-soft">
        <p className="eyebrow">Le parcours</p>
        <ol className="mt-3 space-y-2.5">
          {ETAPES_SCENE.map((e) => (
            <li key={e.n} className="flex items-center gap-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold text-white"
                style={{ background: e.couleur }}
              >
                {e.n}
              </span>
              <span className="text-sm">
                <b>{e.titre}</b>
                <span className="block text-muted">QR {e.ou}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
      <p className="mx-6 mt-5 text-center text-sm font-bold text-navy-950">
        👉 Commence par scanner le QR ① {ETAPES_SCENE[0].ou}.
      </p>
    </>
  );
}

function PageEtape({ e }: { e: EtapeScene }) {
  const [sautees] = useState(() => noterEtape(e.n));
  const [coches, setCoches] = useState<number[]>([]);
  const suivante = ETAPES_SCENE.find((x) => x.n === e.n + 1) ?? null;
  const tout = coches.length === e.gestes.length;
  return (
    <>
      <Bandeau couleur={e.couleur}>
        <div className="mt-3 flex items-center gap-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-3xl">
            {e.emoji}
          </span>
          <div>
            <p className="text-sm font-bold text-white/80">
              Étape {e.n} sur {ETAPES_SCENE.length}
            </p>
            <h1 className="font-display text-[26px] leading-tight font-extrabold">{e.titre}</h1>
          </div>
        </div>
        <Points n={e.n} />
      </Bandeau>

      {sautees.length > 0 && (
        <div className="mx-4 mt-4 flex gap-3 rounded-2xl border border-[#F59E0B] bg-[#FFF7E6] p-3.5 text-sm">
          <AlertTriangle size={20} className="shrink-0 text-[#D97706]" />
          <p>
            Tu as sauté {sautees.length > 1 ? 'les étapes' : 'l’étape'} <b>{sautees.join(', ')}</b>.
            Sur un vrai accident, l’ordre compte : retourne les scanner !
          </p>
        </div>
      )}

      <section className="mx-4 mt-4 rounded-3xl bg-white p-5 shadow-soft">
        <p className="eyebrow">La situation</p>
        <p className="mt-1.5 text-[15px] leading-relaxed">{e.situation}</p>
      </section>

      <section className="mx-4 mt-4 rounded-3xl bg-white p-5 shadow-soft">
        <p className="eyebrow">Tes gestes · touche-les quand c’est fait</p>
        <ul className="mt-3 space-y-2.5">
          {e.gestes.map((g, k) => {
            const ok = coches.includes(k);
            return (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => setCoches(ok ? coches.filter((x) => x !== k) : [...coches, k])}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left text-[14.5px] leading-snug transition ${ok ? 'border-transparent bg-[#E8F6EF]' : 'border-line bg-white'}`}
                >
                  <span
                    className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 ${ok ? 'border-success bg-success text-white' : 'border-line text-transparent'}`}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span className={ok ? 'text-ink/70' : ''}>{g}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {e.id === 'alerter' && <BlocAlerte />}

      {e.constat && (
        <motion.section
          initial={false}
          animate={{ opacity: tout ? 1 : 0.55 }}
          className="mx-4 mt-4 rounded-3xl p-5 text-white shadow-soft"
          style={{ background: e.couleur }}
        >
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-white/80 uppercase">
            {tout ? 'Résultat' : 'Résultat · fais d’abord tous les gestes'}
          </p>
          <p className={`mt-1.5 text-[15px] font-bold ${tout ? '' : 'blur-[3px] select-none'}`}>
            {e.constat}
          </p>
        </motion.section>
      )}

      <section className="mx-4 mt-4 flex items-start gap-3 rounded-3xl bg-[#FFF8DC] p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sun text-navy-950">
          <Lightbulb size={22} />
        </span>
        <p className="text-[13.5px] leading-snug">
          <b>Pourquoi ?</b> {e.pourquoi}
        </p>
      </section>

      {suivante ? (
        <section className="mx-4 mt-5 rounded-3xl border-2 border-dashed border-navy-950/25 bg-white p-4 text-center">
          <p className="text-[12px] font-bold tracking-wide text-muted uppercase">Étape suivante</p>
          <p className="mt-1 font-display text-lg font-extrabold">
            {suivante.emoji} Scanne le QR {suivante.n} · {suivante.titre}
          </p>
          <p className="text-sm text-muted">Il est {suivante.ou}.</p>
          <a
            href={`#/scene/${suivante.id}`}
            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-muted underline"
          >
            Impossible de scanner ? Ouvrir l’étape <ChevronRight size={14} />
          </a>
        </section>
      ) : (
        <Fin />
      )}
    </>
  );
}

function BlocAlerte() {
  return (
    <section className="mx-4 mt-4 space-y-3">
      <a
        href="#/scene/sst"
        className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft"
      >
        <img src={`${BASE}securite/sst.webp`} alt="" className="size-14 rounded-2xl object-cover" />
        <span className="flex-1">
          <b className="block">Le SST du site</b>
          <span className="text-sm text-muted">Sa fiche contact (QR « SST » de l’affiche)</span>
        </span>
        <ChevronRight className="text-muted" />
      </a>
      <div className="grid grid-cols-3 gap-2">
        {[
          ['15', 'SAMU'],
          ['18', 'Pompiers'],
          ['112', 'Urgences'],
        ].map(([n, l]) => (
          <div key={n} className="rounded-2xl bg-[#C8283A] p-3 text-center text-white">
            <p className="font-display text-3xl leading-none font-extrabold">{n}</p>
            <p className="mt-1 text-xs font-bold">{l}</p>
          </div>
        ))}
      </div>
      <p className="text-center text-xs font-bold text-[#C8283A]">
        ⚠️ Exercice : n’appelle pas vraiment les secours aujourd’hui.
      </p>
    </section>
  );
}

function Fin() {
  const [s] = useState(lire);
  const duree = s.debut && s.fin ? Math.max(1, Math.round((s.fin - s.debut) / 1000)) : null;
  const complet = ETAPES_SCENE.every((e) => s.faites.includes(e.n));
  return (
    <section
      className="relative mx-4 mt-5 overflow-hidden rounded-3xl p-5 text-white shadow-lift"
      style={{ background: 'radial-gradient(120% 90% at 0% 0%, #2563A6, #0B2347 65%)' }}
    >
      <img
        src={`${BASE}mascotte.webp`}
        alt=""
        className="pointer-events-none absolute -right-3 -bottom-5 h-40"
      />
      <p className="text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
        Fin de la scène
      </p>
      <h2 className="mt-1 max-w-[62%] font-display text-2xl leading-tight font-extrabold">
        {complet ? `Bravo, tu as sauvé ${SCENE.victime} ! 💛` : 'Presque !'}
      </h2>
      <p className="mt-2 max-w-[60%] text-sm text-white/85">
        {complet
          ? duree
            ? `Parcours complet en ${Math.floor(duree / 60)} min ${String(duree % 60).padStart(2, '0')} s.`
            : 'Parcours complet.'
          : 'Il te manque des étapes : retourne scanner celles que tu as sautées.'}
      </p>
      <p className="mt-4 max-w-[62%] rounded-2xl bg-white/10 p-3 text-[13px] font-bold">
        {SCENE.morale}
      </p>
      <button
        type="button"
        onClick={() => {
          ecrire({ debut: null, faites: [], fin: null });
          location.hash = '#/scene';
        }}
        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-bold"
      >
        <RotateCcw size={14} /> Recommencer
      </button>
    </section>
  );
}

function FicheSst() {
  const [sst, setSst] = useState<ContactSst | null | undefined>(undefined);
  useEffect(() => {
    api
      .sceneSst()
      .then(setSst)
      .catch(() => setSst(null));
  }, []);
  const tel = sst?.telephone.replace(/\s/g, '') ?? '';
  const vcard = sst
    ? `BEGIN:VCARD\nVERSION:3.0\nN:${sst.nom};${sst.prenom};;;\nFN:${sst.prenom} ${sst.nom}\nORG:IMECA\nTITLE:${sst.role}\nTEL;TYPE=CELL:${tel}\nEND:VCARD\n`
    : '';
  return (
    <>
      <header
        className="relative overflow-hidden rounded-b-[32px] px-5 pt-6 pb-36 text-white"
        style={{ background: 'linear-gradient(150deg, #0E9F6E, #0B2347 130%)' }}
      >
        <p className="text-[11px] font-extrabold tracking-[0.18em] text-white/80 uppercase">
          ➕ Sauveteur Secouriste du Travail
        </p>
        <p className="mt-1 text-sm text-white/80">IMECA · Fiche contact</p>
      </header>
      <section className="relative mx-4 -mt-20 rounded-3xl bg-white p-5 text-center shadow-lift">
        <div className="mx-auto -mt-14 grid size-24 place-items-center overflow-hidden rounded-full border-4 border-white bg-[#E8F6EF] shadow-soft">
          <img src={`${BASE}securite/sst.webp`} alt="" className="size-full object-cover" />
        </div>
        {sst === undefined ? (
          <p className="py-8 text-sm text-muted">Chargement…</p>
        ) : !sst ? (
          <p className="py-8 text-sm text-muted">
            Fiche indisponible. Les numéros des SST sont dans l’Espace Sécurité de l’appli.
          </p>
        ) : (
          <>
            <h1 className="mt-3 font-display text-2xl font-extrabold">
              {sst.prenom} {sst.nom}
            </h1>
            <p className="text-sm font-bold text-[#0E9F6E]">{sst.role}</p>
            {sst.lieu && <p className="text-sm text-muted">📍 {sst.lieu}</p>}
            <p className="mt-4 font-display text-[28px] font-extrabold tracking-wide">
              {sst.telephone}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${tel}`}
                className="flex h-13 items-center justify-center gap-2 rounded-2xl bg-[#0E9F6E] font-bold text-white"
              >
                <Phone size={18} /> Appeler
              </a>
              <a
                href={`data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}`}
                download={`${sst.prenom}-${sst.nom}.vcf`}
                className="flex h-13 items-center justify-center gap-2 rounded-2xl border-2 border-[#0E9F6E] font-bold text-[#0E9F6E]"
              >
                <UserPlus size={18} /> Enregistrer
              </a>
            </div>
          </>
        )}
      </section>
      <p className="mx-6 mt-5 text-center text-[13px] text-muted">
        Enregistre ce contact dans ton téléphone : le jour où ce n’est pas un exercice, tu gagneras
        de précieuses secondes.
      </p>
      <a
        href="#/scene/alerter"
        className="mx-auto mt-4 flex w-fit items-center gap-1 text-sm font-bold text-navy-950"
      >
        ← Retour à l’étape 4 · Alerter
      </a>
    </>
  );
}
