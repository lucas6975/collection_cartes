// Sirène d'évacuation jouée par l'appli (pas de fichier son) : le son d'évacuation français,
// deux tons alternés 554 Hz (100 ms) / 440 Hz (400 ms), comme les alarmes incendie des bâtiments.
// Les navigateurs n'autorisent le son qu'après un toucher : si la lecture est bloquée, elle
// démarre au premier toucher sur l'écran.

let ctx: AudioContext | null = null;
let gain: GainNode | null = null;
let osc: OscillatorNode | null = null;
let boucle: number | undefined;
let arret: number | undefined;
let enAttente: (() => void) | null = null;

const DUREE_MAX = 3 * 60_000; // la sirène s'arrête seule au bout de 3 minutes

function programmer() {
  if (!ctx || !osc) return;
  // Programme une seconde de motif d'avance, en boucle.
  const t0 = ctx.currentTime;
  for (let i = 0; i < 4; i++) {
    const t = t0 + i * 0.5;
    osc.frequency.setValueAtTime(554, t);
    osc.frequency.setValueAtTime(440, t + 0.1);
  }
}

function demarrerAudio(): boolean {
  try {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!osc) {
      gain = ctx.createGain();
      gain.gain.value = 0.35;
      gain.connect(ctx.destination);
      osc = ctx.createOscillator();
      osc.type = 'square';
      osc.connect(gain);
      osc.start();
      programmer();
      boucle = window.setInterval(programmer, 2000);
      arret = window.setTimeout(arreterSirene, DUREE_MAX);
    }
    return ctx.state === 'running';
  } catch {
    return false;
  }
}

/** Lance la sirène ; renvoie faux si le téléphone attend un toucher pour autoriser le son. */
export function lancerSirene(): boolean {
  if (demarrerAudio()) return true;
  if (!enAttente) {
    enAttente = () => {
      document.removeEventListener('pointerdown', enAttente!);
      enAttente = null;
      demarrerAudio();
    };
    document.addEventListener('pointerdown', enAttente, { once: true });
  }
  return false;
}

export function arreterSirene() {
  window.clearInterval(boucle);
  window.clearTimeout(arret);
  if (enAttente) document.removeEventListener('pointerdown', enAttente);
  enAttente = null;
  try {
    osc?.stop();
  } catch {
    /* déjà arrêtée */
  }
  osc?.disconnect();
  gain?.disconnect();
  osc = null;
  gain = null;
}

export const sireneActive = () => osc !== null;
