// Rôle : brouillon par l'IA du serveur (MOB-23 lot 5) : disponibilité, sujet, support d'une classe et fichier envoyés tels quels, attente arrêtée.
import { AttenteArretee, attendreGeneration, disponibilite, lancerSurSujet } from '../src/enseignant/quiz/generation';
import { choisirFichierIa, lancerSurFichier, lancerSurSupport, supportAccepte, supportsLisibles } from '../src/enseignant/quiz/sourcesFichier';

jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi, planner: jest.fn(), entetesAuthentifies: () => ({ Authorization: 'Bearer jeton', 'X-Client': 'mobile' }), renouvelerJetons: jest.fn(async () => true) };
});
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://ecole.test/api', configurationSure: () => true }));
jest.mock('../src/api/donnees', () => ({ lienSupport: jest.fn(async () => 'https://stockage.test/support.pdf') }));
jest.mock('../src/justificatifs/lecture', () => ({ lireFichierLocal: jest.fn(async (uri) => ({ lu: uri })) }));
jest.mock('expo-document-picker', () => ({ getDocumentAsync: jest.fn() }));
// La copie du support dans le cache : un faux fichier local, qu'on suit jusqu'à son effacement
const copies = {};
const fauxFichier = (nom) => {
  copies[nom] ??= { uri: `file:///cache/apercu/ecole/compte/${nom}`, size: 100, exists: true, delete: jest.fn(function effacer() { this.exists = false; }) };
  return copies[nom];
};
jest.mock('expo-file-system', () => ({ File: jest.fn((dossier, nom) => fauxFichier(nom)) }));
jest.mock('../src/apercu/dossier', () => ({ dossierApercu: () => 'apercu' }));
jest.mock('../src/documents/fichiers', () => ({
  fichierLocal: jest.fn((doc) => fauxFichier(`${doc.id}-${doc.file_size}.pdf`)),
  telecharger: jest.fn(),
}));

const { planner, renouvelerJetons } = require('../src/api/client');
const { lireFichierLocal } = require('../src/justificatifs/lecture');
const DocumentPicker = require('expo-document-picker');
const { telecharger, fichierLocal } = require('../src/documents/fichiers');
const { lienSupport } = require('../src/api/donnees');

const PDF = 'application/pdf';
const reponse = (status, corps) => ({ status, ok: status >= 200 && status < 300, json: async () => corps });

beforeEach(() => {
  planner.mockReset();
  global.fetch = jest.fn();
});

test('IA non configurée ou sans appel restant : pas de génération', () => {
  expect(disponibilite(null)).toEqual({ possible: false, raison: 'configuration' });
  expect(disponibilite({ texte: true, restantes: { quiz: 0 } })).toEqual({ possible: false, raison: 'quota' });
  expect(disponibilite({ texte: true, restantes: { quiz: 4 }, nombre_max: 30 })).toEqual({ possible: true, restantes: 4, nombreMax: 30 });
});

test('le sujet part dans l’adresse de la route du serveur, sans corps', async () => {
  planner.mockResolvedValueOnce({ id_questionnaire: 8, generation: { statut: 'en_cours' } });
  await lancerSurSujet({ sujet: '  Les lois de Newton ', nombre: 5, difficulte: 'decouverte', langue: 'en-GB' });
  const [chemin, options] = planner.mock.calls[0];
  expect(options).toEqual({ method: 'POST' });
  const p = new URLSearchParams(chemin.split('?')[1]);
  expect(chemin.startsWith('/studio-quiz/ia/generations?')).toBe(true);
  expect(Object.fromEntries(p)).toEqual({ sujet: 'Les lois de Newton', nombre: '5', difficulte: 'decouverte', langue: 'en' });
  await expect(lancerSurSujet({ sujet: 'ab' })).rejects.toMatchObject({ code: 'SUJET_INVALIDE' });
  expect(planner).toHaveBeenCalledTimes(1);
});

test('un fichier du téléphone part tel quel, avec son type, et le jeton est renouvelé une fois', async () => {
  global.fetch.mockResolvedValueOnce(reponse(401, {})).mockResolvedValueOnce(reponse(202, { id_questionnaire: 11 }));
  const r = await lancerSurFichier({ uri: 'file:///cours.pdf', type: PDF, nom: 'cours.pdf', octets: 1000 }, { nombre: 10, langue: 'fr' });
  expect(r).toEqual({ id_questionnaire: 11 });
  expect(renouvelerJetons).toHaveBeenCalledTimes(1);
  const [url, options] = global.fetch.mock.calls[1];
  expect(url.startsWith('https://ecole.test/api/studio-quiz/ia/generations?')).toBe(true);
  expect(new URLSearchParams(url.split('?')[1]).get('nom')).toBe('cours.pdf');
  expect(options).toMatchObject({ method: 'POST', body: { lu: 'file:///cours.pdf' } });
  expect(options.headers).toMatchObject({ 'Content-Type': PDF, Authorization: 'Bearer jeton' });
});

