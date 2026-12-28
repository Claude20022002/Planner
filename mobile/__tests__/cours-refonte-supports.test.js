// Rôle : règles pures de « Mes cours » (MOB-24, COU-16) : tri des cours par prochaine séance, nouveaux supports, phrases de comptage.
import { classerParSeance, compterNouveaux, typeSupport } from '../src/cours/donneesCours';
import { direAFaire, direNouveaux, textesCours } from '../src/cours/textes';

const VU = '2026-12-20T10:00:00Z';
const support = (id, jour) => ({ id_support: id, type: 'document', titre: `Support ${id}`, createdAt: `2026-12-${jour}T10:00:00Z` });
const espaces = [
  { classe: { id_groupe: 1, nom_groupe: 'Promotion' }, sections: [{ id_section: 2, titre: 'Vide', supports: [] }, { id_section: 3, titre: 'Chapitre 1', supports: [support(1, 10), support(2, 22)] }] },
  { classe: { id_groupe: 4, nom_groupe: 'TD 1' }, sections: [{ id_section: 5, titre: 'Série 1', supports: [support(3, 23)] }] },
];

test('les cours vont par prochaine séance ; sans séance, ou avec une date passée, à part et dans l\'ordre reçu', () => {
  const cours = (id, date, heure_debut) => ({ id_cours: id, prochaine_seance: date ? { date, heure_debut } : null });
  const { avec, sans } = classerParSeance([cours(1), cours(2, '2026-12-29', '08:30'), cours(3, '2026-12-28', '14:00'), cours(4, '2026-12-28', '08:30'), cours(5, '2026-12-25', '08:30')], '2026-12-26');
  expect(avec.map((c) => c.id_cours)).toEqual([4, 3, 2]);
  expect(sans.map((c) => c.id_cours)).toEqual([1, 5]);
  expect(classerParSeance(undefined, '2026-12-26')).toEqual({ avec: [], sans: [] });
});

test('jamais venu : rien n\'est nouveau', () => {
  expect(compterNouveaux(espaces, VU)).toBe(2);
  expect(compterNouveaux(espaces, undefined)).toBe(0);
  expect(compterNouveaux([], VU)).toBe(0);
});

test('documents, liens et vidéos gardent leur icône', () => {
  expect([
    { type: 'document', type_mime: 'application/pdf' }, { type: 'lien', url: 'https://exemple.test/' },
    { type: 'lien', url: 'https://youtu.be/fictif' }, { type: 'document', type_mime: 'video/mp4' },
  ].map(typeSupport)).toEqual(['documents', 'liens', 'videos', 'videos']);
});

test('les nombres s\'écrivent au singulier et au pluriel ; zéro ne s\'écrit pas', () => {
  const [fr, en] = [textesCours('fr'), textesCours('en')];
  expect([0, 1, 3].map((n) => direNouveaux(fr, n))).toEqual(['', '1 nouveau support', '3 nouveaux supports']);
  expect([0, 1, 3].map((n) => direNouveaux(en, n))).toEqual(['', '1 new material', '3 new materials']);
});

test('la ligne « À faire » dit le nombre à rendre et combien sont en retard', () => {
  const dire = (langue) => [[0, 0], [1, 0], [1, 1], [3, 0], [3, 1]].map(([nombre, nombreEnRetard]) => direAFaire(textesCours(langue), { nombre, nombreEnRetard }));
  expect(dire('fr')).toEqual(['Aucun devoir à rendre', '1 devoir à rendre', '1 devoir à rendre, en retard', '3 devoirs à rendre', '3 devoirs à rendre, dont 1 en retard']);
  expect(dire('en')).toEqual(['No assignment to hand in', '1 assignment to hand in', '1 assignment to hand in, late', '3 assignments to hand in', '3 assignments to hand in, 1 late']);
});
