// Rôle : Postuler (MOB-21, lot A2) : lien https, sinon e-mail, sinon rien ; une adresse qui n'est pas en https est refusée.
import { Linking } from 'react-native';
import {
  actionPostuler,
  CLE_GARDEES,
  effacerOffresGardees,
  lienHttps,
  ouvrirPostulation,
  sujetCandidature,
} from '../src/stage/postuler';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const OFFRE = {
  titre: 'Stage Data Analyst',
  entreprise: 'Atlas Analytics',
  lien_candidature: 'https://exemple.ma/stage',
  contact_email: 'stage@exemple.ma',
};

beforeEach(() => {
  jest.spyOn(Linking, 'openURL').mockResolvedValue();
});

afterEach(() => {
  Linking.openURL.mockRestore?.();
});

test('le lien https passe avant le courriel', () => {
  expect(lienHttps(OFFRE)).toBe('https://exemple.ma/stage');
  expect(actionPostuler(OFFRE)).toEqual({
    type: 'lien',
    valeur: 'https://exemple.ma/stage',
    adresse: 'https://exemple.ma/stage',
  });
});

test('sans lien https, Postuler prépare un e-mail avec le poste et l’entreprise', () => {
  const offre = { ...OFFRE, lien_candidature: '' };
  expect(sujetCandidature(offre)).toBe('Candidature : Stage Data Analyst, Atlas Analytics');
  expect(actionPostuler(offre)).toEqual({
    type: 'courriel',
    valeur: 'stage@exemple.ma',
    adresse: `mailto:stage@exemple.ma?subject=${encodeURIComponent('Candidature : Stage Data Analyst, Atlas Analytics')}`,
  });
});

test('sans lien ni courriel, il n’y a rien à ouvrir', () => {
  expect(actionPostuler({ titre: 'Stage', entreprise: 'Atlas' })).toBeNull();
  expect(actionPostuler({ lien_candidature: 'http://exemple.ma/stage' })).toBeNull();
});

test('une adresse qui n’est pas en https n’est pas ouverte', async () => {
  expect(lienHttps({ lien_candidature: 'http://exemple.ma/stage' })).toBeNull();
  expect(lienHttps({ lien_candidature: 'javascript:alert(1)' })).toBeNull();
  expect(lienHttps({ lien_candidature: 'ftp://exemple.ma/stage' })).toBeNull();
  expect(actionPostuler({ lien_candidature: 'http://exemple.ma/stage', contact_email: 'stage@exemple.ma' }).type).toBe('courriel');
  await ouvrirPostulation({ lien_candidature: 'http://exemple.ma/stage' });
  expect(Linking.openURL).not.toHaveBeenCalled();
});

test('ouvrir un lien https passe par le navigateur du téléphone', async () => {
  await ouvrirPostulation(OFFRE);
  expect(Linking.openURL).toHaveBeenCalledWith('https://exemple.ma/stage');
});

test('ouvrir un courriel passe par mailto, jamais par une vue intégrée', async () => {
  await ouvrirPostulation({ ...OFFRE, lien_candidature: null });
  expect(Linking.openURL).toHaveBeenCalledWith(
    `mailto:stage@exemple.ma?subject=${encodeURIComponent('Candidature : Stage Data Analyst, Atlas Analytics')}`,
  );
});

test('la clé locale des offres gardées s’efface', async () => {
  const AsyncStorage = require('@react-native-async-storage/async-storage');
  await AsyncStorage.setItem(CLE_GARDEES, JSON.stringify([1, 2]));
  await effacerOffresGardees();
  expect(await AsyncStorage.getItem(CLE_GARDEES)).toBeNull();
});
