// Liste d'appel du poste de garde : photo scannée (ou saisie), vérifiée, puis comparée aux
// présents déclarés dans l'appli. En vert : sur les deux. En rouge : sur la liste mais pas dans
// l'appli (à retrouver), ou dans l'appli mais pas sur la liste.
import { Camera, CheckCircle2, ClipboardList, PencilLine, TriangleAlert } from 'lucide-react';
import { useRef, useState } from 'react';
import type { PresentEvacuation } from '../../data/api';
import { lireListeAppel } from '../../data/ocr';
import { extraireNoms, type Comparaison } from '../../domain/appel';
import {
  colonnesNomPrenom,
  dictionnaire,
  lireNoms,
  type Colonnes,
  type NomLu,
  type Personne,
} from '../../domain/lectureListe';

const ROUGE = '#DC2626';
const VERT = '#16A34A';

export function ListeAppel({
  liste,
  comparaison,
  onEnregistrer,
  chargerConnus,
}: {
  liste: string[] | null;
  comparaison: Comparaison<PresentEvacuation> | null;
  onEnregistrer: (noms: string[] | null) => Promise<void>;
  /** Personnes déjà connues (inscrits, présents passés, SST) pour corriger la lecture. */
  chargerConnus?: () => Promise<Personne[]>;
}) {
  const [mode, setMode] = useState<'vue' | 'lecture' | 'revision'>('vue');
  const [texte, setTexte] = useState('');
  const [progres, setProgres] = useState(0);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [lus, setLus] = useState<NomLu[]>([]);
  const photo = useRef<HTMLInputElement>(null);
  // Colonnes Nom / Prénom repérées sur la 1re page : resservent pour les pages suivantes (sans en-tête).
  const colonnes = useRef<Colonnes | null>(null);

  const scanner = async (fichiers: FileList | null) => {
    if (!fichiers?.length) return;
    setErreur(null);
    setMode('lecture');
    const nouveaux: NomLu[] = [];
    try {
      const connus = chargerConnus
        ? chargerConnus().catch(() => [] as Personne[])
        : Promise.resolve([]);
      for (let i = 0; i < fichiers.length; i++) {
        const lignes = await lireListeAppel(fichiers[i], (p) =>
          setProgres((i + p) / fichiers.length),
        );
        colonnes.current = colonnesNomPrenom(lignes) ?? colonnes.current;
        nouveaux.push(...lireNoms(lignes, dictionnaire(await connus), colonnes.current));
      }
      // On ajoute aux noms déjà en cours de vérification (plusieurs pages).
      setLus((l) => [...l, ...nouveaux]);
      setTexte((t) => [t.trim(), ...nouveaux.map((n) => n.nom)].filter(Boolean).join('\n'));
      setMode('revision');
    } catch {
      setErreur(
        'La lecture de la photo n’a pas marché. Réessaie avec une photo bien droite et nette, ou saisis les noms.',
      );
      setMode(texte ? 'revision' : 'vue');
    } finally {
      if (photo.current) photo.current.value = '';
    }
  };

  const noms = extraireNoms(texte);
  const valider = async () => {
    setEnvoi(true);
    try {
      await onEnregistrer(noms);
      setMode('vue');
    } finally {
      setEnvoi(false);
    }
  };
  const modifier = () => {
    setLus([]);
    setTexte((liste ?? []).join('\n'));
    setMode('revision');
  };

  const entree = (
    <input
      ref={photo}
      type="file"
      accept="image/*"
      capture="environment"
      multiple
      className="hidden"
      onChange={(e) => void scanner(e.target.files)}
    />
  );

  return (
    <section className="panel space-y-3 p-4">
      {entree}
      <p className="eyebrow flex items-center gap-1.5">
        <ClipboardList size={15} /> Liste d’appel du poste de garde
      </p>

      {erreur && (
        <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm font-semibold text-danger">
          {erreur}
        </p>
      )}

      {mode === 'lecture' && (
        <div className="space-y-2 py-2 text-center">
          <p className="font-display font-extrabold text-navy-950">Ulysse lit la liste…</p>
          <div className="h-3 overflow-hidden rounded-full bg-canvas">
            <div
              className="h-full rounded-full bg-[#DC2626] transition-[width]"
              style={{ width: `${Math.round(progres * 100)}%` }}
            />
          </div>
          <p className="text-xs text-muted">{Math.round(progres * 100)} %</p>
        </div>
      )}

      {mode === 'revision' && (
        <div className="space-y-2">
          <p className="text-sm text-navy-950">
            <b>
              {noms.length} nom{noms.length > 1 ? 's' : ''}
            </b>{' '}
            · vérifie et corrige si besoin (une personne par ligne : NOM Prénom).
          </p>
          {lus.length > 0 && <RapportLecture lus={lus} />}
          <textarea
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            rows={10}
            placeholder={'DUPONT Jean\nMARTIN Julie\n…'}
            className="w-full rounded-xl border border-line p-3 font-mono text-[15px] leading-relaxed outline-none focus:border-[#DC2626]"
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => photo.current?.click()}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-canvas text-sm font-bold text-navy-950"
            >
              <Camera size={16} /> Ajouter une page
            </button>
            <button
              type="button"
              onClick={() => setMode('vue')}
              className="h-11 rounded-xl bg-canvas text-sm font-bold text-muted"
            >
              Annuler
            </button>
          </div>
          <button
            type="button"
            disabled={!noms.length || envoi}
            onClick={() => void valider()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy-950 font-extrabold text-white disabled:opacity-40"
          >
            <CheckCircle2 size={18} /> {envoi ? 'Enregistrement…' : 'Comparer avec l’appli'}
          </button>
        </div>
      )}

      {mode === 'vue' && !liste?.length && (
        <>
          <p className="text-sm text-muted">
            Prends en photo la liste imprimée par le poste de garde : Ulysse lit les noms et les
            compare aux personnes déclarées présentes dans l’appli.
          </p>
          <button
            type="button"
            onClick={() => photo.current?.click()}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#DC2626] text-base font-extrabold text-white shadow-soft"
          >
            <Camera size={20} /> Scanner la liste d’appel
          </button>
          <p className="text-center text-xs text-muted">
            📸 Pour une lecture parfaite : feuille à plat, bien éclairée, sans ombre, cadrée en
            entier et nette. Une photo par page.
          </p>
          <button
            type="button"
            onClick={modifier}
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-canvas text-sm font-bold text-navy-950"
          >
            <PencilLine size={16} /> Saisir les noms à la main
          </button>
        </>
      )}

      {mode === 'vue' && liste?.length && comparaison ? (
        <Resultat
          comparaison={comparaison}
          total={liste.length}
          onRescanner={() => {
            setTexte('');
            setLus([]);
            colonnes.current = null;
            photo.current?.click();
          }}
          onModifier={modifier}
        />
      ) : null}
    </section>
  );
}

