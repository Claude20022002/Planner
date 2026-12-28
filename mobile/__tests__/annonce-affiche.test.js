// Rôle : l'affiche d'une annonce (avenant 6, lot 13k) se lit depuis sa copie gardée : relue sans téléchargement,
// l'`Image` ne reçoit qu'une adresse `file://` sans en-tête ; touchée, elle ouvre l'aperçu (source `annonce`).
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Image } from 'react-native';

const mockRouteur = { back: jest.fn(), canGoBack: () => true, push: jest.fn(), replace: jest.fn() };
const mockCopie = { fichier: null };
const mockReseau = { mode: 'auto' };

jest.mock('react-native-reanimated', () => ({ __esModule: true, default: {}, useReducedMotion: () => true }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => mockRouteur, useLocalSearchParams: () => ({ id: '7' }) }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (cle, v) => (v ? `${cle}|${JSON.stringify(v)}` : cle), i18n: { language: 'fr' } }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: '#000', surAccent: '#fff' } }) }));
jest.mock('../src/apercu/reseau', () => ({ useModeTelechargement: () => mockReseau.mode }));
jest.mock('../src/apercu/dossier', () => ({ dossierApercu: jest.fn() }));
jest.mock('../src/bibliotheque/lire', () => ({ telechargerAutorise: () => true }));
jest.mock('../src/documents/bibliothequePlanner', () => ({ lienBibliotheque: jest.fn(), chargerDocumentBibliotheque: jest.fn() }));
jest.mock('../src/documents/fichiers', () => ({
  dejaTelecharge: jest.fn(() => mockCopie.fichier),
  octetsGardes: jest.fn(() => 0),
  telecharger: jest.fn(() => ({ promesse: Promise.resolve({ uri: 'file:///cache/apercu/abc/42/annonce-7-2048.png' }), annuler() {}, interrompre() {} })),
  formatDe: () => ({ format: 'PNG', extension: 'png' }),
  formatTaille: (n) => `${n} o`,
}));
jest.mock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View } = require('react-native');
  return { __esModule: true, default: ({ children }) => <View>{children}</View>, Message: ({ children }) => <T>{children}</T> };
});
for (const nom of ['paperclip', 'x', 'external-link', 'circle-alert', 'download', 'image']) {
  jest.doMock(`lucide-react-native/icons/${nom}`, () => () => null);
}
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({ Authorization: 'Bearer fictif' }), renouvelerJetons: jest.fn() }));
jest.mock('../src/api/donnees', () => ({ chargerAnnonce: jest.fn(), marquerAnnonceLue: jest.fn(async () => {}), lienSupport: jest.fn() }));

const { chargerAnnonce } = require('../src/api/donnees');
const { telecharger } = require('../src/documents/fichiers');
const { obtenirAfficheAnnonce } = require('../src/apercu/charge');
const Annonce = require('../src/app/annonce/[id]').default;

const COPIE = { uri: 'file:///cache/apercu/abc/42/annonce-7-2048.png' };
const piece = { nom: 'affiche-fictive.png', type: 'image/png', taille: 2048 };
const annonce = { id: 7, titre: 'Titre fictif', corps: 'Texte fictif', cible: 'Promotion fictive', date: '2026-12-03T10:00:00Z', lu_le: '2026-12-03', auteur: null, piece_jointe: piece };
const monter = async () => {
  let rendu;
  await act(async () => { rendu = create(<Annonce />); });
  await act(async () => {});
  return rendu;
};

beforeEach(() => {
  jest.clearAllMocks();
  mockCopie.fichier = null;
  mockReseau.mode = 'auto';
  chargerAnnonce.mockResolvedValue(annonce);
});

describe('obtenirAfficheAnnonce', () => {
  test('la copie gardée est relue sans téléchargement', async () => {
    mockCopie.fichier = COPIE;
    await expect(obtenirAfficheAnnonce(7, piece)).resolves.toBe(COPIE);
    expect(telecharger).not.toHaveBeenCalled();
  });

  test('sans copie et sans accord (données mobiles) : refus « appui », rien ne part', async () => {
    await expect(obtenirAfficheAnnonce(7, piece, false)).rejects.toThrow('appui');
    expect(telecharger).not.toHaveBeenCalled();
  });

  test('sans copie et autorisée : un téléchargement avec la session, par le moteur', async () => {
    await expect(obtenirAfficheAnnonce(7, piece)).resolves.toEqual(COPIE);
    expect(telecharger).toHaveBeenCalledTimes(1);
    const [doc, obtenirUrl, , options] = telecharger.mock.calls[0];
    expect(doc).toMatchObject({ id: 'annonce-7', file_size: 2048, mime_type: 'image/png' });
    await expect(obtenirUrl()).resolves.toBe('https://planner.test/api/annonces/7/piece-jointe');
    expect(options.entetes).toBeDefined();
  });
});

describe('écran de l\'annonce', () => {
  test('l\'Image ne reçoit qu\'une adresse file://, jamais d\'en-tête', async () => {
    mockCopie.fichier = COPIE;
    const rendu = await monter();
    const images = rendu.root.findAllByType(Image);
    expect(images).toHaveLength(1);
    expect(images[0].props.source).toEqual({ uri: COPIE.uri });
    expect(images[0].props.source.headers).toBeUndefined();
    expect(telecharger).not.toHaveBeenCalled();
  });

  test('touchée, l\'affiche ouvre l\'aperçu (source annonce)', async () => {
    mockCopie.fichier = COPIE;
    const rendu = await monter();
    const appui = rendu.root.findAll((n) => n.props.accessibilityRole === 'imagebutton')[0];
    expect(appui.props.accessibilityLabel).toBe('affiche-fictive.png');
    act(() => appui.props.onPress());
    expect(mockRouteur.push).toHaveBeenCalledWith({
      pathname: '/apercu',
      params: { source: 'annonce', id: '7', titre: piece.nom, nom: piece.nom, mime: 'image/png', taille: '2048' },
    });
  });

  test('sur données mobiles sans copie : la carte « Télécharger (poids) », pas d\'image', async () => {
    mockReseau.mode = 'appui';
    const rendu = await monter();
    expect(rendu.root.findAllByType(Image)).toHaveLength(0);
    expect(JSON.stringify(rendu.toJSON())).toContain('app.pieces.telecharger');
    expect(telecharger).not.toHaveBeenCalled();
  });
});
