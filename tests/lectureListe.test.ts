import { describe, expect, it } from 'vitest';
import {
  colonnesNomPrenom,
  dictionnaire,
  lireNoms,
  type LigneOcr,
} from '../src/domain/lectureListe';

// Une ligne de tableau : [texte, x de début] (chaque mot fait 80 px de large).
const ligne = (...mots: [string, number, number?][]): LigneOcr =>
  mots.map(([texte, x, conf]) => ({ texte, x0: x, x1: x + 80, conf: conf ?? 92 }));

const entete = ligne(
  ['Société', 0],
  ['Badge', 200],
  ['Nom', 400],
  ['Prénom', 600],
  ['Arrivée', 800],
);

describe('Lecture d’une liste d’appel', () => {
  it('repère les colonnes Nom et Prénom', () => {
    const c = colonnesNomPrenom([entete])!;
    expect(c.x0).toBeGreaterThan(280);
    expect(c.x0).toBeLessThan(400);
    expect(c.x1).toBeGreaterThan(680);
    expect(c.x1).toBeLessThan(800);
    expect(c.nomAGauche).toBe(true);
  });

  it('ne garde que le nom et le prénom (pas la société ni le badge)', () => {
    const lignes = [
      entete,
      ligne(
        ['Elec', 0],
        ['Services', 90],
        ['B1056', 200],
        ['PETIT', 400],
        ['Sophie', 600],
        ['08:17', 800],
      ),
    ];
    expect(lireNoms(lignes, dictionnaire([])).map((n) => n.nom)).toEqual(['PETIT Sophie']);
  });

  it('corrige grâce aux personnes connues', () => {
    const lignes = [
      entete,
      ligne(['IMECA', 0], ['B1007', 200], ['MARTIN', 400], ['Jute', 600, 61]),
    ];
    const [n] = lireNoms(lignes, dictionnaire([{ prenom: 'Julie', nom: 'Martin' }]));
    expect(n).toMatchObject({ nom: 'MARTIN Julie', statut: 'corrige', lu: 'MARTIN JUTE' });
  });

  it('remet les accents d’une personne connue', () => {
    const lignes = [
      entete,
      ligne(['IMECA', 0], ['B1021', 200], ['MASMEJAN', 400], ['Vincent', 600]),
    ];
    const [n] = lireNoms(lignes, dictionnaire([{ prenom: 'Vincent', nom: 'Masméjan' }]));
    expect(n).toMatchObject({ nom: 'MASMÉJAN Vincent', statut: 'reconnu' });
  });

  it('corrige un prénom courant mal lu, même pour une personne inconnue', () => {
    const lignes = [entete, ligne(['IMECA', 0], ['B1098', 200], ['BLANC', 400], ['Chioé', 600])];
    expect(lireNoms(lignes, dictionnaire([]))[0]).toMatchObject({
      nom: 'BLANC Chloé',
      statut: 'corrige',
    });
  });

  it('ne confond pas un nom de famille qui est aussi un prénom (MARTIN)', () => {
    const lignes = [
      entete,
      ligne(['IMECA', 0], ['B1007', 200], ['MARTIN', 400], ['Jute', 600, 55]),
    ];
    expect(lireNoms(lignes, dictionnaire([]))[0]).toMatchObject({
      nom: 'MARTIN Jute',
      statut: 'douteux',
    });
  });

  it('signale une lecture floue', () => {
    const lignes = [
      entete,
      ligne(['IMECA', 0], ['B1028', 200], ['NGUYEN', 400], ['Tru', 600, 48], ['Lan', 690, 70]),
    ];
    expect(lireNoms(lignes, dictionnaire([]))[0].statut).toBe('douteux');
  });

  it('lit une liste sans en-tête (NOM Prénom) et ignore numéros et heures', () => {
    const lignes = [
      ligne(['1.', 0], ['DUPONT', 100], ['Jean', 200], ['9h26', 300]),
      ligne(['2.', 0], ['ROBIN', 100], ['Ines', 200]),
    ];
    expect(lireNoms(lignes, dictionnaire([])).map((n) => n.nom)).toEqual([
      'DUPONT Jean',
      'ROBIN Inès',
    ]);
  });

  it('ne choisit pas entre deux personnes connues également possibles', () => {
    const lignes = [entete, ligne(['IMECA', 0], ['B1', 200], ['MARTIN', 400], ['Jul', 600, 50])];
    const dico = dictionnaire([
      { prenom: 'Julie', nom: 'Martin' },
      { prenom: 'Jules', nom: 'Martin' },
    ]);
    expect(lireNoms(lignes, dico)[0].statut).toBe('douteux');
  });
});
