/**
 * Textes Études : clés françaises et anglaises alignées.
 */
import { fr, en, remplir, textesEtudes } from '../src/etudes/textes';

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
    expect(langue.etudes.absences.depuis).toContain('{{date}}');
    expect(langue.etudes.examens.titre).toBeTruthy();
    expect(langue.etudes.calendrier.titre).toBeTruthy();
    expect(langue.etudes.salle.etageN).toContain('{{n}}');
  }
});

test('les écrans vides des notes, des absences et des examens disent pourquoi', () => {
  expect(fr.etudes.resultats.vide).toMatch(/apparaîtront ici/);
  expect(fr.etudes.absences.vide).toMatch(/apparaîtra ici/);
  expect(fr.etudes.examens.vide).toMatch(/apparaîtront ici/);
  expect(fr.etudes.resultats.horsLigne).toMatch(/^Pas de connexion/);
  expect(en.etudes.resultats.titre).toBe('My grades');
  expect(en.etudes.absences.etats.justifiee).toBe('Excused');
  expect(en.etudes.absences.etats.en_attente).toBe('Under review');
});

test('textesEtudes et remplir', () => {
  expect(textesEtudes('en').absences.titre).toBe(en.etudes.absences.titre);
  expect(textesEtudes('fr-FR').absences.titre).toBe(fr.etudes.absences.titre);
  expect(remplir(fr.etudes.absences.depuis, { date: '1 déc.' })).toBe('Absences depuis le 1 déc.');
});
