// Rôle : du choix du PDF fictif dans la version C jusqu'au POST. La lecture contrôle la taille et l'écran peut arrêter le POST.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';

const mockReplace = jest.fn();
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useLocalSearchParams: () => ({ seances: '12,13' }),
}));
jest.mock('expo-network', () => ({ getNetworkStateAsync: async () => ({ isConnected: true }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ i18n: { language: 'fr' }, t: (cle) => cle }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/board/Ecran', () => {
  const { View: Vue, Text: Texte } = require('react-native');
  return { __esModule: true, default: ({ children }) => <Vue>{children}</Vue>, Message: ({ children }) => <Texte>{children}</Texte> };
});
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return (props) => <Vue {...props} />;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/file-text', () => () => null);
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
jest.mock('../src/api/client', () => {
  class ErreurApi extends Error {
    constructor(statut, message, code) {
      super(message);
      this.statut = statut;
      this.code = code;
    }
  }
  return { ErreurApi, entetesAuthentifies: () => ({ 'X-Client': 'mobile' }), planner: jest.fn(async () => ({ data: [] })) };
});
jest.mock('../src/justificatifs/depot', () => ({
  ChoixRefuse: class extends Error {}, choisirPdf: jest.fn(), choisirPhoto: jest.fn(), prendrePhoto: jest.fn(), effacerCopie: jest.fn(),
}));
global.IS_REACT_ACT_ENVIRONMENT = true;

const Deposer = require('../src/app/etudes/deposer').default;
const { choisirPdf } = require('../src/justificatifs/depot');
const { planner } = require('../src/api/client');

const PDF = { uri: 'file:///cache/fictif.pdf', octets: 2048, type: 'application/pdf' };
const prefixe = 'app.justificatifs.depot.';
// La barre commune à tous les envois porte son propre bouton (retours du 28 déc., § 4.3 bis)
const ARRETER = 'app.envoi.arreter';
let rendu;
const fetchInitial = global.fetch;
const xhrInitial = global.XMLHttpRequest;
const bouton = (cle) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === (cle === 'arreter' ? ARRETER : prefixe + cle))[0];
const progression = () => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'progressbar')[0];
const textes = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
let requete;

/** Le fichier local fait `taille` octets ; le serveur accepte le POST ou reste en attente. */
const telephone = (taille, { lent = false } = {}) => {
  const contenu = { size: taille };
  global.fetch = jest.fn(async () => ({ ok: true, status: 200, blob: async () => contenu }));
  global.XMLHttpRequest = jest.fn(function () {
    requete = this;
    this.upload = { addEventListener: (nom, rappel) => { this.signaler = rappel; } };
    this.open = jest.fn();
    this.setRequestHeader = jest.fn();
    this.send = jest.fn(() => {
      if (lent) return;
      this.status = 201;
      this.responseText = '{"id":4}';
      this.onload();
    });
    this.abort = jest.fn(() => this.onabort());
  });
  return contenu;
};

const choisirLePdf = async () => {
  choisirPdf.mockResolvedValue(PDF);
  await act(async () => { rendu = create(<Deposer />); });
  await act(async () => { await bouton('pdf').props.onPress(); });
};

const deposerLePdf = async () => {
  await choisirLePdf();
  await act(async () => { await bouton('envoyer').props.onPress(); });
};

beforeEach(() => jest.clearAllMocks());
afterEach(() => {
  act(() => rendu?.unmount());
  rendu = null;
  global.fetch = fetchInitial;
  global.XMLHttpRequest = xhrInitial;
  jest.useRealTimers();
});

test('un PDF fictif part en entier, puis la liste des absences s\'ouvre', async () => {
  const contenu = telephone(PDF.octets);
  await deposerLePdf();
  expect(global.XMLHttpRequest).toHaveBeenCalledTimes(1);
  expect(requete.open).toHaveBeenCalledWith('POST', 'https://planner.test/api/justificatifs?seances=12,13');
  expect(requete.send).toHaveBeenCalledWith(contenu);
  expect(requete.setRequestHeader).toHaveBeenCalledWith('Content-Type', 'application/pdf');
  expect(mockReplace).toHaveBeenCalledWith('/etudes/absences');
});

