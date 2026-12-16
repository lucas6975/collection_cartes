import { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { AppShell } from './components/layout/AppShell';
import { CadeauxRecus } from './components/CadeauxRecus';
import { Bravo } from './components/ui/vivant';
import { CompteARebours } from './components/compte/CompteARebours';
import { ToastProvider } from './components/ui/overlay';
import { aventStore } from './avent/progress';
import { identiteStore, useIdentite } from './data/identite';
import { inclinaisonStore } from './data/inclinaison';
import { demarrerPastille } from './data/pastille';
import { demarrerSuiviPacks } from './data/suiviPacks';
import { CoalitionAdmin } from './pages/CoalitionAdmin';
import { Admin } from './pages/Admin';
import { Advent } from './pages/Advent';
import { Bienvenue } from './pages/Bienvenue';
import { Installer } from './pages/Installer';
import { Marche } from './pages/Marche';
import { estInstallee, rappelsStore } from './data/rappels';
import { EtapeRappels, etapeRappels } from './components/Rappels';
import { EtapeTirage, etapeTirage } from './avent/EtapeTirage';
import { MesInscriptions } from './pages/MesInscriptions';
import { AdventDay } from './pages/AdventDay';
import { Collection } from './pages/Collection';
import { Classement } from './pages/Classement';
import { Echange, EchangeHorsAppli, lireCode } from './pages/Echange';
import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { Securite } from './pages/Securite';
import { Remontees } from './pages/Remontees';
import { Rassemblement } from './pages/Rassemblement';
import { SceneChoc } from './pages/SceneChoc';
import { Portail } from './pages/Portail';
import { EpsRecues } from './pages/EpsRecues';
import { BilansEvacuation } from './pages/BilansEvacuation';
import { SecuriteShell } from './components/layout/SecuriteShell';
import { LivretAccueil } from './pages/AccueilSecurite';
import { PortailAuDemarrage } from './components/PortailAuDemarrage';

export function App() {
  const { identite, codeAdmin } = useIdentite();
  // Site ouvert dans le navigateur (pas depuis l'icône) : on explique d'abord l'installation.
  const [navigateur, setNavigateur] = useState(() => !estInstallee());
  const [codeEchangeNavigateur, setCodeEchangeNavigateur] = useState(() =>
    /#\/echange\?/.test(location.hash) ? lireCode(location.hash) : null,
  );
  const [rassemblement, setRassemblement] = useState(() =>
    location.hash.startsWith('#/rassemblement'),
  );
  const [posteGarde] = useState(() => location.hash.startsWith('#/poste-garde'));
  // QR de la scène choc (17 décembre 2026) : pages ouvertes à tous, sans inscription.
  const [scene] = useState(() => location.hash.startsWith('#/scene'));
  useEffect(() => {
    const suivre = () => setRassemblement(location.hash.startsWith('#/rassemblement'));
    window.addEventListener('hashchange', suivre);
    return () => window.removeEventListener('hashchange', suivre);
  }, []);
  // Change quand l'écran des rappels est terminé, pour réafficher l'appli.
  const [, setEtapeFinie] = useState(0);

  // Une inscription faite hors ligne est renvoyée à chaque ouverture, jusqu'à ce qu'elle passe.
  useEffect(() => {
    // Rappels actifs : on vérifie que ce téléphone est toujours bien inscrit, et on le relie à
    // l'inscription (une fois celle-ci envoyée) pour prévenir la personne si elle est tirée au sort.
    identiteStore
      .synchroniser()
      .catch(() => undefined)
      .finally(() => {
        rappelsStore.verifier().catch(() => undefined);
        // Résultats du calendrier pas encore transmis à l'administrateur.
        void aventStore.synchroniser();
        // Packs du jour ouverts : pour l'onglet « Packs » de l'administrateur.
        demarrerSuiviPacks();
      });
    // Cartes holographiques : le reflet suit les mouvements du téléphone.
    inclinaisonStore.demarrer();
    // Pastille « 1 » sur l'icône tant que le pack du jour n'est pas ouvert.
    demarrerPastille();
  }, []);

  // QR du point de rassemblement : page ouverte à tous, sans inscription ni installation.
  if (rassemblement) return <Rassemblement />;
  if (scene) return <SceneChoc />;
  // QR du poste de garde : suivi des accueils sécurité, sans inscription ni installation.
  // Il a sa propre page (poste-garde/), épinglable à part sans ouvrir l'appli Team Ulysse.
  if (posteGarde) {
    location.replace(`${import.meta.env.BASE_URL}poste-garde/${location.hash}`);
    return null;
  }

  // Lien d'échange ouvert dans le navigateur : l'échange se fait dans l'appli installée.
  if (navigateur && codeEchangeNavigateur) {
    return (
      <EchangeHorsAppli
        code={codeEchangeNavigateur}
        onContinuer={() => {
          history.replaceState(null, '', location.pathname);
          setCodeEchangeNavigateur(null);
        }}
      />
    );
  }
  // Premier lancement : chacun indique son prénom et son nom (l'administrateur, son code).
  if (!identite && !codeAdmin && navigateur) {
    return (
      <ToastProvider>
        <Installer onContinuer={() => setNavigateur(false)} />
      </ToastProvider>
    );
  }
  if (!identite && !codeAdmin) {
    return (
      <ToastProvider>
        <Bienvenue />
      </ToastProvider>
    );
  }
  // Nouvel inscrit : l'écran des rappels avant le premier menu.
  if (identite && etapeRappels.aAfficher()) {
    return (
      <ToastProvider>
        <EtapeRappels onFin={() => setEtapeFinie((n) => n + 1)} />
      </ToastProvider>
    );
  }

  // Puis l'inscription au tirage au sort du calendrier de l'Avent.
  if (etapeTirage.aAfficher()) {
    return (
      <ToastProvider>
        <EtapeTirage onFin={() => setEtapeFinie((n) => n + 1)} />
      </ToastProvider>
    );
  }

  return (
    <HashRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Menu />} />
            <Route path="cartes" element={<Home />} />
            <Route path="collection" element={<Collection />} />
            <Route path="classement" element={<Classement />} />
            <Route path="echange" element={<Echange />} />
            <Route path="marche" element={<Marche />} />
            <Route path="avent" element={<Advent />} />
            <Route path="avent/:jour" element={<AdventDay />} />
            <Route path="moi" element={<MesInscriptions />} />
            <Route path="admin" element={<Admin />} />
            <Route path="coalition" element={<CoalitionAdmin />} />
          </Route>
          {/* Espace Sécurité (pour l'instant : Lucas, Vincent, administrateur), avec ses onglets. */}
          <Route element={<SecuriteShell />}>
            <Route path="securite" element={<Securite />} />
            <Route path="securite/eps-recues" element={<EpsRecues />} />
            <Route path="securite/bilans" element={<BilansEvacuation />} />
            <Route path="securite/bilans/:id" element={<BilansEvacuation />} />
            <Route path="securite/:vue" element={<Securite />} />
            <Route path="securite/accueil-securite/:livret" element={<LivretAccueil />} />
            <Route path="remontees" element={<Remontees />} />
          </Route>
          <Route path="portail" element={<Portail />} />
          {/* Point de rassemblement ouvert depuis le bandeau d'évacuation (sans la barre d'onglets). */}
          <Route path="rassemblement" element={<Rassemblement />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {/* Ouverture de l'appli : le portail, pour ceux qui ont l'Espace Sécurité. */}
        <PortailAuDemarrage />
        {/* Cartes offertes par l'administrateur. */}
        <CadeauxRecus />
        {/* Ulysse qui félicite. */}
        <Bravo />
        {/* Compte à rebours avant le calendrier de l'Avent (J-7 → jour J). */}
        <CompteARebours />
      </ToastProvider>
    </HashRouter>
  );
}
