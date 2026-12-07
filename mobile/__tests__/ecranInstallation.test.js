/**
 * Écran de l'adresse de l'école (MOB-07, étape 4) : lien reçu pendant une session ignoré, domaine
 * montré, identité de la nouvelle école adoptée sans relire le serveur, textes dans les deux langues.
 */
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { decalageA } from '../../shared/dates.js';
import { adopterIdentite, identiteEcole } from '../src/ecole';
import { domaineDe, issueEnSession } from '../src/installation';
import { en, fr } from '../src/textesInstallation';

const A = 'https://a.exemple.org';

test('un lien reçu pendant une session ne change jamais d\'installation', () => {
  expect(issueEnSession('https://b.exemple.org', A)).toBe('refus');
  expect(issueEnSession('b.exemple.org/connexion', A)).toBe('refus');
  // Rien de nouveau : retour à l'application, sans message
  expect(issueEnSession('a.exemple.org', A)).toBe('retour');
  expect(issueEnSession('', A)).toBe('retour');
  expect(issueEnSession('javascript:alert(1)', A)).toBe('retour');
});

test('le domaine montré : sans https://, mais http:// reste visible', () => {
  expect(domaineDe('https://planner.exemple.org:8443')).toBe('planner.exemple.org:8443');
  expect(domaineDe('http://10.0.2.2:5000')).toBe('http://10.0.2.2:5000');
  expect(domaineDe(null)).toBe('');
});

test("l'identité vérifiée devient celle de l'application et sa copie, horloge comprise", async () => {
  const horloge = { fuseau: 'Africa/Lubumbashi', decalages: [{ depuis: '2025-10-18T00:00:00.000Z', minutes: 120 }] };
  await adopterIdentite({ nom: 'École B', nom_court: 'B', logo: null, horloge });
  expect(identiteEcole()).toMatchObject({ nom: 'École B', nom_court: 'B', produit: 'Planner' });
  expect(JSON.parse(await AsyncStorage.getItem('planner.ecole'))).toMatchObject({ nom: 'École B', nom_court: 'B' });
  expect(decalageA(new Date('2026-11-22T23:30:00Z'))).toBe(120);
});

test('sans nom court, le nom le remplace : la copie reste lisible au lancement suivant', async () => {
  await adopterIdentite({ nom: 'École C' });
  expect(identiteEcole().nom_court).toBe('École C');
});

test('les textes de l\'écran existent dans les deux langues, sans le mot « installation »', () => {
  const cles = (objet, prefixe = '') => Object.entries(objet).flatMap(([k, v]) => (typeof v === 'object' ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`])).sort();
  expect(cles(en)).toEqual(cles(fr));
  const textes = (objet) => Object.values(objet).flatMap((v) => (typeof v === 'object' ? textes(v) : [v]));
  expect(textes(fr).filter((texte) => /installation/i.test(texte))).toEqual([]);
});
