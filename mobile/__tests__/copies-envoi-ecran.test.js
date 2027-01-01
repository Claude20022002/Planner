// Rôle : un envoi en deux temps (créer, puis lire et envoyer le fichier) va au bout quand l'écran se ferme ; la copie locale part à la fin, et reste après un échec tant que l'écran est ouvert.
import { bouton, doublerEcrans } from '../aides-test/ecrans';

const mockDisque = new Set();
jest.doMock('expo-file-system', () => {
  const joindre = (parts) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  class Directory { constructor(...parts) { this.uri = joindre(parts); } get exists() { return false; } create() {} delete() {} }
  class File {
    constructor(...parts) { this.uri = joindre(parts); }
    get exists() { return mockDisque.has(this.uri); }
    get size() { return 8; }
    delete() { mockDisque.delete(this.uri); }
  }
  return { Directory, File, Paths: { cache: { uri: 'file:///cache' }, document: { uri: 'file:///documents' } } };
});
jest.doMock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) { super(message); Object.assign(this, { statut, code }); }
  }
  return { planner: jest.fn(), ErreurApi, entetesAuthentifies: () => ({}), renouvelerJetons: jest.fn(async () => false) };
});
jest.doMock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.doMock('../src/config', () => ({ ...jest.requireActual('../src/config'), apiPlanner: () => 'https://ecole.exemple/api', configurationSure: () => true }));
const mockLire = jest.fn();
jest.doMock('../src/justificatifs/lecture', () => ({ lireFichierLocal: (...a) => mockLire(...a) }));
const mockDocument = jest.fn();
jest.doMock('expo-document-picker', () => ({ getDocumentAsync: (...a) => mockDocument(...a) }));
const PHOTO = { largeur: 1600, hauteur: 900, octets: 8 };
const mockPhoto = jest.fn();
jest.doMock('../src/stage/photo', () => ({ choisirPhoto: () => mockPhoto(), formatTaille: () => '1 Ko', PHOTO_MAX_OCTETS: 8, PhotoTropLourde: class extends Error {} }));
const { act, monter } = doublerEcrans(jest, { routeur: {} });

const { planner, ErreurApi } = require('../src/api/client');
const i18n = require('../src/i18n').default;
const FormulaireAnnonce = require('../src/classes/FormulaireAnnonce').default;
const FormulaireDevoir = require('../src/enseignant/devoirs/FormulaireDevoir').default;
const PartagerStage = require('../src/app/stage/partager').default;
const EcranDepot = require('../src/enseignant/supports/EcranDepot').default;
const GenererQuiz = require('../src/app/quiz-enseignant/generer').default;
const { dansJours } = require('../../shared/dates.js');

