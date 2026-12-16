// « Qui l'a ? » (Saison 2) : sur une carte manquante, les collègues qui l'ont en double, pour
// leur proposer un échange en face à face. Ceux qui masquent leur nom n'apparaissent pas.
import { Search, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { api, type QuiLa as Ligne } from '../../data/api';
import { useIdentite } from '../../data/identite';
import { Ulysscoin } from '../ui/Ulysscoin';

export function QuiLa({ carte }: { carte: string }) {
  const { identite } = useIdentite();
  const [etat, setEtat] = useState<'repos' | 'charge' | 'erreur'>('repos');
  const [liste, setListe] = useState<Ligne[] | null>(null);
  const jeton = identite?.jeton;

  const chercher = async () => {
    if (!jeton) return;
    setEtat('charge');
    try {
      setListe(await api.quiLa(jeton, carte));
      setEtat('repos');
    } catch {
      setEtat('erreur');
    }
  };

  if (!jeton)
    return (
      <p className="mt-3 text-sm text-muted">
        Inscris-toi dans l’appli pour voir quels collègues ont cette carte en double.
      </p>
    );

  return (
    <div className="mt-3 rounded-2xl border border-line bg-white p-4">
      {liste === null ? (
        <button
          type="button"
          onClick={() => void chercher()}
          disabled={etat === 'charge'}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy-950 text-sm font-extrabold text-sun disabled:opacity-60"
        >
          <Search size={16} /> {etat === 'charge' ? 'Ulysse cherche…' : 'Qui l’a ?'}
        </button>
      ) : liste.length === 0 ? (
        <p className="text-sm text-ink/80">
          Personne ne l’a en double pour l’instant. Réessaie dans quelques jours !
        </p>
      ) : (
        <>
          <p className="flex items-center gap-2 text-sm font-bold text-navy-950">
            <Users size={16} /> Ils l’ont en double
          </p>
          <ul className="mt-2 divide-y divide-line">
            {liste.map((l, i) => (
              <li key={i} className="flex items-center justify-between py-2 text-sm">
                <span className="font-semibold text-navy-950">
                  {l.prenom} {l.nom}
                </span>
                <span className="flex items-center gap-2 text-muted">
                  {l.en_vente && (
                    <Link
                      to="/marche"
                      className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-extrabold text-navy-950"
                    >
                      <Ulysscoin /> aussi en vente
                    </Link>
                  )}
                  ×{l.exemplaires}
                </span>
              </li>
            ))}
          </ul>
          <Link
            to="/echange"
            className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-xl bg-sun text-sm font-bold text-navy-950"
          >
            Proposer un échange
          </Link>
        </>
      )}
      {etat === 'erreur' && (
        <p className="mt-2 text-xs text-danger">Pas de connexion. Réessaie dans un instant.</p>
      )}
    </div>
  );
}
