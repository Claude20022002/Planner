// Rôle : l'envoi de l'énoncé d'un devoir finit quand l'écran se ferme ; « Arrêter » et la fin de la session l'arrêtent ; la copie locale part à la fin.
import React from 'react';
import { act, create } from 'react-test-renderer';

const mockDisque = new Set();
jest.mock('expo-file-system', () => {
  class File {
    constructor(uri) { this.uri = uri; }
    get exists() { return mockDisque.has(this.uri); }
    delete() { mockDisque.delete(this.uri); }
  }
  return { File, Directory: class {}, Paths: { cache: { uri: 'file:///cache' } } };
});
const mockDocument = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (...a) => mockDocument(...a) }));
jest.mock('../src/config', () => ({ ADRESSE_PROPOSEE: '', apiPlanner: () => 'https://ecole.exemple/api', configurationSure: () => true, origine: () => 'https://ecole.exemple' }));
jest.mock('../src/auth/stockage', () => ({
  effacerJetons: jest.fn(async () => {}), enregistrerJetons: jest.fn(async () => {}), lireJetons: jest.fn(async () => null),
  lireIdentifiantInstallation: jest.fn(async () => 'essai'), oublierIdentifiantInstallation: jest.fn(async () => {}),
}));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn(async () => 'octets') }));

const { definirJetons, definirSurSessionPerdue, planner } = require('../src/api/client');
const useEnvoiEnonce = require('../src/enseignant/devoirs/useEnvoiEnonce').default;

global.IS_REACT_ACT_ENVIRONMENT = true;
const COPIE = 'file:///cache/DocumentPicker/a.pdf';
const la = () => mockDisque.has(COPIE);

// Un envoi natif retenu : le test dit quand le serveur répond
let envois;
class FauxXhr {
  constructor() { this.upload = { addEventListener: () => {} }; this.arrets = 0; envois.push(this); }
  open() {}
  setRequestHeader(nom, valeur) { if (nom === 'Authorization') this.jeton = valeur; }
  send() {}
  abort() { this.arrets += 1; this.onabort(); }
  repondre(status) { this.status = status; this.responseText = status < 300 ? '{"nom":"a.pdf"}' : '{"message":"Refus"}'; this.onload(); }
}
const tours = () => act(async () => { for (let i = 0; i < 10; i += 1) await Promise.resolve(); });

/** Un écran ouvert dont l'énoncé est en train de monter ; `fin` : ce que l'envoi a rendu. */
const enCours = async () => {
  const vue = {};
  const Sonde = () => { vue.rendu = useEnvoiEnonce(); return null; };
  let arbre;
  await act(async () => { arbre = create(<Sonde />); });
  vue.fermer = () => act(async () => arbre.unmount());
  let fichier;
  await act(async () => { fichier = await vue.rendu.choisir(); });
  await act(async () => { vue.fin = vue.rendu.envoyer(77, fichier).then(() => 'arrivé', (e) => e.name === 'AbortError' ? 'arrêté' : e.statut); });
  await tours();
  expect(envois).toHaveLength(1);
  return vue;
};

beforeEach(async () => {
  envois = [];
  global.XMLHttpRequest = FauxXhr;
  mockDisque.clear();
  mockDisque.add(COPIE);
  mockDocument.mockResolvedValue({ canceled: false, assets: [{ uri: COPIE, name: 'a.pdf', mimeType: 'application/pdf', size: 8 }] });
  await definirJetons({ acces: 'a7', renouvellement: 'r7' });
});
afterEach(() => jest.useRealTimers());

test('écran fermé : l’envoi finit, puis la copie part', async () => {
  const vue = await enCours();
  await vue.fermer();
  expect([envois[0].arrets, la()]).toEqual([0, true]);
  envois[0].repondre(200);
  expect(await vue.fin).toBe('arrivé');
  expect(la()).toBe(false);
});

test('écran fermé et envoi refusé : la copie part aussi, sans nouvel essai', async () => {
  const vue = await enCours();
  await vue.fermer();
  envois[0].repondre(503);
  expect(await vue.fin).toBe(503);
  expect([envois.length, la()]).toEqual([1, false]);
});

test('« Arrêter », proposé après dix secondes, arrête l’envoi ; la copie reste pour réessayer', async () => {
  jest.useFakeTimers();
  const vue = await enCours();
  expect(vue.rendu.arreter).toBeUndefined();
  await act(async () => { jest.advanceTimersByTime(10_000); });
  await act(async () => { vue.rendu.arreter(); });
  expect(await vue.fin).toBe('arrêté');
  expect([envois[0].arrets, la()]).toEqual([1, true]);
  expect(vue.rendu.pourcent).toBeNull();
  await vue.fermer();
  expect(la()).toBe(false);
});

test.each([['ouvert', false], ['fermé', true]])('déconnexion, écran %s : l’envoi s’arrête, et rien ne repart avec le compte suivant', async (_cas, ferme) => {
  const vue = await enCours();
  if (ferme) await vue.fermer();
  await act(async () => { await definirJetons(null); });
  expect(await vue.fin).toBe('arrêté');
  await definirJetons({ acces: 'a8', renouvellement: 'r8' });
  await tours();
  if (!ferme) await vue.fermer();
  expect(envois.map((e) => [e.jeton, e.arrets])).toEqual([['Bearer a7', 1]]);
  expect(la()).toBe(false);
});

test('session perdue : l’envoi s’arrête aussi', async () => {
  definirSurSessionPerdue(() => {});
  const vue = await enCours();
  await vue.fermer();
  global.fetch = jest.fn(async () => ({ ok: false, status: 401, text: async () => '{"code":"TOKEN_EXPIRED"}' }));
  await planner('/seances').catch(() => {});
  expect(await vue.fin).toBe('arrêté');
  expect(envois[0].arrets).toBe(1);
});

test('un envoi fini n’est plus suivi : la déconnexion ne le touche pas', async () => {
  const vue = await enCours();
  envois[0].repondre(200);
  await act(async () => { await vue.fin; });
  await definirJetons(null);
  expect(envois[0].arrets).toBe(0);
  await vue.fermer();
});
