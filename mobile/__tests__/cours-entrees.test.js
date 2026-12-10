// Rôle : les entrées vers « Mes cours et supports » (Q15 et § 12, point 6 de la conception cours et supports) : la rubrique d'Études ouvre la liste des cours, « Tous les supports » d'une séance ouvre l'espace du cours sur sa partie Supports.
import { RUBRIQUES_ETUDES } from '../src/navigation/rubriques';
import { routeTousSupports } from '../src/seance/donnees';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

test('la rubrique « Mes cours et supports » ouvre /cours, plus la Bibliothèque (Q15)', () => {
  expect(RUBRIQUES_ETUDES.find((r) => r.cle === 'cours')).toEqual({ cle: 'cours', chemin: '/cours' });
});

test('« Tous les supports » ouvre l\'espace du cours sur la partie Supports', () => {
  expect(routeTousSupports({ idCours: '7', idGroupe: '3' }, 'Réseaux', 'RES')).toEqual({
    pathname: '/cours/[classe]',
    params: { classe: '7-3', nom: 'Réseaux', ligne: 'RES', partie: 'supports' },
  });
});

test('sans nom ni code, l\'adresse reste valable', () => {
  expect(routeTousSupports({ idCours: '7', idGroupe: '3' }).params).toEqual({ classe: '7-3', nom: '', ligne: '', partie: 'supports' });
});
