// Rôle : régression (MOB-12, étape 3) : un PDF fictif part vraiment de l'écran de C. Seuls le choix du fichier et le réseau sont simulés ;
// la lecture du fichier (#499) compare sa taille à `octets` : sans lui, tout dépôt échouait avec LECTURE.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';

const mockReplace = jest.fn();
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

const PDF = { uri: 'file:///cache/fictif.pdf', octets: 2048, type: 'application/pdf' };
const prefixe = 'app.justificatifs.depot.';
let rendu;
const bouton = (cle) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === prefixe + cle)[0];
const envois = () => global.fetch.mock.calls.filter(([, options]) => options?.method === 'POST');
const textes = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

/** Le fichier lu sur le téléphone fait `taille` octets ; le serveur accepte tout */
const telephone = (taille) => {
  const contenu = { size: taille };
  global.fetch = jest.fn(async (adresse, options) => (options?.method === 'POST'
    ? { ok: true, status: 201, text: async () => '{"id":4}' }
    : { ok: true, status: 200, blob: async () => contenu }));
  return contenu;
};

const deposerLePdf = async () => {
  choisirPdf.mockResolvedValue(PDF);
  await act(async () => { rendu = create(<Deposer />); });
  await act(async () => { await bouton('pdf').props.onPress(); });
  await act(async () => { await bouton('envoyer').props.onPress(); });
};

beforeEach(() => jest.clearAllMocks());
afterEach(() => { act(() => rendu.unmount()); });

test('un PDF fictif part en entier, puis la liste des absences s\'ouvre', async () => {
  const contenu = telephone(PDF.octets);
  await deposerLePdf();
  expect(envois()).toHaveLength(1);
  const [adresse, options] = envois()[0];
  expect(adresse).toBe('https://planner.test/api/justificatifs?seances=12,13');
  expect(options.body).toBe(contenu);
  expect(options.headers['Content-Type']).toBe('application/pdf');
  expect(mockReplace).toHaveBeenCalledWith({ pathname: '/etudes/absences', params: { envoye: '1' } });
});

test('un fichier lu à une autre taille ne part pas, et l\'écran le dit', async () => {
  telephone(14);
  await deposerLePdf();
  expect(envois()).toHaveLength(0);
  expect(mockReplace).not.toHaveBeenCalled();
  expect(textes().some((x) => x.startsWith('app.justificatifs.erreurs.'))).toBe(true);
});
