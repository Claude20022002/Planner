// Rôle : rapport d'un étudiant gardé sur le téléphone du référent (MOB-23, lot 3) : téléchargé avec la session dans le dossier isolé, une version par copie, morceaux effacés à la fin, et l'effacement d'un stage qui ne touche pas les autres. Données fictives.
const mockDisque = new Map();
const mockDossier = 'cache/apercu/abcd1234/7';
jest.mock('expo-file-system', () => {
  class File {
    constructor(...parties) { this.uri = parties.map((p) => p?.uri ?? p).join('/'); }
    get name() { return this.uri.split('/').pop(); }
    get exists() { return mockDisque.has(this.uri); }
    get size() { return mockDisque.get(this.uri) ?? 0; }
    delete() { mockDisque.delete(this.uri); }
  }
  return { File, Directory: class {}, Paths: { cache: { uri: 'cache' } } };
});
jest.mock('../src/apercu/dossier', () => ({
  dossierApercu: jest.fn(() => {
    const { File } = require('expo-file-system');
    return { uri: mockDossier, list: () => [...mockDisque.keys()].map((uri) => new File(uri)) };
  }),
}));
jest.mock('../src/api/client', () => ({ entetesAuthentifies: jest.fn(), renouvelerJetons: jest.fn() }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.exemple/api' }));
jest.mock('../src/documents/fichiers', () => {
  const { File } = require('expo-file-system');
  return {
    telecharger: jest.fn(),
    // Le nom est celui du vrai moteur, vérifié plus bas
    dejaTelecharge: (doc) => {
      const f = new File(doc.dossier(), `${doc.id}-${doc.file_size ?? 0}.pdf`);
      return f.exists ? f : null;
    },
  };
});

const fs = require('fs');
const path = require('path');
const client = require('../src/api/client');
const { dossierApercu } = require('../src/apercu/dossier');
const moteur = require('../src/documents/fichiers');
const { effacerCopiesStage, remiseGardee, telechargerRemise } = require('../src/enseignant/stages/fichiers');

const poser = (...noms) => noms.forEach((n) => mockDisque.set(`${mockDossier}/${n}`, 1000));
const noms = () => [...mockDisque.keys()].map((u) => u.split('/').pop()).sort();

beforeEach(() => {
  mockDisque.clear();
  moteur.telecharger.mockReset();
});

test('le téléchargement passe par la session et le dossier isolé, avec le type seul dans l’adresse', async () => {
  moteur.telecharger.mockReturnValue({ promesse: Promise.resolve('copie'), annuler: jest.fn(), interrompre: jest.fn() });
  const cours = telechargerRemise('9', 'rapport-3', '1000', 'application/pdf', null);
  await expect(cours.promesse).resolves.toBe('copie');
  const [doc, obtenirUrl, , options] = moteur.telecharger.mock.calls[0];
  expect(doc).toEqual({ id: 'stage-9-rapport-3', file_size: 1000, mime_type: 'application/pdf', dossier: dossierApercu });
  await expect(obtenirUrl()).resolves.toBe('https://planner.exemple/api/conventions-stage/9/remises/rapport/fichier');
  expect(options).toEqual({ entetes: client.entetesAuthentifies, siPlage: true, renouveler: client.renouvelerJetons });
  expect(typeof cours.annuler).toBe('function');
});

test('un rang inconnu ne donne ni copie ni adresse', async () => {
  moteur.telecharger.mockImplementation((_doc, obtenirUrl) => ({ promesse: obtenirUrl() }));
  poser('stage-9-autre-1-1000.pdf');
  expect(remiseGardee('9', 'autre-1', 1000, 'application/pdf')).toBeNull();
  await expect(telechargerRemise('9', '../secret-1', 1000, 'application/pdf').promesse).rejects.toThrow('rang');
});

test('une version nouvelle de même poids n’ouvre pas l’ancienne copie', () => {
  poser('stage-9-rapport-3-1000.pdf');
  expect(remiseGardee('9', 'rapport-3', 1000, 'application/pdf')).not.toBeNull();
  expect(remiseGardee('9', 'rapport-4', 1000, 'application/pdf')).toBeNull();
});

test.each([['réussite', Promise.resolve('copie')], ['échec', Promise.reject(new Error('statut 500'))]])('%s : le morceau et sa fiche sont effacés, eux seuls', async (_cas, promesse) => {
  poser('stage-9-rapport-3.part', 'stage-9-rapport-3.reprise.json', 'stage-8-rapport-1.part');
  moteur.telecharger.mockReturnValue({ promesse });
  await telechargerRemise('9', 'rapport-3', 1000, 'application/pdf').promesse.catch(() => {});
  expect(noms()).toEqual(['stage-8-rapport-1.part']);
});

test('effacer les copies d’un stage laisse celles des autres stages et des autres sources', () => {
  const autres = ['projet-4-jalon-1-rendu-2-1000.pdf', 'stage-42-rapport-1-1000.pdf', 'stage-14-rapport-1-1000.pdf', 'devoir-4-copie-1-1000.pdf'];
  poser(...autres, 'stage-4-rapport-1-1000.pdf', 'stage-4-rapport-2-1000.pdf', 'stage-4-presentation-1-1000.pptx', 'stage-4-rapport-2.part');
  effacerCopiesStage('4');
  expect(noms()).toEqual([...autres].sort());
});

test('hors session, effacer ne lève rien', () => {
  dossierApercu.mockImplementationOnce(() => { throw new Error('hors session'); });
  expect(() => effacerCopiesStage('4')).not.toThrow();
});

test('les noms sont ceux qu’écrit le moteur (documents/fichiers.js)', () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/documents/fichiers.js'), 'utf8');
  for (const nom of ['`${doc.id}-${doc.file_size ?? 0}.${formatDe(doc.mime_type).extension}`', '`${doc.id}.part`', '`${doc.id}.reprise.json`']) expect(source).toContain(nom);
});
