// Rôle : vérifier le découpage des liens et l'action accessible de chaque pastille.
/* global expect, jest, test */
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';
import { ouvrirAdresse } from '../src/espaces/ouvrir';
import { decouperLiens } from '../src/ui/liensTexte';

jest.mock('lucide-react-native/icons/arrow-up-right', () => ({ default: () => null }));
jest.mock('lucide-react-native/icons/link-2', () => ({ default: () => null }));
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn() }));
jest.mock('../src/theme', () => ({
  useTheme: () => ({ couleurs: { cadre: '#fff', surCadre: '#000' } }),
  CIBLE_TACTILE: 48,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (cle) => ({ 'app.liens.ouvrirNavigateur': 'Ouvre dans le navigateur' }[cle]) }),
}));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  const Appui = ({ children, ...props }) => <View {...props}>{children}</View>;
  return Appui;
});

global.IS_REACT_ACT_ENVIRONMENT = true;
const TexteAvecLiens = require('../src/ui/TexteAvecLiens').default;

test('garde le texte, les retours et la ponctuation autour de plusieurs adresses', () => {
  expect(decouperLiens('Voir (https://www.exemple.test/fiche(2)), puis\r\nHTTP://autre.test/page?q=1#notes.')).toEqual([
    { texte: 'Voir (' },
    { adresse: 'https://www.exemple.test/fiche(2)', site: 'exemple.test' },
    { texte: '), puis\r\n' },
    { adresse: 'http://autre.test/page?q=1#notes', site: 'autre.test' },
    { texte: '.' },
  ]);
});

test('laisse les autres schémas et les adresses mal formées dans le texte', () => {
  const texte = 'mailto:a@exemple.test javascript:void(0) ftp://exemple.test www.exemple.test https:///page https://%';
  expect(decouperLiens(texte)).toEqual([{ texte }]);
});

test('affiche le serveur réel sans www ni port, même avec un @ dans le chemin', () => {
  const adresse = 'https://www.exemple.test:8443/dossier/@notes';
  expect(decouperLiens(adresse)).toEqual([{ adresse, site: 'exemple.test' }]);
});

test('chaque pastille nomme le site et ouvre la bonne adresse à la demande', async () => {
  const adresse = 'https://www.exemple.test/fiche';
  const texte = `Début ${adresse}.\n\nFin http://autre.test/page`;
  let rendu;
  await act(async () => { rendu = create(<TexteAvecLiens texte={texte} />); });
  const liens = rendu.root.findAllByType('View').filter((noeud) => noeud.props.accessibilityRole === 'link');
  expect(liens.map((lien) => lien.props.accessibilityLabel)).toEqual(['exemple.test', 'autre.test']);
  expect(liens[0].props.accessibilityHint).toBe('Ouvre dans le navigateur');
  expect(liens[0].props.style).toMatchObject({ minWidth: 48, minHeight: 48 });
  expect(rendu.root.findAllByType(Text).map((noeud) => noeud.props.children)).toEqual([
    'Début ', 'exemple.test', '.', '\u00a0', 'Fin ', 'autre.test',
  ]);
  expect(ouvrirAdresse).not.toHaveBeenCalled();
  act(() => { liens[0].props.onPress(); });
  expect(ouvrirAdresse).toHaveBeenCalledWith(adresse, { cadre: '#fff', surCadre: '#000' });
  await act(async () => { rendu.unmount(); });
});
