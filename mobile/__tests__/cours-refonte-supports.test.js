// Rôle : classement des supports par type et résumé des supports visibles d’un cours.
import { rangerSupports, resumerSupports } from '../src/cours/donneesCours';
import { textesCours } from '../src/cours/textes';

const auteur = { nom: 'Rami', prenom: 'Samir' };
const supports = [
  { id_support: 1, type: 'document', titre: 'Notes fictives', type_mime: 'application/pdf', auteur },
  { id_support: 2, type: 'lien', titre: 'Exercices fictifs', url: 'https://exemple.test/', auteur },
  { id_support: 3, type: 'lien', titre: 'Tutoriel fictif', url: 'https://youtu.be/fictif' },
  { id_support: 4, type: 'document', titre: 'Démonstration fictive', type_mime: 'video/mp4' },
];
const espaces = [
  { classe: { id_groupe: 1 }, sections: [{ id_section: 2, supports: [] }] },
  { classe: { id_groupe: 3 }, sections: [{ id_section: 4, supports }] },
];

test('les documents, liens et vidéos gardent leur classe, sans groupe ni section vide', () => {
  const groupes = rangerSupports(espaces);
  expect(groupes.map((g) => g.type)).toEqual(['documents', 'liens', 'videos']);
  for (const groupe of groupes) {
    expect(groupe.espaces.map((e) => e.classe.id_groupe)).toEqual([3]);
    expect(groupe.espaces[0].sections.map((s) => s.id_section)).toEqual([4]);
  }
  expect(groupes.map((g) => g.espaces[0].sections[0].supports.map((s) => s.id_support))).toEqual([[1], [2], [3, 4]]);
  expect(rangerSupports(espaces.slice(0, 1))).toEqual([]);
});

test('le résumé compte les supports et donne une seule fois chaque auteur connu', () => {
  const resume = resumerSupports({ espaces });
  expect(resume).toEqual({ nombre: 4, auteurs: ['Samir Rami'] });
  expect(textesCours('fr').resume(resume)).toBe('4 supports · Samir Rami');
  expect(textesCours('en').resume(resume)).toBe('4 materials · Samir Rami');
  expect(resumerSupports({})).toEqual({ nombre: 0, auteurs: [] });
});

test.each([
  [0, [], '0 support', '0 materials'],
  [1, ['Samir Rami'], '1 support · Samir Rami', '1 material · Samir Rami'],
  [3, ['Samir Rami', 'Nora Salem'], '3 supports · Samir Rami et Nora Salem', '3 materials · Samir Rami and Nora Salem'],
  [3, ['Samir Rami', 'Nora Salem', 'Lina Karim'], '3 supports · Samir Rami et 2 autres', '3 materials · Samir Rami and 2 others'],
])('le résumé de %i support(s) avec les auteurs %j en français et en anglais', (nombre, auteurs, fr, en) => {
  expect(textesCours('fr').resume({ nombre, auteurs })).toBe(fr);
  expect(textesCours('en').resume({ nombre, auteurs })).toBe(en);
});
