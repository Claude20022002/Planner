// Rôle : liens de l'école (section 14). Liste vide, liste servie, 503, adresses hors https écartées. Français et anglais.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';
import { affichageLiens, bibliothequeFermee, cheminLiens, liensVisibles } from '../src/bibliotheque/liensEcole';
jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { lettre: '#111', cadre: '#222', surCadre: '#fff' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, ...props }) => <Vue className={className} {...props}>{children}</Vue>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/ui/Squelette', () => ({ SqueletteListe: () => null }));
jest.mock('../src/bibliotheque/PanneauFiltres', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View: Vue } = require('react-native');
  const Ecran = ({ titre, children }) => <Vue><T>{titre}</T>{children}</Vue>;
  return { __esModule: true, default: Ecran, Message: ({ children }) => <T>{children}</T> };
});
jest.mock('../src/cache', () => ({ ecrireCache: jest.fn(), lireCache: jest.fn(() => Promise.resolve(null)) }));
jest.mock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn(() => Promise.resolve()) }));
jest.mock('../src/api/donnees', () => ({
  chargerFilieres: jest.fn(() => Promise.resolve([])),
  listerDocumentsBibliotheque: jest.fn(() => Promise.resolve({ data: [{ uid: 'doc', titre: 'Cours', type: 'cours' }], pagination: { total: 1, hasNext: false } })),
  listerMesDepots: jest.fn(() => Promise.resolve({ data: [] })),
  retirerDocumentBibliotheque: jest.fn(),
  listerLiensEcole: jest.fn(() => Promise.resolve({ data: [] })),
}));
for (const icone of ['chevron-left', 'circle-alert', 'search', 'sliders-horizontal', 'x']) jest.mock(`lucide-react-native/icons/${icone}`, () => () => null);
global.IS_REACT_ACT_ENVIRONMENT = true;

const { listerLiensEcole } = require('../src/api/donnees');
const { ouvrirAdresse } = require('../src/espaces/ouvrir');
const Bibliotheque = require('../src/app/bibliotheque').default;

const COULEURS = { lettre: '#111', cadre: '#222', surCadre: '#fff' };
const notes = { uid: 'a', titre: 'Notes de cours', adresse: 'https://notes.exemple/a' };

const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const liens = (rendu) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === 'link');

let renduCourant;

const monter = async () => {
  await act(async () => {
    renduCourant = create(<Bibliotheque />);
  });
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
  return renduCourant;
};

afterEach(() => {
  if (renduCourant) {
    act(() => renduCourant.unmount());
    renduCourant = null;
  }
});

beforeEach(() => {
  jest.clearAllMocks();
  listerLiensEcole.mockResolvedValue({ data: [] });
});

test('le chemin reste celui du contrat', () => {
  expect(cheminLiens()).toBe('/bibliotheque/liens');
});

test('liste vide : aucune ligne', () => {
  expect(affichageLiens({ data: [] })).toEqual({ ferme: false, liens: [] });
  expect(affichageLiens({})).toEqual({ ferme: false, liens: [] });
});

test('liste servie : titre, domaine et adresse https', () => {
  expect(liensVisibles([notes, { uid: 'b', titre: '  Intranet  ', adresse: 'http://intranet.exemple' }])).toEqual([
    { uid: 'a', titre: 'Notes de cours', domaine: 'notes.exemple', adresse: 'https://notes.exemple/a' },
  ]);
});

test('adresse http:// ou javascript: écartée', () => {
  const recues = [
    { uid: '1', titre: 'Intranet', adresse: 'http://intranet.exemple' },
    { uid: '2', titre: 'Script', adresse: 'javascript:alert(1)' },
    { uid: '3', titre: 'Notes', adresse: 'https://notes.exemple/chemin' },
  ];
  expect(liensVisibles(recues).map((lien) => lien.adresse)).toEqual(['https://notes.exemple/chemin']);
});

test('une adresse qui n’est pas https est écartée', () => {
  expect(liensVisibles([
    { uid: '1', titre: 'Fichier', adresse: 'file:///tmp/a' },
    { uid: '2', titre: 'Relatif', adresse: '/notes' },
    { uid: '3', titre: 'Vide', adresse: '' },
  ])).toEqual([]);
});

test('503 : bibliothèque fermée, aucune ligne', () => {
  expect(bibliothequeFermee({ statut: 503 })).toBe(true);
  expect(bibliothequeFermee({ statut: 500 })).toBe(false);
  expect(affichageLiens({ erreur: { statut: 503 }, data: [notes] })).toEqual({ ferme: true, liens: [] });
});

test('liste vide : le bloc n’apparaît pas', async () => {
  const rendu = await monter();
  expect(liens(rendu)).toEqual([]);
  expect(textes(rendu).join(' ')).not.toMatch(/liensEcole/);
  expect(textes(rendu).join(' ')).toMatch(/Cours/);
});

test('liste servie : le lien se lit par son titre et son domaine, et s’ouvre', async () => {
  listerLiensEcole.mockResolvedValue({ data: [notes, { uid: 'b', titre: 'Script', adresse: 'javascript:alert(1)' }] });
  const rendu = await monter();
  const ligne = liens(rendu);
  expect(ligne).toHaveLength(1);
  expect(ligne[0].props.accessibilityLabel).toBe('Notes de cours, notes.exemple');
  expect(ligne[0].props.className).toMatch(/min-h-11/);
  expect(textes(rendu).join(' ')).toMatch(/app\.bibliotheque\.liensEcole/);
  const tous = rendu.root.findAll(() => true);
  const place = (valeur) => tous.findIndex((n) => n.props?.accessibilityLabel === valeur || n.props?.placeholder === valeur);
  expect(place('Notes de cours, notes.exemple')).toBeGreaterThanOrEqual(0);
  expect(place('app.bibliotheque.rechercher')).toBeGreaterThan(place('Notes de cours, notes.exemple'));
  await act(async () => { ligne[0].props.onPress(); });
  expect(ouvrirAdresse).toHaveBeenCalledWith('https://notes.exemple/a', COULEURS);
});

test('503 : le message d’indisponibilité, et rien d’autre', async () => {
  listerLiensEcole.mockRejectedValue({ statut: 503 });
  const rendu = await monter();
  const lu = textes(rendu).join(' ');
  expect(lu).toMatch(/app\.bibliotheque\.indisponible/);
  expect(lu).not.toMatch(/Cours|liensEcole|rechercher/);
  expect(liens(rendu)).toEqual([]);
});
