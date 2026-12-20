/**
 * Écran de dépôt d'un justificatif (recette VSC-03a, D-2) : après une erreur d'envoi (réseau coupé, refus du
 * serveur, lecture ratée), « Envoyer le justificatif » reste actif et un seul appui relance l'envoi, avec le
 * même fichier. Un fichier qui ne peut pas partir (trop lourd, vide) garde le bouton éteint.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('@expo/vector-icons', () => ({ MaterialCommunityIcons: 'MaterialCommunityIcons' }));
jest.mock('expo-router', () => ({
  Redirect: () => null,
  useRouter: () => ({ back: jest.fn(), replace: jest.fn() }),
  useLocalSearchParams: () => ({ seances: '12,13' }),
}));
jest.mock('../src/board/Ecran', () => ({ children }) => children);
jest.mock('../../shared/fonctions.js', () => ({ JUSTIFICATIFS_ACTIFS: true }));
jest.mock('../src/stage/photo', () => ({ PhotoTropLourde: class PhotoTropLourde extends Error {} }));
jest.mock('../src/justificatifs/api', () => ({ deposer: jest.fn() }));
jest.mock('../src/justificatifs/depot', () => ({
  ChoixRefuse: class ChoixRefuse extends Error {},
  choisirPdf: jest.fn(),
  choisirPhoto: jest.fn(),
  prendrePhoto: jest.fn(),
  effacerCopie: jest.fn(),
}));

import React from 'react';
import { act, create } from 'react-test-renderer';
import DeposerSiActif from '../src/app/absences/deposer.jsx';
import { ThemeProvider } from '../src/theme';
import { deposer } from '../src/justificatifs/api';
import { choisirPdf } from '../src/justificatifs/depot';

global.IS_REACT_ACT_ENVIRONMENT = true;

const texteDe = (noeud) => (typeof noeud === 'string' ? noeud : (noeud.children ?? []).map(texteDe).join(''));
const bouton = (racine, cle) => racine.findAll((n) => typeof n.props.onPress === 'function' && texteDe(n).includes(cle))[0];
const actif = (b) => !b.props.disabled;

const ouvrir = async () => {
  let rendu;
  await act(async () => {
    rendu = create(<ThemeProvider><DeposerSiActif /></ThemeProvider>);
  });
  return rendu.root;
};
const appuyer = async (b) => {
  await act(async () => {
    await b.props.onPress();
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  deposer.mockReset();
  choisirPdf.mockResolvedValue({ uri: 'file:///cache/justificatif.pdf', type: 'application/pdf', octets: 55448 });
});

test('sans fichier, « Envoyer » est éteint ; avec un fichier, il s\'allume', async () => {
  const racine = await ouvrir();
  expect(actif(bouton(racine, 'depot.envoyer'))).toBe(false);
  await appuyer(bouton(racine, 'depot.pdf'));
  expect(actif(bouton(racine, 'depot.envoyer'))).toBe(true);
});

test.each([
  ['réseau coupé', { statut: 0, code: 'RESEAU' }],
  ['lecture ratée', { statut: 0, code: 'LECTURE' }],
  ['refus du serveur (PDF actif)', { statut: 400, code: 'PDF_ACTIF' }],
  ['trop de dépôts', { statut: 409, code: 'TROP_DE_DEPOTS' }],
])('après une erreur (%s), « Envoyer » reste actif et un appui relance l\'envoi avec le même fichier', async (_nom, erreur) => {
  deposer.mockRejectedValueOnce(Object.assign(new Error('x'), erreur)).mockResolvedValueOnce({ id: 4 });
  const racine = await ouvrir();
  await appuyer(bouton(racine, 'depot.pdf'));
  await appuyer(bouton(racine, 'depot.envoyer'));

  expect(deposer).toHaveBeenCalledTimes(1);
  expect(racine.findAll((n) => n.props.accessibilityRole === 'alert')).not.toHaveLength(0);
  expect(actif(bouton(racine, 'depot.envoyer'))).toBe(true);

  await appuyer(bouton(racine, 'depot.envoyer'));
  expect(deposer).toHaveBeenCalledTimes(2);
  expect(deposer.mock.calls[1][1]).toMatchObject({ uri: 'file:///cache/justificatif.pdf', octets: 55448 });
});

test('un fichier trop lourd garde « Envoyer » éteint : ce n\'est pas une erreur d\'envoi', async () => {
  choisirPdf.mockResolvedValue({ uri: 'file:///cache/gros.pdf', type: 'application/pdf', octets: 6 * 1024 * 1024 });
  const racine = await ouvrir();
  await appuyer(bouton(racine, 'depot.pdf'));
  expect(actif(bouton(racine, 'depot.envoyer'))).toBe(false);
  expect(deposer).not.toHaveBeenCalled();
});
