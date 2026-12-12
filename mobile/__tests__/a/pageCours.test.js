/**
 * Page d'un cours de la version A (src/a/pageCours.js ; décision de Whissy du 12 déc. : un cours
 * ouvre toujours sa page) : paramètre de l'adresse, classe du cours, séances à venir. Données
 * fictives.
 */
import { classeDuCours, lireParametre, parametreDuCours, seancesDuCours } from '../../src/a/pageCours';

const classes = [
  { id_cours: 4, id_groupe: 2, code_cours: 'ALG1', nom_cours: 'Algèbre 1' },
  { id_cours: 7, id_groupe: 2, code_cours: 'ANG', nom_cours: 'Anglais général' },
];

test('l’adresse donne une classe (lien de notification) ou un code de cours', () => {
  expect(lireParametre('4-2')).toEqual({ idCours: 4, idGroupe: 2, code: null });
  expect(lireParametre('ESSAI-SSI')).toEqual({ idCours: null, idGroupe: null, code: 'ESSAI-SSI' });
  expect(lireParametre(undefined)).toEqual({ idCours: null, idGroupe: null, code: null });
});

test('Mes cours ouvre la classe si le cours en a une, sinon son code', () => {
  expect(parametreDuCours({ classe: '4-2', code: 'ALG1' })).toBe('4-2');
  expect(parametreDuCours({ classe: null, code: 'ML' })).toBe('ML');
});

test('la classe du cours se retrouve par la classe ou par le code', () => {
  expect(classeDuCours(classes, lireParametre('7-2')).code_cours).toBe('ANG');
  expect(classeDuCours(classes, lireParametre('ALG1')).id_cours).toBe(4);
  expect(classeDuCours(classes, lireParametre('ML'))).toBeNull();
});

test('séances à venir du cours seulement, de la plus proche, finies écartées', () => {
  const maintenant = new Date(2026, 11, 15, 12, 0);
  const s = (id, code, jour, heure) => ({ id, courseCode: code, start: new Date(2026, 11, jour, heure), end: new Date(2026, 11, jour, heure + 1, 45) });
  const seances = [s(1, 'ML', 16, 13), s(2, 'ML', 15, 9), s(3, 'NOSQL', 16, 9), s(4, 'ML', 15, 13)];
  expect(seancesDuCours(seances, 'ML', maintenant).map((x) => x.id)).toEqual([4, 1]);
  expect(seancesDuCours(seances, 'ML', maintenant, 1).map((x) => x.id)).toEqual([4]);
});
