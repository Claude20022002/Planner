// Rôle : règles pures de MOB-24, lot A : tri des cours par prochaine séance, sections et nouveaux supports, phrases de comptage, partie visée par les anciens liens.
import { classerParSeance, compterNouveaux, listerSections, typeSupport } from '../src/cours/donneesCours';
import { direNouveaux, direSupports, textesCours } from '../src/cours/textes';
import { partieVisee } from '../src/cours/useHauteur';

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

test('les sections gardent leur ordre, sans section vide ; le groupe seulement si le cours réunit deux classes', () => {
  expect(listerSections(espaces, VU).map((s) => [s.id, s.titre, s.groupe, s.supports.length, s.nouveaux])).toEqual([[3, 'Chapitre 1', 'Promotion', 2, 1], [5, 'Série 1', 'TD 1', 1, 1]]);
  expect(listerSections(espaces.slice(0, 1), VU)[0].groupe).toBeNull();
  expect(listerSections(espaces, VU)[0].supports.map((s) => s.nouveau)).toEqual([false, true]);
  expect(listerSections(undefined, VU)).toEqual([]);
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
  expect([direSupports(fr, 1), direSupports(fr, 4, 1), direSupports(fr, 4, 2)]).toEqual(['1 support', '4 supports, dont 1 nouveau', '4 supports, dont 2 nouveaux']);
  expect([direSupports(en, 1), direSupports(en, 4, 1), direSupports(en, 4, 2)]).toEqual(['1 material', '4 materials, 1 new', '4 materials, 2 new']);
});

test.each([
  ['flux', ['supports', 'annonces'], 'supports'],
  ['flux', ['enseignant', 'annonces'], 'annonces'],
  ['supports', ['enseignant', 'supports'], 'supports'],
  ['questions', ['questions', 'supports'], 'questions'],
  ['questions', ['supports'], undefined],
  ['aPropos', ['enseignant'], 'enseignant'],
  ['inconnue', ['supports'], undefined],
  ['constructor', ['supports'], undefined],
  [undefined, ['supports'], undefined],
])('partie=%s, avec %j à l\'écran, vise %s', (demandee, affichees, attendue) => {
  expect(partieVisee(demandee, affichees)).toBe(attendue);
});
