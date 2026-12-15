import { describe, expect, it } from 'vitest';
import { ETAPES_SCENE, etapeScene, idSceneDe, lienScene } from '../src/domain/sceneChoc';

describe('scène choc', () => {
  it('a 6 étapes numérotées dans l’ordre, avec des identifiants uniques', () => {
    expect(ETAPES_SCENE.map((e) => e.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(new Set(ETAPES_SCENE.map((e) => e.id)).size).toBe(6);
    for (const e of ETAPES_SCENE) expect(e.gestes.length).toBeGreaterThanOrEqual(3);
  });

  it('retrouve l’étape à partir du lien du QR', () => {
    const lien = lienScene('https://exemple.fr/', 'respiration');
    expect(idSceneDe(new URL(lien).hash)).toBe('respiration');
    expect(etapeScene('respiration')?.n).toBe(3);
    expect(idSceneDe('#/scene/sst')).toBe('sst');
    expect(idSceneDe('#/scene')).toBeNull();
    expect(etapeScene('inconnue')).toBeNull();
  });
});
