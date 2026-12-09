// Point d'entrée à part pour l'appli « Poste de garde » : son propre manifeste (nom, icône,
// page de départ), pour qu'épingler ou installer cette page n'ouvre que le suivi des accueils
// sécurité, jamais l'appli Team Ulysse.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { surveillerMisesAJour } from './miseAJour';
import { PosteGarde } from './pages/PosteGarde';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PosteGarde />
  </StrictMode>,
);

// Écran allumé toute la journée : il charge tout seul chaque nouvelle version du site.
surveillerMisesAJour('poste-garde/index.html');
