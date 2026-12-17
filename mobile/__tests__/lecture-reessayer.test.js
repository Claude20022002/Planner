// Rôle : régression (MOB-12, ESLint set-state-in-effect) : « Réessayer » efface l'échec, remontre le chargement, puis le contenu ; une autre adresse ne montre jamais l'ancien contenu.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

let mockId = '7';
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), canGoBack: () => true }), useLocalSearchParams: () => ({ id: mockId }) }));
jest.mock('expo-network', () => ({ getNetworkStateAsync: async () => ({ isConnected: true }) }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
jest.mock('../src/espaces/ouvrir', () => ({ ouvrirAdresse: jest.fn() }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, exterieur, haptique, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/ui/Squelette', () => {
  const { Text: T } = require('react-native');
  return { SqueletteListe: () => <T>chargement</T> };
});
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View } = require('react-native');
  return { __esModule: true, default: ({ children }) => <View>{children}</View>, Message: ({ children }) => <T>{children}</T> };
});
// les icônes Lucide sont en modules ES, que Jest ne charge pas ici
for (const nom of ['paperclip', 'x', 'calendar', 'clock', 'external-link', 'list-checks', 'map-pin', 'arrow-left', 'check', 'circle-alert', 'file-text', 'image', 'download']) {
  jest.doMock(`lucide-react-native/icons/${nom}`, () => () => null);
}
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}) }));
// Les fichiers de l'événement (lot 13g) sont lus à part : ils ne prennent pas les réponses de `planner` prévues ici
jest.mock('../src/evenement/fichiers', () => ({ chargerFichiersEvenement: async () => ({ affiche: null, pieces: [] }) }));
jest.mock('../src/api/donnees', () => ({ chargerAnnonce: jest.fn(), marquerAnnonceLue: jest.fn(async () => {}) }));
jest.mock('../src/documents/demandesApi', () => ({ envoyerDemande: jest.fn(), listerModelesDemandables: jest.fn() }));
global.IS_REACT_ACT_ENVIRONMENT = true;

const { planner } = require('../src/api/client');
const { chargerAnnonce } = require('../src/api/donnees');
const { listerModelesDemandables } = require('../src/documents/demandesApi');

const annonce = (id, titre) => ({ id, titre, corps: 'Texte fictif', date: '2026-12-03T10:00:00Z', lu_le: '2026-12-03' });
const evenement = (id, titre) => ({ id_evenement: id, titre, date_debut: '2026-12-18', date_fin: '2026-12-18', type_evenement: 'autre', description: '' });
const cas = [
  ['annonce', () => require('../src/app/annonce/[id]').default, chargerAnnonce, annonce],
  ['événement', () => require('../src/app/evenement/[id]').default, planner, evenement],
];
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const reessayer = (rendu) => rendu.root.findAll((n) => n.props.accessibilityLabel === 'app.tableau.reessayer' && typeof n.props.onPress === 'function')[0];
const differe = () => { let finir; const promesse = new Promise((ok) => { finir = ok; }); return { promesse, finir }; };
const monter = async (Composant) => { let rendu; await act(async () => { rendu = create(<Composant />); }); return rendu; };

beforeEach(() => { mockId = '7'; jest.clearAllMocks(); });

test.each(cas)('%s : échec, « Réessayer », chargement, puis contenu', async (_, ecran, lire, fabriquer) => {
  const suite = differe();
  lire.mockRejectedValueOnce({ statut: 500 }).mockReturnValueOnce(suite.promesse);
  const rendu = await monter(ecran());
  expect(textes(rendu)).not.toContain('chargement');
  await act(async () => { reessayer(rendu).props.onPress(); });
  expect(reessayer(rendu)).toBeUndefined();
  expect(textes(rendu)).toContain('chargement');
  await act(async () => { suite.finir(fabriquer(7, 'Titre fictif')); });
  expect(textes(rendu)).toContain('Titre fictif');
  expect(textes(rendu)).not.toContain('chargement');
});

test.each(cas)('%s : une autre adresse repart du chargement, sans l\'ancien contenu', async (_, ecran, lire, fabriquer) => {
  const suite = differe();
  lire.mockResolvedValueOnce(fabriquer(7, 'Premier fictif')).mockReturnValueOnce(suite.promesse);
  const Composant = ecran();
  const rendu = await monter(Composant);
  expect(textes(rendu)).toContain('Premier fictif');
  mockId = '8';
  await act(async () => { rendu.update(<Composant />); });
  expect(textes(rendu)).not.toContain('Premier fictif');
  expect(textes(rendu)).toContain('chargement');
  await act(async () => { suite.finir(fabriquer(8, 'Second fictif')); });
  expect(textes(rendu)).toContain('Second fictif');
});

test('demander un document : « Réessayer » efface l\'échec des modèles et les relit', async () => {
  const suite = differe();
  listerModelesDemandables.mockRejectedValueOnce(new Error('panne')).mockReturnValueOnce(suite.promesse);
  const rendu = await monter(require('../src/app/documents/demander').default);
  await act(async () => { reessayer(rendu).props.onPress(); });
  expect(reessayer(rendu)).toBeUndefined();
  expect(textes(rendu)).toContain('chargement');
  await act(async () => { suite.finir({ data: [{ id: 1, titre: 'Attestation fictive' }] }); });
  expect(textes(rendu)).toContain('Attestation fictive');
});