/**
 * Ce que la caméra a lu, ligne par ligne : reconnu (personne connue), corrigé (une lettre mal lue
 * a été rectifiée), lu, ou à vérifier (lecture floue).
 */
function RapportLecture({ lus }: { lus: NomLu[] }) {
  const compte = (s: NomLu['statut']) => lus.filter((l) => l.statut === s).length;
  const style: Record<NomLu['statut'], { fond: string; texte: string; label: string }> = {
    reconnu: { fond: '#DCFCE7', texte: '#166534', label: '✓ reconnu' },
    corrige: { fond: '#DBEAFE', texte: '#1E40AF', label: '✎ corrigé' },
    lu: { fond: '#F1F5F9', texte: '#334155', label: 'lu' },
    douteux: { fond: '#FFEDD5', texte: '#9A3412', label: '? à vérifier' },
  };
  const memeTexte = (a: string, b: string) =>
    a
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase() ===
    b
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
  return (
    <div className="space-y-2 rounded-2xl border border-line p-3">
      <div className="flex flex-wrap gap-1.5 text-xs font-bold">
        {(['reconnu', 'corrige', 'lu', 'douteux'] as const)
          .filter((s) => compte(s))
          .map((s) => (
            <span
              key={s}
              className="rounded-full px-2.5 py-1"
              style={{ background: style[s].fond, color: style[s].texte }}
            >
              {compte(s)} {style[s].label}
            </span>
          ))}
      </div>
      <ul className="max-h-64 space-y-1 overflow-y-auto">
        {lus.map((l, i) => (
          <li
            key={i}
            className="flex items-start gap-2 rounded-xl px-2.5 py-1.5 text-sm"
            style={{ background: style[l.statut].fond, color: style[l.statut].texte }}
          >
            <span className="mt-0.5 w-[74px] shrink-0 text-[10.5px] font-extrabold uppercase">
              {style[l.statut].label}
            </span>
            <span className="min-w-0 flex-1">
              <b>{l.nom}</b>
              {!memeTexte(l.lu, l.nom) && (
                <span className="block text-[11px] opacity-75">lu : {l.lu}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {compte('douteux') > 0 && (
        <p className="text-xs font-semibold text-[#9A3412]">
          Vérifie les lignes en orange sur la feuille et corrige-les dans la liste ci-dessous.
        </p>
      )}
    </div>
  );
}

function Resultat({
  comparaison,
  total,
  onRescanner,
  onModifier,
}: {
  comparaison: Comparaison<PresentEvacuation>;
  total: number;
  onRescanner: () => void;
  onModifier: () => void;
}) {
  const { ensemble, manquants, horsListe } = comparaison;
  const tuile = (n: number, texte: string, couleur: string) => (
    <div className="rounded-2xl p-2.5 text-center text-white" style={{ background: couleur }}>
      <p className="font-display text-[28px] leading-none font-extrabold">{n}</p>
      <p className="mt-1 text-[11px] leading-tight font-semibold text-white/90">{texte}</p>
    </div>
  );
  const nomPresent = (p: PresentEvacuation) => `${p.nom.toUpperCase()} ${p.prenom}`;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        {total} personne{total > 1 ? 's' : ''} sur la liste d’appel
      </p>
      <div className="grid grid-cols-3 gap-2">
        {tuile(ensemble.length, 'sur la liste et dans l’appli', VERT)}
        {tuile(
          manquants.length,
          'sur la liste, pas dans l’appli',
          manquants.length ? ROUGE : '#94A3B8',
        )}
        {tuile(
          horsListe.length,
          'dans l’appli, pas sur la liste',
          horsListe.length ? ROUGE : '#94A3B8',
        )}
      </div>

      {manquants.length > 0 && (
        <div
          className="rounded-2xl border-2 p-3"
          style={{ borderColor: ROUGE, background: '#FEF2F2' }}
        >
          <p
            className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"
            style={{ color: ROUGE }}
          >
            <TriangleAlert size={16} /> À retrouver : sur la liste, pas déclaré(e)s présent(e)s
          </p>
          <ul className="space-y-1.5">
            {manquants.map((n) => (
              <li
                key={n}
                className="flex items-center gap-2 rounded-xl px-3 py-2 font-bold text-white"
                style={{ background: ROUGE }}
              >
                <span className="size-2.5 shrink-0 rounded-full bg-white" /> {n}
              </li>
            ))}
          </ul>
        </div>
      )}

      {horsListe.length > 0 && (
        <div
          className="rounded-2xl border-2 p-3"
          style={{ borderColor: ROUGE, background: '#FEF2F2' }}
        >
          <p className="mb-2 text-sm font-extrabold" style={{ color: ROUGE }}>
            Présent(e)s dans l’appli, absent(e)s de la liste
          </p>
          <ul className="space-y-1.5">
            {horsListe.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-bold"
                style={{ background: '#FEE2E2', color: '#991B1B' }}
              >
                <span>{nomPresent(p)}</span>
                <span className="text-xs font-semibold">
                  {p.statut}
                  {p.societe ? ` · ${p.societe}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ensemble.length > 0 && (
        <div
          className="rounded-2xl border-2 p-3"
          style={{ borderColor: VERT, background: '#F0FDF4' }}
        >
          <p
            className="mb-2 flex items-center gap-1.5 text-sm font-extrabold"
            style={{ color: VERT }}
          >
            <CheckCircle2 size={16} /> Sur la liste et présent(e)s dans l’appli
          </p>
          <ul className="space-y-1">
            {ensemble.map(({ liste, present }) => (
              <li
                key={present.id}
                className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-bold"
                style={{ background: '#DCFCE7', color: '#166534' }}
              >
                <CheckCircle2 size={15} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">{liste}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!manquants.length && !horsListe.length && (
        <p
          className="rounded-xl px-3 py-2 text-center text-sm font-extrabold text-white"
          style={{ background: VERT }}
        >
          ✅ Tout le monde est retrouvé : la liste et l’appli correspondent.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onRescanner}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-canvas text-sm font-bold text-navy-950"
        >
          <Camera size={16} /> Rescanner
        </button>
        <button
          type="button"
          onClick={onModifier}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-canvas text-sm font-bold text-navy-950"
        >
          <PencilLine size={16} /> Corriger la liste
        </button>
      </div>
    </div>
  );
}
