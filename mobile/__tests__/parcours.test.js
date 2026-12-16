// Rôle : la ligne du Compte ne montre que le nom de la filière (sinon le code) et l'année, jamais un objet (lot 13u).
import { ligneParcours } from '../src/compte/parcours';

test('le nom, sinon le code, puis le niveau en « 4e année »', () => {
  expect(ligneParcours({ code: 'GI', nom: 'Génie informatique' }, '4ème année')).toBe('Génie informatique, 4e année');
  expect(ligneParcours({ code: 'INFO' }, '4A')).toBe('INFO, 4e année');
  expect(ligneParcours('INFO', '4')).toBe('INFO, 4e année');
  expect(ligneParcours({ nom: 'Info' }, '1ère année Prépa')).toBe('Info, 1re année Prépa');
  expect(ligneParcours({ nom: 'Info' }, 'Master')).toBe('Info, Master');
});

test('rien qui ne soit pas du texte : pas de [object Object]', () => {
  expect(ligneParcours(null, '4ème année')).toBe('4e année');
  expect(ligneParcours({}, '4ème')).toBe('4e année');
  expect(ligneParcours({ nom: { code: 'x' }, code: 3 }, '4ème année')).toBe('4e année');
  expect(ligneParcours(3, { annee: 4 })).toBe('');
  expect(ligneParcours(null, null)).toBe('');
});