test('type refusé, fichier trop lourd, refus du serveur', async () => {
  await expect(lancerSurFichier({ uri: 'x', type: 'image/png', octets: 1 })).rejects.toMatchObject({ statut: 415 });
  await expect(lancerSurFichier({ uri: 'x', type: PDF, octets: 21 * 1024 * 1024 })).rejects.toMatchObject({ statut: 413 });
  global.fetch.mockResolvedValueOnce(reponse(429, { message: 'Limite atteinte' }));
  await expect(lancerSurFichier({ uri: 'x', type: PDF, octets: 1 })).rejects.toMatchObject({ statut: 429, message: 'Limite atteinte' });
});

test('un support de classe : seuls PDF, Word et PowerPoint', () => {
  const espace = {
    sections: [
      { titre: 'Cours', supports: [{ id_support: 1, titre: 'Chapitre 1', type: 'fichier', type_mime: PDF, taille: 100 }, { id_support: 2, titre: 'Site', type: 'lien' }] },
      { titre: 'TP', supports: [{ id_support: 3, titre: 'Photo', type: 'fichier', type_mime: 'image/png' }] },
    ],
  };
  expect(supportsLisibles(espace)).toEqual([{ id_support: 1, titre: 'Chapitre 1', type: 'fichier', type_mime: PDF, taille: 100, section: 'Cours' }]);
  expect(supportAccepte({ type: 'lien' })).toBe(false);
});

const SUPPORT = { id_support: 1, titre: 'Chapitre 1', type: 'fichier', type_mime: PDF, taille: 100 };

test('un support est d’abord téléchargé dans le cache : la copie locale part, puis elle est effacée', async () => {
  // Le moteur de téléchargement appelle le lien signé, puis rend la copie locale
  telecharger.mockImplementationOnce((doc, obtenirUrl) => ({ promesse: obtenirUrl().then(() => fichierLocal(doc)) }));
  global.fetch.mockResolvedValueOnce(reponse(202, { id_questionnaire: 12 }));
  expect(await lancerSurSupport(SUPPORT, { nombre: 10 })).toEqual({ id_questionnaire: 12 });
  expect(lienSupport).toHaveBeenCalledWith(1);
  const [doc] = telecharger.mock.calls[0];
  expect(doc).toMatchObject({ id: 'ia-support-1', file_size: 100, mime_type: PDF });
  expect(doc.dossier()).toBe('apercu');
  const [uri] = lireFichierLocal.mock.calls.at(-1);
  expect(uri.startsWith('file://')).toBe(true);
  expect(uri).not.toMatch(/^https?:/);
  expect(fichierLocal(doc).exists).toBe(false);
  expect(fichierLocal(doc).delete).toHaveBeenCalled();
});

test('la copie du support est effacée même si l’envoi échoue', async () => {
  for (const nom of Object.keys(copies)) delete copies[nom];
  telecharger.mockImplementationOnce((doc) => ({ promesse: Promise.resolve(fichierLocal(doc)) }));
  global.fetch.mockResolvedValueOnce(reponse(502, { message: 'Support illisible' }));
  await expect(lancerSurSupport(SUPPORT, {})).rejects.toMatchObject({ statut: 502 });
  expect(copies['ia-support-1-100.pdf'].exists).toBe(false);
  // Un téléchargement coupé : le morceau .part et sa fiche partent aussi
  telecharger.mockImplementationOnce(() => ({ promesse: Promise.reject(new Error('statut 403')) }));
  await expect(lancerSurSupport(SUPPORT, {})).rejects.toThrow('statut 403');
  expect(copies['ia-support-1.part'].delete).toHaveBeenCalled();
  expect(copies['ia-support-1.reprise.json'].delete).toHaveBeenCalled();
});

test('choisir un fichier : renoncer rend null', async () => {
  DocumentPicker.getDocumentAsync.mockResolvedValueOnce({ canceled: true });
  expect(await choisirFichierIa()).toBeNull();
  DocumentPicker.getDocumentAsync.mockResolvedValueOnce({ canceled: false, assets: [{ uri: 'file:///a.pdf', name: 'a.pdf', mimeType: PDF, size: 5 }] });
  expect(await choisirFichierIa()).toEqual({ uri: 'file:///a.pdf', nom: 'a.pdf', type: PDF, octets: 5 });
});

test('l’attente s’arrête à la fin, à l’erreur, au départ de l’écran et après le délai', async () => {
  const attendre = jest.fn(async () => {});
  const fini = jest.fn().mockResolvedValueOnce({ generation: { statut: 'en_cours' } }).mockResolvedValueOnce({ generation: null, id_questionnaire: 8 });
  expect(await attendreGeneration(8, { lire: fini, attendre })).toEqual({ generation: null, id_questionnaire: 8 });
  expect(attendre).toHaveBeenCalledTimes(1);

  const erreur = jest.fn(async () => ({ generation: { statut: 'erreur', erreur: 'Support illisible' } }));
  await expect(attendreGeneration(8, { lire: erreur, attendre })).rejects.toMatchObject({ statut: 502, message: 'Support illisible' });

  const arret = new AbortController();
  arret.abort();
  await expect(attendreGeneration(8, { lire: fini, attendre, signal: arret.signal })).rejects.toBeInstanceOf(AttenteArretee);

  const toujours = jest.fn(async () => ({ generation: { statut: 'en_cours' } }));
  await expect(attendreGeneration(8, { lire: toujours, attendre, intervalle: 3000, max: 1000 })).rejects.toMatchObject({ raison: 'delai' });
});
