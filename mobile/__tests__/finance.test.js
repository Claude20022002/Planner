// Rôle : la tuile Finance ouvre /finance, avec son logo et les trois lignes annoncées (chef, 16 déc.).
import fs from 'fs';
import path from 'path';
import { RUBRIQUES_ETUDES } from '../src/navigation/rubriques';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const i18n = require('../src/i18n').default;
const ecran = fs.readFileSync(path.join(__dirname, '..', 'src', 'app', 'finance.jsx'), 'utf8');

test('la tuile suit Documents et ouvre un écran qui existe', () => {
  const cles = RUBRIQUES_ETUDES.map((r) => r.cle);
  expect(cles.indexOf('finance')).toBe(cles.indexOf('documents') + 1);
  expect(RUBRIQUES_ETUDES.find((r) => r.cle === 'finance')).toEqual({ cle: 'finance', chemin: '/finance' });
  expect(fs.existsSync(path.join(__dirname, '..', 'src', 'app', 'finance.jsx'))).toBe(true);
});

test('le logo est celui du module frais, et le retour est celui des autres tuiles', () => {
  expect(require('../src/navigation/logosModules').logoDe('finance').module).toBe('frais');
  expect(ecran).toMatch(/revenirVersApplications\(router\)/);
});

test.each(['fr', 'en'])('le titre, l’annonce et les trois lignes existent en %s', (langue) => {
  expect(i18n.t('app.rubriques.finance.titre', { lng: langue })).toBeTruthy();
  expect(i18n.t('app.finance.bientot', { lng: langue })).toBeTruthy();
  expect(ecran).toContain('app.finance.lignes.${cle}');
  for (const cle of ['frais', 'paiements', 'rappel']) {
    expect(i18n.t(`app.finance.lignes.${cle}`, { lng: langue })).toBeTruthy();
  }
});

test('les trois lignes françaises disent les frais, les paiements et le rappel', () => {
  expect(i18n.t('app.finance.lignes.frais', { lng: 'fr' })).toBe('Vos frais et vos échéances');
  expect(i18n.t('app.finance.lignes.paiements', { lng: 'fr' })).toBe('Vos paiements et vos reçus');
  expect(i18n.t('app.finance.lignes.rappel', { lng: 'fr' })).toBe('Un rappel avant chaque échéance');
  expect(i18n.t('app.finance.bientot', { lng: 'fr' })).toBe('Bientôt dans l’application');
  expect(i18n.t('app.applications.noms.finance', { lng: 'fr' })).toBe('Finance');
  expect(i18n.t('app.applications.noms.finance', { lng: 'en' })).toBe('Finance');
  expect(i18n.t('app.rubriques.resultats.titre', { lng: 'fr' })).toBe('Mes notes');
  expect(i18n.t('app.applications.noms.resultats', { lng: 'en' })).toBe('Grades');
});
