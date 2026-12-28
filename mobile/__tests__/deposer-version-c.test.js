// Rôle : vérifie le récapitulatif, le retrait du fichier et l'indicateur dans le bouton d'envoi.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { ActivityIndicator, Text, View } from 'react-native';
import Deposer from '../src/app/etudes/deposer';
import { deposer, mesAbsences } from '../src/justificatifs/api';
import { choisirPdf, choisirPhoto, effacerCopie } from '../src/justificatifs/depot';

const mockReplace = jest.fn();
jest.mock('react-native-reanimated', () => require('../aides-test/animation'));
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('../src/ui/haptique', () => ({ reussir: jest.fn(), toucher: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace }),
  useLocalSearchParams: () => ({ seances: '12,13' }),
}));
jest.mock('expo-network', () => ({ getNetworkStateAsync: async () => ({ isConnected: true }) }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: 'fr' },
    t: (cle, options) => [cle, ...Object.values(options || {})].join(' '),
  }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/board/Ecran', () => {
  const { View: Vue, Text: Texte } = require('react-native');
  return {
    __esModule: true,
    default: ({ children }) => <Vue>{children}</Vue>,
    Message: ({ children }) => <Texte>{children}</Texte>,
  };
});
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return (props) => <Vue {...props} />;
});
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/file-text', () => () => null);
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/justificatifs/api', () => ({ deposer: jest.fn(), mesAbsences: jest.fn() }));
jest.mock('../src/justificatifs/depot', () => ({
  ChoixRefuse: class extends Error {},
  choisirPdf: jest.fn(),
  choisirPhoto: jest.fn(),
  effacerCopie: jest.fn(),
}));

global.IS_REACT_ACT_ENVIRONMENT = true;
let rendu;
const prefixe = 'app.justificatifs.depot.';
const PDF = { uri: 'file:///cache/essai.pdf', octets: 1024, type: 'application/pdf' };
const bouton = (cle) => rendu.root.findAll((n) => n.type === View
  && n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === prefixe + cle)[0];
const textes = () => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

beforeEach(async () => {
  jest.clearAllMocks();
  mesAbsences.mockResolvedValue([
    { id_affectation: 12, date: '2026-12-03' },
    { id_affectation: '13', date: '2026-12-04' },
    { id_affectation: 14, date: '2026-12-05' },
  ]);
  choisirPdf.mockResolvedValue(PDF);
  await act(async () => { rendu = create(<Deposer />); });
});

afterEach(() => {
  act(() => rendu?.unmount());
});

test('le récapitulatif affiche le compte et les dates des seules absences choisies', () => {
  expect(textes()).toContain(prefixe + 'pourAbsences 2');
  expect(textes()).toContain('3 déc., 4 déc.');
  expect(textes().join(' ')).not.toContain('5 déc.');
});

test('enlever le fichier efface sa copie, montre le bouton désactivé et ne déclenche aucun envoi', async () => {
  await act(async () => { await bouton('pdf').props.onPress(); });
  expect(textes()).toContain(prefixe + 'choisi 1 ' + prefixe + 'kilo');
  expect(bouton('enlever').props.className).toContain('min-h-[44px]');
  act(() => bouton('enlever').props.onPress());
  expect(effacerCopie).toHaveBeenCalledWith(PDF.uri);
  expect(bouton('enlever')).toBeUndefined();
  expect(bouton('envoyer').props.accessibilityState.disabled).toBe(true);
  expect(deposer).not.toHaveBeenCalled();
});

test('les phases de préparation et d’envoi sont annoncées dans le bouton', async () => {
  let finirChoix;
  let finirEnvoi;
  choisirPhoto.mockReturnValue(new Promise((resoudre) => { finirChoix = resoudre; }));
  deposer.mockReturnValue(new Promise((resoudre) => { finirEnvoi = resoudre; }));
  await act(async () => { bouton('galerie').props.onPress(); });
  expect(bouton('reduction').props.accessibilityState).toEqual({ disabled: true, busy: true });

  expect(bouton('reduction').findAllByType(ActivityIndicator)).toHaveLength(1);
  await act(async () => { finirChoix({ ...PDF, type: 'image/jpeg' }); });
  await act(async () => {
    const lancer = bouton('envoyer').props.onPress;
    lancer();
    lancer();
  });
  expect(bouton('envoi').props.accessibilityState).toEqual({ disabled: true, busy: true });
  expect(bouton('envoi').findAllByType(ActivityIndicator)).toHaveLength(1);
  await act(async () => { finirEnvoi({}); });
  expect(deposer).toHaveBeenCalledTimes(1);
  expect(deposer).toHaveBeenCalledWith([12, 13], { uri: PDF.uri, type: 'image/jpeg', octets: PDF.octets }, {
    signal: expect.any(AbortSignal), surProgression: expect.any(Function),
  });
  expect(mockReplace).toHaveBeenCalledWith('/etudes/absences');
});

test('quitter pendant un envoi efface la copie et le retour tardif ne rouvre pas l’écran', async () => {
  await act(async () => { await bouton('pdf').props.onPress(); });
  let finirEnvoi;
  deposer.mockReturnValue(new Promise((resoudre) => { finirEnvoi = resoudre; }));
  await act(async () => { bouton('envoyer').props.onPress(); });

  act(() => rendu.unmount());
  rendu = null;
  expect(effacerCopie).toHaveBeenCalledWith(PDF.uri);
  expect(deposer.mock.calls[0][2].signal.aborted).toBe(true);

  await act(async () => { finirEnvoi({}); });
  expect(mockReplace).not.toHaveBeenCalled();
});