const t = (cle, options) => i18n.t(cle, options);
const COPIE = 'file:///cache/DocumentPicker/a.pdf';
const la = () => mockDisque.has(COPIE);
const dernier = (rendu, filtre) => rendu.root.findAll(filtre).at(-1);
const toucher = (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
const ecrire = (rendu, libelle, valeur) => act(async () => dernier(rendu, (n) => typeof n.props.onChangeText === 'function' && n.props.accessibilityLabel === libelle).props.onChangeText(valeur));
const retenir = () => {
  const suite = {};
  const promesse = new Promise((resoudre, rejeter) => Object.assign(suite, { resoudre, rejeter }));
  return { ...suite, promesse };
};

/** Chaque envoi : ouvrir l'écran, le remplir et choisir le fichier ; `creation` : la route qui passe avant le fichier. */
const ENVOIS = {
  annonce: {
    creation: '/annonces', reponse: { id: 40 }, publier: 'app.classes.publierAnnonce',
    ouvrir: async () => {
      const rendu = await monter(FormulaireAnnonce, { idGroupe: 10, nomGroupe: 'TD1', titreInitial: 'Salle', corpsInitial: 'Salle 4 demain.' });
      await toucher(rendu, t('app.classes.piece'));
      return rendu;
    },
  },
  devoir: {
    creation: '/devoirs', reponse: { devoir: { id: 77 } }, publier: 'app.devoirsEnseignant.publier',
    ouvrir: async () => {
      const rendu = await monter(FormulaireDevoir, { idCours: 3, idGroupe: 10, nomGroupe: 'TD1' });
      await ecrire(rendu, t('app.devoirsEnseignant.titre'), 'TP réseaux');
      await act(async () => rendu.root.findAll((n) => typeof n.props.onChoisir === 'function' && String(n.props.libelle).startsWith(t('app.devoirsEnseignant.dateLimite')))[0].props.onChoisir(dansJours(3)));
      await toucher(rendu, t('app.devoirsEnseignant.joindreEnonce'));
      return rendu;
    },
  },
  avis: {
    creation: '/avis-stage', reponse: { avis: { id: 5 } }, publier: 'app.stage.envoyer',
    ouvrir: async () => {
      const rendu = await monter(PartagerStage);
      await ecrire(rendu, t('app.stage.entreprise'), 'Entreprise fictive');
      await ecrire(rendu, t('app.stage.avis'), 'Une équipe attentive et des missions claires.');
      await toucher(rendu, t('app.bibliotheque.note', { note: 4 }));
      await act(async () => dernier(rendu, (n) => typeof n.props.onValueChange === 'function' && n.props.accessibilityLabel === t('app.stage.consentement')).props.onValueChange(true));
      await toucher(rendu, t('app.stage.photoAjouter'));
      return rendu;
    },
  },
  support: {
    publier: 'app.classes.publierSupports',
    ouvrir: async () => {
      const rendu = await monter(EcranDepot, { idCours: 3, idGroupe: 10, sections: [{ id_section: 5, titre: 'Séances', supports: [] }], relire: jest.fn(), quitter: jest.fn(), surDepose: jest.fn() });
      await toucher(rendu, t('app.classes.ajouterSupport'));
      await toucher(rendu, t('app.classes.desFichiers'));
      expect(mockDocument).toHaveBeenCalledWith(expect.objectContaining({ multiple: true, copyToCacheDirectory: true }));
      return rendu;
    },
  },
  quiz: {
    publier: 'app.quizProf.ia.lancer',
    ouvrir: async () => {
      const rendu = await monter(GenererQuiz);
      await toucher(rendu, t('app.quizProf.ia.sources.fichier'));
      await toucher(rendu, t('app.quizProf.ia.choisirFichier'));
      return rendu;
    },
  },
};
const EN_DEUX_TEMPS = ['annonce', 'devoir', 'avis'];

let creer;
let envoyes;
class FauxXhr {
  constructor() { this.upload = { addEventListener: () => {} }; }
  open(_methode, url) { this.url = url; }
  setRequestHeader() {}
  send(corps) {
    envoyes.push([this.url, corps]);
    Object.assign(this, { status: 200, responseText: '{"nom":"a.pdf","id_support":9}' });
    Promise.resolve().then(() => this.onload());
  }
  abort() {}
}

beforeEach(() => {
  mockDisque.clear();
  mockDisque.add(COPIE);
  envoyes = [];
  creer = () => Promise.resolve({});
  mockDocument.mockReset().mockResolvedValue({ canceled: false, assets: [{ uri: COPIE, name: 'a.pdf', mimeType: 'application/pdf', size: 8 }] });
  mockPhoto.mockReset().mockResolvedValue({ uri: COPIE, ...PHOTO });
  // Lire un fichier absent échoue, comme sur le téléphone
  mockLire.mockReset().mockImplementation(async () => { if (!la()) throw new ErreurApi(0, 'Fichier illisible', 'LECTURE'); return 'octets'; });
  planner.mockReset().mockImplementation((chemin, options = {}) => {
    if (options.method === 'POST') return creer(chemin);
    if (chemin.startsWith('/studio-quiz/ia')) return Promise.resolve({ texte: true, restantes: { quiz: 4 }, nombre_max: 30 });
    return Promise.resolve([]);
  });
  global.XMLHttpRequest = FauxXhr;
  global.fetch = jest.fn(async (url, options) => { envoyes.push([url, options.body]); return { ok: true, status: 200, json: async () => ({}) }; });
});

test.each(EN_DEUX_TEMPS)('%s : écran fermé pendant la création, le fichier est lu, envoyé, puis effacé', async (nom) => {
  const { creation, reponse, publier, ouvrir } = ENVOIS[nom];
  const rendu = await ouvrir();
  const retenue = retenir();
  creer = jest.fn(() => retenue.promesse);
  await toucher(rendu, t(publier));
  expect(creer).toHaveBeenCalledWith(creation);
  await act(async () => rendu.unmount());
  expect(la()).toBe(true);
  expect(mockLire).not.toHaveBeenCalled();
  await act(async () => { retenue.resoudre(reponse); });
  await act(async () => {});
  expect(envoyes.map(([, corps]) => corps)).toEqual(['octets']);
  expect(la()).toBe(false);
});

test.each(Object.keys(ENVOIS))('%s : écran fermé pendant la lecture du fichier, rien n’est effacé avant la fin', async (nom) => {
  const { reponse, publier, ouvrir } = ENVOIS[nom];
  creer = () => Promise.resolve(reponse);
  const rendu = await ouvrir();
  const lecture = retenir();
  mockLire.mockReturnValue(lecture.promesse);
  await toucher(rendu, t(publier));
  expect(mockLire).toHaveBeenCalledTimes(1);
  await act(async () => rendu.unmount());
  expect(la()).toBe(true);
  await act(async () => { lecture.resoudre(new Blob(['octets'])); });
  await act(async () => {});
  expect(la()).toBe(false);
  if (nom === 'support') expect(envoyes).toEqual([]);
});

test.each(EN_DEUX_TEMPS)('%s : un échec avec l’écran ouvert garde le fichier, et le second essai part', async (nom) => {
  const { reponse, publier, ouvrir } = ENVOIS[nom];
  const rendu = await ouvrir();
  creer = () => Promise.reject(new ErreurApi(400, 'Refus'));
  await toucher(rendu, t(publier));
  await act(async () => {});
  expect(la()).toBe(true);
  expect(envoyes).toEqual([]);
  creer = () => Promise.resolve(reponse);
  await toucher(rendu, t(publier));
  await act(async () => {});
  expect(envoyes.map(([, corps]) => corps)).toEqual(['octets']);
  await act(async () => rendu.unmount());
  expect(la()).toBe(false);
});
