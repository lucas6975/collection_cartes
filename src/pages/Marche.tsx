// Marché des transferts (Saison 2) : acheter et vendre ses doublons en Ulysscoins.
import { ArrowLeft, Repeat, ShoppingCart, Sparkles, Tag } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { CardFace } from '../components/cards/GameCard';
import { Chip, cx } from '../components/ui/primitives';
import { useToast } from '../components/ui/overlay';
import { CARDS } from '../content/cards';
import { RARITY_BY_ID } from '../content/categories';
import { identiteStore, useIdentite } from '../data/identite';
import { useMarche } from '../data/marche';
import { useGame } from '../data/store';
import { MAX_ANNONCES, VALEUR, vendable } from '../domain/marche';
import type { Card } from '../domain/types';
import { Ulysscoin } from '../components/ui/Ulysscoin';

const CARTE = new Map(CARDS.map((c) => [c.id, c]));
type Onglet = 'acheter' | 'vendre' | 'ventes';

export function Piece({ n, className }: { n: number | string; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full bg-sun px-2.5 py-1 font-display text-sm font-extrabold whitespace-nowrap text-navy-950',
        className,
      )}
    >
      <Ulysscoin /> {n}
    </span>
  );
}

function MiniCarte({ card }: { card: Card }) {
  return (
    <div className="aspect-[5/7] w-full">
      <CardFace card={card} total={36} size="sm" />
    </div>
  );
}

