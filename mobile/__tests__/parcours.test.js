// Rôle : la ligne du Compte ne montre que le nom de la filière (sinon le code) et l'année, jamais un objet (lot 13u).
import { ligneParcours } from '../src/compte/parcours';

test('le nom, sinon le code, puis l’année', () => {
  expect(ligneParcours({ code: 'INFO', nom: 'Informatique' }, '4ème année')).toBe('Informatique, 4ème année');
  expect(ligneParcours({ code: 'INFO' }, '4ème année')).toBe('INFO, 4ème année');
  expect(ligneParcours('INFO', '4ème année')).toBe('INFO, 4ème année');
});

test('rien qui ne soit pas du texte : pas de [object Object]', () => {
  expect(ligneParcours(null, '4ème année')).toBe('4ème année');
  expect(ligneParcours({}, '4ème année')).toBe('4ème année');
  expect(ligneParcours({ nom: { code: 'x' }, code: 3 }, '4ème année')).toBe('4ème année');
  expect(ligneParcours(3, { annee: 4 })).toBe('');
  expect(ligneParcours(null, null)).toBe('');
});
