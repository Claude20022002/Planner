// Rôle : signature d'une annonce (avenant 6, lot 13j ; MOB-21 B2) : nom puis rôle, ou la signature de service à la place du rôle, en bloc final lu en une fois ; rien sans auteur ni signature.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text } from 'react-native';

jest.mock('react-native-reanimated', () => ({ __esModule: true, default: {}, useReducedMotion: () => true }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => ({ back: jest.fn(), canGoBack: () => true, push: jest.fn() }), useLocalSearchParams: () => ({ id: '7' }) }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (cle, v) => (v ? `${cle}|${JSON.stringify(v)}` : cle), i18n: { language: 'fr' } }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('../src/config', () => ({ apiPlanner: () => 'https://planner.test/api' }));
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
jest.mock('../src/api/client', () => ({ planner: jest.fn(), entetesAuthentifies: () => ({}) }));
jest.mock('../src/api/donnees', () => ({ chargerAnnonce: jest.fn(), marquerAnnonceLue: jest.fn(async () => {}) }));

const { chargerAnnonce } = require('../src/api/donnees');
const { ouvrirAdresse } = require('../src/espaces/ouvrir');
const { signatureDe, signatureLue, texteSignature } = require('../src/annonces/signature');
const Annonce = require('../src/app/annonce/[id]').default;

const t = (cle, v) => (v ? `${cle}|${JSON.stringify(v)}` : cle);
const annonce = (auteur) => ({ id: 7, titre: 'Titre fictif', corps: 'Texte fictif', cible: 'Promotion fictive', date: '2026-12-03T10:00:00Z', lu_le: '2026-12-03', auteur });
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const monter = async () => { let rendu; await act(async () => { rendu = create(<Annonce />); }); return rendu; };

describe('signatureDe', () => {
  test('nom et rôle traduit', () => {
    expect(signatureDe({ prenom: 'Awa', nom: 'Fictive', role: 'admin' }, t)).toEqual({ nom: 'Awa Fictive', role: 'app.signature.roles.admin', texte: null });
  });

  test('un rôle inconnu signe avec le nom seul', () => {
    expect(signatureDe({ prenom: 'Awa', nom: 'Fictive', role: 'autre' }, t)).toEqual({ nom: 'Awa Fictive', role: null, texte: null });
  });

  test('sans auteur ou sans nom : pas de signature', () => {
    expect(signatureDe(null, t)).toBeNull();
    expect(signatureDe({ prenom: ' ', nom: '', role: 'admin' }, t)).toBeNull();
  });

  test('lue en une fois : nom puis rôle', () => {
    expect(signatureLue({ nom: 'Awa Fictive', role: 'Administration', texte: null }, t)).toBe('app.signature.lue|{"signature":"Awa Fictive, Administration"}');
  });

  test('la signature de service remplace le rôle, et se lit ligne après ligne', () => {
    const signature = signatureDe({ prenom: 'Awa', nom: 'Fictive', role: 'admin' }, t, 'Service de la scolarité\n01 00 00 00 00\nscolarite@ecole.example');
    expect(signature).toEqual({ nom: 'Awa Fictive', role: null, texte: 'Service de la scolarité\n01 00 00 00 00\nscolarite@ecole.example' });
    expect(signatureLue(signature, t)).toBe('app.signature.lue|{"signature":"Awa Fictive, Service de la scolarité, 01 00 00 00 00, scolarite@ecole.example"}');
  });

  test('sans auteur, la copie publiée signe seule ; sans rien, pas de signature', () => {
    expect(signatureDe(null, t, 'Service des stages')).toEqual({ nom: null, role: null, texte: 'Service des stages' });
    expect(signatureDe(null, t, '  ')).toBeNull();
    expect(signatureDe(null, t, null)).toBeNull();
  });

  test('texte brut : signes de commande et de sens inversé retirés, lignes vides en trop et longueur bornées', () => {
    expect(texteSignature('Scolarité\u202E\u0007\r\n\r\n\r\n\r\n01 00 00 00 00')).toBe('Scolarité\n\n01 00 00 00 00');
    expect(texteSignature('x'.repeat(5000))).toHaveLength(2500);
    expect(texteSignature(42)).toBeNull();
    expect(texteSignature({ texte: 'x' })).toBeNull();
    expect(texteSignature('<b>Scolarité</b> [lien](https://exemple.test)')).toBe('<b>Scolarité</b> [lien](https://exemple.test)');
  });
});

