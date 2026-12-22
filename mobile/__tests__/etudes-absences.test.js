/**
 * La liste du serveur est mise en forme pour les diagrammes.
 * Le téléphone ne croise plus les présences et ne calcule plus de taux.
 */
import { mettreEnForme } from '../src/etudes/absences';
import { diagrammesDepuisResume } from '../src/etudes/diagrammesAbsences';

const ligne = (id, cours, date, reste = {}) => ({
  id_affectation: id,
  date,
  cours,
  etat: 'a_justifier',
  peut_deposer: true,
  ...reste,
});

test('la liste du serveur devient des comptes par cours, sans taux', () => {
  const resume = mettreEnForme([
    ligne(1, 'Algo', '2026-11-10'),
    ligne(2, 'Algo', '2026-11-12'),
    ligne(3, 'Bases', '2026-12-01', { etat: 'refusee', motif_refus: 'Pièce incomplète' }),
  ]);
  expect(resume.totalAbsences).toBe(3);
  expect(resume.taux).toBeUndefined();
  expect(resume.parCours.find((cours) => cours.nom === 'Algo').nombre).toBe(2);
  expect(resume.absences[2].motif_refus).toBe('Pièce incomplète');
  expect(resume.absences[0].motif_refus).toBe('');
  const figures = diagrammesDepuisResume(resume);
  expect(figures.chiffre).toBeNull();
  expect(figures.matieres.map((m) => m.nom)).toEqual(['Algo', 'Bases']);
  expect(JSON.stringify(figures)).not.toMatch(/Pièce|motif/);
});

test('une absence qui n’est pas refusée ne garde pas le motif dans la forme affichée', () => {
  const resume = mettreEnForme([
    ligne(4, 'Algo', '2026-12-02', { etat: 'en_attente', motif_refus: 'ne doit pas sortir', peut_deposer: false }),
  ]);
  expect(resume.absences[0].motif_refus).toBe('');
  expect(resume.absences[0].peut_deposer).toBe(false);
  expect(resume.absences[0].date).toBe('2026-12-02');
});