/** Pas encore inscrit(e) : prénom et nom directement ici, pour ouvrir le marché tout de suite. */
function InscriptionMarche() {
  const { identite } = useIdentite();
  const toast = useToast();
  const [prenom, setPrenom] = useState(identite?.prenom ?? '');
  const [nom, setNom] = useState(identite?.nom ?? '');
  const [envoi, setEnvoi] = useState(false);
  const valide = prenom.trim().length >= 2 && nom.trim().length >= 2;

  const envoyer = async () => {
    if (!valide) return;
    setEnvoi(true);
    try {
      const ok = await identiteStore.enregistrer(
        prenom,
        nom,
        identite?.jours ?? [],
        identite?.joursChoisis,
      );
      if (!ok) toast('Pas de réseau : réessaie dans un instant.', 'error');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Une erreur est survenue.', 'error');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-10 text-center">
      <Ulysscoin className="mx-auto size-24" />
      <h1 className="mt-2 font-display text-2xl font-extrabold text-navy-950">
        Marché des transferts
      </h1>
      <p className="mt-2 text-muted">
        Indique ton prénom et ton nom pour recevoir tes Ulysscoins et ouvrir le marché.
      </p>
      <form
        className="mt-6 space-y-3 text-left"
        onSubmit={(e) => {
          e.preventDefault();
          void envoyer();
        }}
      >
        <input
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
          placeholder="Prénom"
          autoComplete="given-name"
          className="w-full rounded-xl bg-white px-4 py-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-navy-950"
        />
        <input
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Nom"
          autoComplete="family-name"
          className="w-full rounded-xl bg-white px-4 py-3 ring-1 ring-line outline-none focus:ring-2 focus:ring-navy-950"
        />
        <button
          type="submit"
          disabled={!valide || envoi}
          className="w-full rounded-xl bg-sun px-4 py-3 font-bold text-navy-950 disabled:opacity-50"
        >
          {envoi ? 'Ouverture…' : 'Ouvrir le marché'}
        </button>
      </form>
    </div>
  );
}

export function Marche() {
  const { progress } = useGame();
  const { inscrit, etat, erreur, vendre, retirer, acheter } = useMarche();
  const toast = useToast();
  const [onglet, setOnglet] = useState<Onglet>('acheter');
  const [manque, setManque] = useState(false);
  const [confirme, setConfirme] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [choisie, setChoisie] = useState<Card | null>(null);
  const [prix, setPrix] = useState(0);

  const possede = new Map(progress.cards.map((c) => [c.cardId, c.count]));
  const solde = etat?.solde ?? null;
  const enVente = (etat?.en_vente ?? [])
    .filter((a) => CARTE.has(a.carte))
    .filter((a) => !manque || !possede.has(a.carte));
  const mesActives = (etat?.mes_annonces ?? []).filter((a) => a.etat === 'en_vente').length;
  const aVendre = CARDS.filter((c) => vendable(c, possede.get(c.id) ?? 0));

  const action = async (f: () => Promise<void>) => {
    setEnvoi(true);
    try {
      await f();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Une erreur est survenue.', 'error');
    } finally {
      setEnvoi(false);
      setConfirme(null);
    }
  };

  if (!inscrit) return <InscriptionMarche />;

  return (
    <div className="mx-auto max-w-2xl pb-40">
      <div className="mb-4 flex items-center gap-3">
        <Link
          to="/collection"
          className="grid size-10 place-items-center rounded-xl bg-white text-navy-950 ring-1 ring-line"
          aria-label="Retour à l’album"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Saison 2</p>
          <h1 className="font-display text-2xl leading-tight font-extrabold text-navy-950">
            Marché des transferts
          </h1>
        </div>
      </div>

      <section className="relative mb-4 overflow-hidden rounded-3xl bg-navy-950 p-5 text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 85% 20%, rgba(245,197,66,.35), transparent 55%)',
          }}
        />
        <p className="relative text-[11px] font-extrabold tracking-[0.16em] text-sun uppercase">
          Mes Ulysscoins
        </p>
        <p className="relative mt-1 font-display text-4xl font-extrabold">
          <Ulysscoin /> {solde ?? '…'}
        </p>
        <p className="relative mt-1 text-[13px] text-white/75">
          +10 par pack du jour · +15 par case du calendrier réussie · et tes ventes au marché.
        </p>
      </section>

      {erreur && <p className="mb-3 rounded-2xl bg-danger/10 p-3 text-sm text-danger">{erreur}</p>}

      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-navy-950/5 p-1" role="tablist">
        {(
          [
            ['acheter', 'Acheter', ShoppingCart],
            ['vendre', 'Vendre', Tag],
            ['ventes', 'Mes ventes', Repeat],
          ] as const
        ).map(([id, nom, I]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={onglet === id}
            onClick={() => setOnglet(id)}
            className={cx(
              'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold',
              onglet === id ? 'bg-navy-950 text-sun shadow-sm' : 'text-navy-950/60',
            )}
          >
            <I size={15} /> {nom}
          </button>
        ))}
      </div>

      {onglet === 'acheter' && (
        <>
          <div className="mb-3 flex items-center gap-2">
            <Chip active={manque} onClick={() => setManque((v) => !v)}>
              <Sparkles size={14} /> Il me manque
            </Chip>
            <span className="text-xs text-muted">
              {enVente.length} carte{enVente.length > 1 ? 's' : ''} en vente
            </span>
          </div>
          {etat && enVente.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
              {manque
                ? 'Aucune carte qui te manque n’est en vente pour l’instant.'
                : 'Aucune carte en vente pour l’instant. Sois le premier à vendre un doublon !'}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3">
              {enVente.map((a) => {
                const c = CARTE.get(a.carte)!;
                const nouvelle = !possede.has(c.id);
                const tropCher = solde !== null && solde < a.prix;
                return (
                  <div key={a.id} className="rounded-2xl bg-white p-2 ring-1 ring-line">
                    <div className="relative">
                      <MiniCarte card={c} />
                      {nouvelle && (
                        <span className="absolute -top-1.5 -right-1.5 rounded-full bg-success px-2 py-0.5 text-[10px] font-extrabold text-white">
                          Il te manque
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <Piece n={a.prix} className="px-2 py-0.5 text-[13px]" />
                      {a.prix < VALEUR[c.rarete] && (
                        <span className="text-[10.5px] font-bold text-success">
                          −{VALEUR[c.rarete] - a.prix}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-[11.5px] text-muted">Vendu par {a.vendeur}</p>
                    {a.moi ? (
                      <p className="mt-1.5 h-9 text-center text-xs leading-9 font-bold text-muted">
                        Ta carte
                      </p>
                    ) : (
                      <button
                        type="button"
                        disabled={envoi || tropCher}
                        onClick={() =>
                          confirme === a.id
                            ? void action(async () => {
                                const r = await acheter(a.id);
                                toast(
                                  r.debloquee
                                    ? `${c.nom} est à toi… et ${r.debloquee.nom} est débloquée !`
                                    : `${c.nom} rejoint ta collection !`,
                                  'success',
                                );
                              })
                            : setConfirme(a.id)
                        }
                        className={cx(
                          'mt-1.5 h-9 w-full rounded-xl text-[13px] font-extrabold disabled:opacity-45',
                          confirme === a.id ? 'bg-success text-white' : 'bg-navy-950 text-sun',
                        )}
                      >
                        {tropCher ? (
                          'Trop cher'
                        ) : confirme === a.id ? (
                          <>
                            Confirmer · {a.prix} <Ulysscoin />
                          </>
                        ) : (
                          'Acheter'
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {onglet === 'vendre' && (
        <>
          <p className="mb-3 text-sm text-muted">
            Tu ne vends que tes <b>doublons</b> de la Saison 2 : tu gardes toujours un exemplaire.
            Prix maximum = valeur de la carte, tu peux seulement le baisser. ({mesActives}/
            {MAX_ANNONCES} en vente)
          </p>
          {choisie ? (
            <div className="rounded-3xl bg-white p-4 ring-1 ring-line">
              <div className="flex gap-4">
                <div className="w-[120px] shrink-0">
                  <MiniCarte card={choisie} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-tight font-extrabold text-navy-950">
                    {choisie.nom}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {RARITY_BY_ID[choisie.rarete].nom} · valeur {VALEUR[choisie.rarete]}{' '}
                    <Ulysscoin /> · tu en as {possede.get(choisie.id)}
                  </p>
                  <label className="mt-4 block text-sm font-bold text-navy-950">
                    Prix : <Piece n={prix} className="ml-1" />
                    <input
                      type="range"
                      min={1}
                      max={VALEUR[choisie.rarete]}
                      value={prix}
                      onChange={(e) => setPrix(Number(e.target.value))}
                      className="mt-3 w-full accent-[#F5C542]"
                    />
                  </label>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setChoisie(null)}
                  className="h-11 rounded-xl bg-navy-950/5 text-sm font-bold text-navy-950"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={envoi || mesActives >= MAX_ANNONCES}
                  onClick={() =>
                    void action(async () => {
                      await vendre(choisie.id, prix);
                      toast(`${choisie.nom} est en vente à ${prix} Ulysscoins`, 'success');
                      setChoisie(null);
                      setOnglet('ventes');
                    })
                  }
                  className="h-11 rounded-xl bg-sun text-sm font-extrabold text-navy-950 disabled:opacity-50"
                >
                  Mettre en vente
                </button>
              </div>
            </div>
          ) : aVendre.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
              Pas encore de doublon de la Saison 2. Ouvre ton pack chaque jour : ils arrivent vite !
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3 min-[480px]:grid-cols-4">
              {aVendre.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setChoisie(c);
                    setPrix(VALEUR[c.rarete]);
                  }}
                  className="relative text-left"
                >
                  <MiniCarte card={c} />
                  <span className="absolute -top-1.5 -right-1.5 rounded-full bg-navy-950 px-1.5 py-0.5 text-[10px] font-extrabold text-sun">
                    ×{possede.get(c.id)}
                  </span>
                  <span className="mt-1 block text-center text-[11px] font-bold text-navy-950">
                    jusqu’à {VALEUR[c.rarete]} <Ulysscoin />
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {onglet === 'ventes' && (
        <div className="space-y-2">
          {(etat?.mes_annonces ?? []).length === 0 ? (
            <p className="rounded-3xl border border-dashed border-line bg-white p-6 text-center text-sm text-muted">
              Tu n’as encore rien mis en vente.
            </p>
          ) : (
            etat!.mes_annonces
              .filter((a) => CARTE.has(a.carte))
              .map((a) => {
                const c = CARTE.get(a.carte)!;
                return (
                  <div
                    key={a.id}
                    className="flex items-center gap-3 rounded-2xl bg-white p-2.5 ring-1 ring-line"
                  >
                    <div className="w-14 shrink-0">
                      <MiniCarte card={c} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-navy-950">{c.nom}</p>
                      <p className="text-xs text-muted">
                        {a.etat === 'en_vente' ? (
                          <>
                            En vente à {a.prix} <Ulysscoin />
                          </>
                        ) : a.etat === 'vendue' ? (
                          <>
                            Vendue ! +{a.prix} <Ulysscoin />
                          </>
                        ) : (
                          'Retirée : revenue dans ta collection'
                        )}
                      </p>
                    </div>
                    {a.etat === 'en_vente' ? (
                      <button
                        type="button"
                        disabled={envoi}
                        onClick={() =>
                          void action(async () => {
                            await retirer(a.id);
                            toast(`${c.nom} est revenue dans ta collection.`, 'success');
                          })
                        }
                        className="h-9 shrink-0 rounded-xl bg-navy-950/5 px-3 text-xs font-bold text-navy-950"
                      >
                        Retirer
                      </button>
                    ) : a.etat === 'vendue' ? (
                      <Piece n={`+${a.prix}`} className="shrink-0" />
                    ) : null}
                  </div>
                );
              })
          )}
        </div>
      )}

      <Link
        to="/echange"
        className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-4 text-sm ring-1 ring-line"
      >
        <Repeat size={18} className="text-navy-950" />
        <span className="flex-1 text-ink/80">
          Les <b>échanges en face à face</b> continuent : un doublon contre un doublon, sans pièce.
        </span>
      </Link>
    </div>
  );
}