describe('écran de l\'annonce', () => {
  beforeEach(() => jest.clearAllMocks());

  test('la tête ne garde que la cible et la date ; la signature vient en dernier', async () => {
    chargerAnnonce.mockResolvedValueOnce(annonce({ prenom: 'Awa', nom: 'Fictive', role: 'enseignant' }));
    const rendu = await monter();
    const ecrit = textes(rendu);
    expect(ecrit[0]).toBe('Promotion fictive');
    expect(ecrit.slice(-2)).toEqual(['Awa Fictive', 'app.signature.roles.enseignant']);
    expect(ecrit.filter((x) => x === 'Awa Fictive')).toHaveLength(1);
    const bloc = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessible && /^app\.signature\.lue/.test(n.props.accessibilityLabel ?? ''));
    expect(bloc).toHaveLength(1);
  });

  test('avec une signature de service : sous le nom, à la place du rôle, copiable, sans lien actif', async () => {
    chargerAnnonce.mockResolvedValueOnce({ ...annonce({ prenom: 'Awa', nom: 'Fictive', role: 'admin' }), signature: 'Service de la scolarité\n01 00 00 00 00\nscolarite@ecole.example' });
    const rendu = await monter();
    const ecrit = textes(rendu);
    expect(ecrit.slice(-2)).toEqual(['Awa Fictive', 'Service de la scolarité\n01 00 00 00 00\nscolarite@ecole.example']);
    expect(ecrit).not.toContain('app.signature.roles.admin');
    const bloc = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessible && /^app\.signature\.lue/.test(n.props.accessibilityLabel ?? ''));
    expect(bloc).toHaveLength(1);
    expect(bloc[0].props.accessibilityLabel).toBe('app.signature.lue|{"signature":"Awa Fictive, Service de la scolarité, 01 00 00 00 00, scolarite@ecole.example"}');
    const texte = rendu.root.findAllByType(Text).find((n) => [].concat(n.props.children).join('').startsWith('Service de la scolarité'));
    expect(texte.props.selectable).toBe(true);
    expect(texte.props.onPress).toBeUndefined();
    expect(ouvrirAdresse).not.toHaveBeenCalled();
  });

  test('sans auteur mais avec la signature publiée : elle s\'affiche seule', async () => {
    chargerAnnonce.mockResolvedValueOnce({ ...annonce(null), signature: 'Service des stages' });
    const rendu = await monter();
    expect(textes(rendu).slice(-1)).toEqual(['Service des stages']);
    expect(rendu.root.findAll((n) => /^app\.signature\.lue/.test(n.props.accessibilityLabel ?? ''))).not.toHaveLength(0);
  });

  test('une signature vide ou absente garde l\'affichage actuel : nom et rôle', async () => {
    chargerAnnonce.mockResolvedValueOnce({ ...annonce({ prenom: 'Awa', nom: 'Fictive', role: 'enseignant' }), signature: '   ' });
    const rendu = await monter();
    expect(textes(rendu).slice(-2)).toEqual(['Awa Fictive', 'app.signature.roles.enseignant']);
  });

  test('sans auteur : pas de bloc de signature', async () => {
    chargerAnnonce.mockResolvedValueOnce(annonce(null));
    const rendu = await monter();
    expect(rendu.root.findAll((n) => /^app\.signature\.lue/.test(n.props.accessibilityLabel ?? ''))).toHaveLength(0);
    expect(textes(rendu)).toContain('Titre fictif');
  });
});
