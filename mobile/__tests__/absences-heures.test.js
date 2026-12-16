// Rôle : heures et mois des absences, et les titres de résultats sans point en trop.
import { fr, en, remplir } from '../src/etudes/textes';
import { groupesParMois, minutesSeance, syntheseHeures, texteHeures } from '../src/etudes/absences';

test('une séance fait la différence de ses heures, sinon zéro', () => {
  expect(minutesSeance('08:00', '10:30')).toBe(150);
  expect(minutesSeance('08:00:00', '09:00:00')).toBe(60);
  expect(minutesSeance('10:00', '08:00')).toBe(0);
  expect(minutesSeance('', '10:00')).toBe(0);
});

test('les heures justifiées sont celles de l’état justifiee, le reste est à part', () => {
  const compte = syntheseHeures([
    { etat: 'justifiee', heure_debut: '08:00', heure_fin: '10:00' },
    { etat: 'a_justifier', heure_debut: '14:00', heure_fin: '15:30' },
    { etat: 'en_attente', heure_debut: '', heure_fin: '' },
  ]);
  expect(compte).toEqual({ justifiees: 120, nonJustifiees: 90 });
  expect(texteHeures(150, 'fr')).toBe('2,5');
  expect(texteHeures(120, 'fr')).toBe('2');
  expect(texteHeures(90, 'en')).toBe('1.5');
});

test('les absences se groupent par mois, le plus récent d’abord', () => {
  const groupes = groupesParMois([
    { id: 1, date: '2026-11-02' },
    { id: 2, date: '2026-10-15' },
    { id: 3, date: '2026-11-20' },
    { id: 4, date: null },
  ]);
  expect(groupes.map(([cle]) => cle)).toEqual(['2026-11', '2026-10', '']);
  expect(groupes[0][1].map((ligne) => ligne.id)).toEqual([1, 3]);
});

test('le titre Mes notes et la date publiée n’ajoutent pas un point', () => {
  expect(fr.etudes.resultats.titre).toBe('Mes notes');
  expect(en.etudes.resultats.titre).toBe('My grades');
  expect(fr.etudes.resultats.releve).toBe('Relevé de notes');
  expect(en.etudes.resultats.releve).toBe('Transcript');
  expect(fr.etudes.resultats.titre.endsWith('.')).toBe(false);
  expect(en.etudes.resultats.titre.endsWith('.')).toBe(false);
  expect(fr.etudes.resultats.publieLe.endsWith('.')).toBe(false);
  expect(en.etudes.resultats.publieLe.endsWith('.')).toBe(false);
  expect(remplir(fr.etudes.resultats.publieLe, { date: 'mar. 15 déc.' })).toBe('Publié le mar. 15 déc.');
  expect(remplir(fr.etudes.resultats.credits, { credits: '30' })).toBe('30 crédits');
  expect(remplir(fr.etudes.resultats.noteSur, { moyenne: '13,54' })).toBe('13,54 / 20');
  expect(fr.etudes.resultats.etats).toEqual({
    valide: 'Semestre validé',
    non_valide: 'Semestre non validé',
    ajourne: 'Ajourné',
    incomplet: 'Notes incomplètes',
  });
  expect(fr.etudes.absences.deposer).toBe('Déposer un justificatif');
  expect(fr.etudes.absences.etats.justifiee).toBe('Absence justifiée');
  expect(fr.etudes.absences.etats.a_justifier).toBe('Non justifiée');
  expect(fr.etudes.absences.etats.en_attente).toBe('Justificatif en cours d’examen');
});
