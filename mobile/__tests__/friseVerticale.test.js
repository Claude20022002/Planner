/**
 * Frise verticale : une couleur et un libellé par nature, le mois d'ouverture,
 * aucun titre coupé. L'onglet Études suit l'ordre accepté, sans les rubriques à venir.
 */
import fs from 'fs';
import path from 'path';
import { couleurs } from '../../shared/charte/index.js';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
import { RUBRIQUES_ETUDES } from '../src/navigation/rubriques';
import { THEMES } from '../src/theme';
import { couleurDeType, couleurNature, natureDe } from '../src/etudes/couleursFrise';
import { elementsFrise } from '../src/etudes/friseAnnee';
import { libelleTronque, moisDOuverture, poserFriseVerticale } from '../src/etudes/poseFrise';
import { fr } from '../src/etudes/textes';

const ANNEE = { date_debut: '2026-09-01', date_fin: '2027-07-15', libelle: '2026-2027' };
const TITRE_LONG = 'Semestre international de spécialisation, promotion complète';

const calendrier = (libelle = 'Semestre 1') => ({
  annee: ANNEE,
  periodes: [{ id: 9, code: 'S1', libelle, date_debut: '2026-09-01', date_fin: '2027-01-31' }],
  vacances: [{ id: 1, titre: 'Congé', type: 'vacances', date_debut: '2026-10-25', date_fin: '2026-11-02' }],
  feries: [{ id: 4, titre: 'Fête', type: 'ferie', date_debut: '2026-11-18', date_fin: '2026-11-18' }],
  periodesExamens: [{ id: 7, titre: 'Partiels', type: 'examen', date_debut: '2027-01-10', date_fin: '2027-01-24' }],
  autres: [{ id: 12, titre: 'Journée', type: 'autre', date_debut: '2026-12-02', date_fin: '2026-12-02' }],
  aujourdhui: '2026-12-09',
});

test('chaque nature a sa couleur du thème et son libellé écrit', () => {
  const theme = THEMES.clair;
  expect(couleurNature('semestre', theme)).toBe(couleurs['bleu-nuit']);
  expect(couleurNature('vacances', theme)).toBe(couleurDeType('vacances'));
  expect(couleurNature('ferie', theme)).toBe(couleurDeType('ferie'));
  expect(couleurNature('examen', theme)).toBe(couleurDeType('examen'));
  expect(couleurNature('autre', theme)).toBe(couleurDeType('autre'));
  expect(couleurNature('vacances', THEMES.sombre)).toBe(couleurDeType('vacances'));
  const noms = fr.etudes.calendrier.natures;
  expect(noms).toEqual({
    semestre: 'Semestre',
    vacances: 'Vacances',
    ferie: 'Férié',
    examen: 'Examens',
    autre: 'Événement',
  });
  const liste = elementsFrise(calendrier());
  expect(liste.map(natureDe).sort()).toEqual(['aujourdhui', 'autre', 'examen', 'ferie', 'semestre', 'vacances']);
  const source = fs.readFileSync(path.join(__dirname, '../src/etudes/couleursFrise.js'), 'utf8');
  expect(source).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
});

test('l’écran s’ouvre sur le mois en cours, ou sur le premier mois hors de l’année', () => {
  const pose = poserFriseVerticale(ANNEE, elementsFrise(calendrier()));
  expect(pose.moisOuverture).toBe('2026-12');
  expect(pose.mois.find((mois) => mois.cle === '2026-12').aujourdhui).toBe(true);
  expect(moisDOuverture('2026-12-09', ANNEE.date_debut, ANNEE.date_fin)).toBe('2026-12');
  expect(moisDOuverture('2025-01-01', ANNEE.date_debut, ANNEE.date_fin)).toBe('2026-09');
  expect(poserFriseVerticale(null, []).moisOuverture).toBeNull();
});

test('aucun libellé n’est tronqué, et le semestre couvre ses mois avec son titre entier', () => {
  const pose = poserFriseVerticale(ANNEE, elementsFrise(calendrier(TITRE_LONG)));
  const semestres = pose.mois.filter((mois) => mois.semestres.length);
  expect(semestres.map((mois) => mois.cle)).toEqual(['2026-09', '2026-10', '2026-11', '2026-12', '2027-01']);
  expect(semestres.every((mois) => mois.semestres[0].titre === TITRE_LONG)).toBe(true);
  expect(libelleTronque(pose)).toBe(false);
  expect(JSON.stringify(pose)).not.toContain('…');
  const ecran = fs.readFileSync(path.join(__dirname, '../src/etudes/FriseVerticale.jsx'), 'utf8');
  const page = fs.readFileSync(path.join(__dirname, '../src/app/etudes/calendrier.jsx'), 'utf8');
  expect(ecran).not.toMatch(/numberOfLines/);
  expect(page).not.toMatch(/numberOfLines/);
  expect(pose.mois.find((mois) => mois.cle === '2026-10').lignes.map((ligne) => ligne.titre)).toEqual(['Congé']);
  expect(pose.mois.find((mois) => mois.cle === '2026-11').lignes.map((ligne) => ligne.nature)).toEqual(['ferie']);
});

test('groupe Études : Mes cours, Mes projets (lot 13m), Mes absences, Mes examens, Calendrier, Mes documents (chef, 13 déc.), sans les rubriques à venir', () => {
  expect(RUBRIQUES_ETUDES.map((r) => r.cle)).toEqual(['cours', 'projets', 'absences', 'examens', 'calendrier', 'documents']);
});