test('un fichier lu à une autre taille ne part pas, et l\'écran le dit', async () => {
  telephone(14);
  await deposerLePdf();
  expect(global.XMLHttpRequest).not.toHaveBeenCalled();
  expect(mockReplace).not.toHaveBeenCalled();
  expect(textes().some((x) => x.startsWith('app.justificatifs.erreurs.'))).toBe(true);
});

test('l’envoi lent affiche les octets transmis et Arrêter coupe le POST sans perdre le fichier', async () => {
  jest.useFakeTimers();
  telephone(PDF.octets, { lent: true });
  await choisirLePdf();
  await act(async () => { bouton('envoyer').props.onPress(); });
  expect(requete.send).toHaveBeenCalledTimes(1);

  act(() => { requete.signaler({ loaded: 512 }); jest.advanceTimersByTime(999); });
  expect(progression()).toBeUndefined();
  act(() => jest.advanceTimersByTime(1));
  expect(progression().props.accessibilityValue).toEqual({ min: 0, max: 100, now: 25 });
  act(() => { requete.signaler({ loaded: 1024 }); jest.advanceTimersByTime(8999); });
  expect(progression().props.accessibilityValue.now).toBe(50);
  expect(bouton('arreter')).toBeUndefined();
  act(() => jest.advanceTimersByTime(1));

  await act(async () => { bouton('arreter').props.onPress(); });
  expect(requete.abort).toHaveBeenCalledTimes(1);
  expect(bouton('envoyer').props.disabled).toBe(false);
  expect(bouton('enlever')).toBeDefined();
  expect(progression()).toBeUndefined();
  expect(mockReplace).not.toHaveBeenCalled();
  expect(textes().some((x) => x.startsWith('app.justificatifs.erreurs.'))).toBe(false);
  expect(textes()).toContain(prefixe + 'arrete');

  telephone(PDF.octets);
  await act(async () => { await bouton('envoyer').props.onPress(); });
  expect(textes()).not.toContain(prefixe + 'arrete');
  expect(mockReplace).toHaveBeenCalledTimes(1);
});

/** L'envoi dure depuis dix secondes ; la moitié des octets est partie */
const envoiLent = async () => {
  jest.useFakeTimers();
  telephone(PDF.octets, { lent: true });
  await choisirLePdf();
  await act(async () => { bouton('envoyer').props.onPress(); });
  act(() => { requete.signaler({ loaded: 1024 }); jest.advanceTimersByTime(10_000); });
  expect(bouton('arreter')).toBeDefined();
};

test('tous les octets partis : « Arrêter » disparaît, le serveur a peut-être déjà enregistré (relecture du 12 déc.)', async () => {
  await envoiLent();
  act(() => requete.signaler({ loaded: PDF.octets }));
  expect(progression().props.accessibilityValue.now).toBe(100);
  expect(bouton('arreter')).toBeUndefined();
});

test('un arrêt trop tardif : les absences relues disent que le fichier est arrivé, l’écran ne dit pas le contraire', async () => {
  await envoiLent();
  planner.mockImplementationOnce(async () => ({ data: [{ id_affectation: 12, etat: 'en_attente' }, { id_affectation: 13, etat: 'en_attente' }] }));
  await act(async () => { await bouton('arreter').props.onPress(); });
  expect(textes()).not.toContain(prefixe + 'arrete');
  expect(mockReplace).toHaveBeenCalledWith('/etudes/absences');
});

test('un arrêt sans pouvoir relire les absences : l’écran le dit et garde le fichier', async () => {
  await envoiLent();
  planner.mockImplementationOnce(async () => { throw new Error('réseau'); });
  await act(async () => { await bouton('arreter').props.onPress(); });
  expect(textes()).toContain(prefixe + 'arreteInconnu');
  expect(bouton('enlever')).toBeDefined();
  expect(mockReplace).not.toHaveBeenCalled();
});
