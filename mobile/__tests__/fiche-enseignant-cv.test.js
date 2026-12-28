// Rôle : CV sur la fiche du Compte (MOB-22) : état, dépôt, retrait.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { textesFiche } from '../src/compte/ficheTextes';
import { avisFichierCv, TAILLE_MAX_CV } from '../src/compte/cvFiche';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <Vue {...props}>{children}</Vue>;
});
jest.mock('../src/ui/ErreurAnnoncee', () => {
  const { Text: Texte } = require('react-native');
  return ({ children }) => (children ? <Texte>{children}</Texte> : null);
});
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
jest.mock('../src/api/ficheCours', () => ({
  deposerMonCv: jest.fn(),
  retirerMonCv: jest.fn(),
  lireMaFiche: jest.fn(),
}));
jest.mock('../src/apercu/octets', () => ({ premiersOctets: jest.fn() }));

global.IS_REACT_ACT_ENVIRONMENT = true;

const CvCompte = require('../src/compte/CvCompte').default;
const { deposerMonCv, retirerMonCv, lireMaFiche } = require('../src/api/ficheCours');
const { premiersOctets } = require('../src/apercu/octets');
const tx = textesFiche('fr');
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const bouton = (rendu, libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle)[0];

let renduCourant;
const monter = (cv) => {
  let rendu;
  const etat = { cv };
  act(() => {
    rendu = create(<CvCompte cv={etat.cv} langue="fr" tx={tx} onCv={(suivant) => { etat.cv = suivant; rendu.update(<CvCompte cv={suivant} langue="fr" tx={tx} onCv={() => {}} />); }} />);
  });
  renduCourant = rendu;
  return { rendu, etat };
};

afterEach(() => {
  if (renduCourant) act(() => renduCourant.unmount());
  renduCourant = null;
  jest.clearAllMocks();
});

test('sans CV, l\'écran dit qu\'aucun CV n\'est déposé', () => {
  const { rendu } = monter(null);
  expect(textes(rendu).join(' ')).toMatch(/Aucun CV n’est déposé/);
  expect(bouton(rendu, 'Déposer un CV')).toBeTruthy();
  expect(bouton(rendu, 'Retirer le CV')).toBeFalsy();
});

test('un CV déposé montre la date et Retirer', async () => {
  retirerMonCv.mockResolvedValue(null);
  lireMaFiche.mockResolvedValue({ cv: null });
  const { rendu } = monter({ depose_le: '2026-12-23T07:00:00.000Z' });
  expect(textes(rendu).join(' ')).toMatch(/Déposé le/);
  await act(async () => { await bouton(rendu, 'Retirer le CV').props.onPress(); });
  expect(retirerMonCv).toHaveBeenCalled();
  expect(lireMaFiche).toHaveBeenCalled();
});

test('un PDF trop lourd est refusé avant l\'envoi', async () => {
  premiersOctets.mockResolvedValue(Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]));
  expect(await avisFichierCv({ uri: 'file:///cache/gros.pdf', octets: TAILLE_MAX_CV + 1, type: 'application/pdf', nom: 'gros.pdf' })).toBe('cvTropLourd');
  DocumentPicker.getDocumentAsync.mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///cache/gros.pdf', size: TAILLE_MAX_CV + 1, mimeType: 'application/pdf', name: 'gros.pdf' }],
  });
  const { rendu } = monter(null);
  await act(async () => { await bouton(rendu, 'Déposer un CV').props.onPress(); });
  expect(deposerMonCv).not.toHaveBeenCalled();
  expect(textes(rendu).join(' ')).toMatch(/Fichier trop volumineux/);
});
