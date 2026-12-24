// Rôle : la vignette ne s'affiche qu'en mode auto ; en cas d'échec, l'icône du type et « Ouvrir » ; le poids reste visible.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Image, Text } from 'react-native';

const mockMode = { valeur: 'auto' };
const mockObtenir = jest.fn();

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: '#000', lettre: '#111' } }) }));
jest.mock('../src/apercu/reseau', () => ({ useModeTelechargement: () => mockMode.valeur }));
jest.mock('../src/apercu/vignettes', () => ({
  peutAvoirVignette: (mime) => String(mime || '').includes('pdf') || String(mime || '').startsWith('image/'),
  obtenirVignette: (...args) => mockObtenir(...args),
}));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/Squelette', () => {
  const { View } = require('react-native');
  return { Squelette: (props) => <View testID="squelette" {...props} /> };
});
jest.mock('../src/apercu/AtelierPdfVignette', () => () => null);
jest.mock('lucide-react-native/icons/file-text', () => () => null);
jest.mock('react-native-reanimated', () => ({ useReducedMotion: () => true }));

const Vignette = require('../src/apercu/Vignette').default;

let renduCourant = null;
const monter = async (props = {}) => {
  await act(async () => {
    renduCourant = create(
      <Vignette
        source="support"
        id="4"
        mime="application/pdf"
        taille={2048}
        titre="Notes fictives"
        poids="2 Ko"
        icone={() => null}
        onOuvrir={jest.fn()}
        {...props}
      >
        <Text>ligne actuelle</Text>
      </Vignette>,
    );
  });
  await act(async () => {});
  return renduCourant;
};

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));

beforeEach(() => {
  jest.clearAllMocks();
  mockMode.valeur = 'auto';
  mockObtenir.mockResolvedValue({ uri: 'file:///cache/apercu/ecole/42/vignette-support-4-2048.jpg' });
});

afterEach(() => {
  if (renduCourant) {
    act(() => renduCourant.unmount());
    renduCourant = null;
  }
});

test('en mode auto, la vignette s’affiche et le poids reste', async () => {
  const rendu = await monter();
  expect(mockObtenir).toHaveBeenCalled();
  expect(rendu.root.findAllByType(Image)).toHaveLength(1);
  expect(textes(rendu).join(' ')).toContain('2 Ko');
  expect(textes(rendu).join(' ')).not.toContain('ligne actuelle');
});

test('sur données mobiles, la ligne actuelle reste et rien n’est lu', async () => {
  mockMode.valeur = 'appui';
  const rendu = await monter();
  expect(mockObtenir).not.toHaveBeenCalled();
  expect(rendu.root.findAllByType(Image)).toHaveLength(0);
  expect(textes(rendu).join(' ')).toContain('ligne actuelle');
});

test('en cas d’échec, l’icône et « Ouvrir » s’affichent', async () => {
  mockObtenir.mockRejectedValue(new Error('lecture'));
  const rendu = await monter();
  expect(rendu.root.findAllByType(Image)).toHaveLength(0);
  expect(textes(rendu).join(' ')).toMatch(/Ouvrir/);
  expect(textes(rendu).join(' ')).toContain('2 Ko');
});
