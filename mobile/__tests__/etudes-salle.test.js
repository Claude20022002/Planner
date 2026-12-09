/**
 * Salle : bâtiment et étage depuis la séance ; rien si l'info manque.
 */
import { infoSalle, libelleSalle } from '../src/etudes/salle';
import { fr } from '../src/etudes/textes';

test('info depuis séance normalisée', () => {
  const info = infoSalle({
    room: 'A101',
    building: 'Campus Nord',
    floor: 2,
    raw: { salle: { nom_salle: 'A101', batiment: 'Campus Nord', etage: 2 } },
  });
  expect(info).toEqual({ nom: 'A101', batiment: 'Campus Nord', etage: 2, campus: 'Campus Nord' });
});

test('libellé avec textes ; null si tout manque', () => {
  expect(libelleSalle({ room: '', building: '', floor: null })).toBeNull();
  expect(libelleSalle({ room: 'B12', building: 'Sud', floor: 0 }, fr.etudes.salle)).toBe(
    'B12 · Bâtiment Sud · Étage 0'
  );
  expect(libelleSalle({ nom: 'C3', batiment: '', etage: null, campus: '' })).toBe('C3');
});

test("salle brute API sans campus : nom seul si pas d'étage", () => {
  const info = infoSalle({ salle: { nom_salle: 'Lab 1', etage: null, batiment: null } });
  expect(info).toEqual({ nom: 'Lab 1', batiment: '', etage: null, campus: '' });
  expect(libelleSalle(info)).toBe('Lab 1');
});
