/**
 * Textes Études : clés françaises et anglaises alignées.
 */
import { fr, en } from '../src/etudes/textes';

const cles = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? cles(v, prefix + k + '.') : [prefix + k]
  );

test('mêmes clés en fr et en', () => {
  expect(cles(en.etudes).sort()).toEqual(cles(fr.etudes).sort());
});

test('sections attendues présentes', () => {
  for (const langue of [fr, en]) {
    expect(langue.etudes.absences.titre).toBeTruthy();
    expect(langue.etudes.examens.titre).toBeTruthy();
    expect(langue.etudes.calendrier.titre).toBeTruthy();
    expect(langue.etudes.salle.etageN).toContain('{{n}}');
  }
});
