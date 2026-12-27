// Rôle : rendu de « Mes cours » et de l'espace d'un cours (conception, § 1 et § 4) : carte sans code ni groupe, pastilles, partie par défaut, supports avec leur poids, questions.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Text, View } from 'react-native';

const mockRouteur = { push: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
let mockParametres = {};
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: {}, useReducedMotion: () => true }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useRouter: () => mockRouteur, useLocalSearchParams: () => mockParametres }));
jest.mock('../src/apercu/reseau', () => ({ useModeTelechargement: () => 'appui' }));
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (cle) => cle, i18n: { language: 'fr' } }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: 'a', lettre: 'l', lettreAttenuee: 'la', filet: 'f', cadre: 'c' } }), lineColor: () => 'ligne' }));
jest.mock('../src/ui/Appui', () => {
  const { View: Vue } = require('react-native');
  return ({ children, className, exterieur, haptique, ...props }) => <Vue {...props}>{children}</Vue>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('../src/ui/BoutonEntete', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View: Vue } = require('react-native');
  const Ecran = ({ titre, children }) => <Vue><T>{titre}</T>{children}</Vue>;
  return { __esModule: true, default: Ecran, Message: ({ children }) => <T>{children}</T> };
});
jest.mock('../src/etudes/EtatsEcran', () => {
  const { Text: T } = require('react-native');
  return ({ etat, tx }) => (etat.erreur ? <T>{tx.echec}</T> : null);
});
jest.mock('../src/documents/fichiers', () => ({ dejaTelecharge: () => null, formatDe: () => ({ format: 'PDF' }), formatTaille: (o) => (o ? `${Math.round(o / 1024)} Ko` : '') }));
jest.mock('../src/cours/SondagesOuverts', () => () => null);
jest.mock('../src/cours/ouvrirSupport', () => ({ ouvrirSupport: jest.fn(() => Promise.resolve()), ouvrirDocumentBibliotheque: jest.fn() }));
jest.mock('../src/cours/useCours', () => ({ useListeCours: jest.fn(), useCoursDeLaListe: jest.fn(), useEspaceCours: jest.fn() }));
for (const icone of ['arrow-down-to-line', 'arrow-left', 'chevron-right', 'file-text', 'globe', 'library', 'link', 'mail', 'map-pin', 'megaphone', 'messages-square']) jest.mock(`lucide-react-native/icons/${icone}`, () => () => null);
jest.mock('../src/cours/EnteteCours', () => () => null);
jest.mock('../src/cours/PartieAPropos', () => () => null);
global.IS_REACT_ACT_ENVIRONMENT = true;

const useCours = require('../src/cours/useCours');
const { ouvrirSupport } = require('../src/cours/ouvrirSupport');
const MesCours = require('../src/app/cours/index').default;
const EspaceDuCours = require('../src/app/cours/[classe]').default;

const ETAT = { chargement: false, erreur: false, horsLigne: false, rafraichit: false };
const recent = new Date(Date.now() - 2 * 864e5).toISOString();
const classe = (g, nom, questions = false) => ({ id_groupe: g, nom_groupe: nom, questions_actives: questions });
const coursB = (classes) => ({ id_cours: 2, code_cours: 'MOD-B', nom_cours: 'Module fictif B', classes });
const espace = (g, nom, titre) => ({ classe: classe(g, nom), sections: [{ id_section: g, titre, supports: [{ id_support: g, type: 'document', titre: `Support ${g}`, taille: 2048, type_mime: 'application/pdf', createdAt: recent }] }] });

const monter = (Ecran) => {
  let rendu;
  act(() => {
    rendu = create(<Ecran />);
  });
  return rendu;
};
const textes = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).join(''));
const role = (rendu, r) => rendu.root.findAll((n) => n.type === View && n.props.accessibilityRole === r);

beforeEach(() => {
  jest.clearAllMocks();
  mockParametres = {};
});

describe('Mes cours', () => {
  test('une carte par cours : son nom et « Nouveau », ni code ni groupe (Q10) ; la carte ouvre le cours entier', () => {
    useCours.useListeCours.mockReturnValue({ donnees: { cours: [coursB([classe(4, 'Promotion'), classe(5, 'Groupe TD')])] }, nouveaux: new Set([2]), etat: ETAT, recharger: jest.fn(), tirer: jest.fn() });
    const rendu = monter(MesCours);
    expect(textes(rendu)).toEqual(expect.arrayContaining(['Mes cours', 'Module fictif B', 'Nouveau']));
    expect(textes(rendu).join(' ')).not.toMatch(/MOD-B|Promotion|Groupe TD/);
    const carte = role(rendu, 'button').find((b) => /Module fictif B/.test(b.props.accessibilityLabel));
    expect(carte.props.accessibilityLabel).toBe('Module fictif B, nouveautés depuis votre dernière visite');
    act(() => carte.props.onPress());
    expect(mockRouteur.push).toHaveBeenCalledWith({ pathname: '/cours/[classe]', params: { classe: '2', nom: 'Module fictif B', ligne: 'MOD-B' } });
  });

  test('liste vide : la phrase et « Actualiser » ; échec : le message d\'échec', () => {
    const recharger = jest.fn();
    useCours.useListeCours.mockReturnValue({ donnees: { cours: [] }, nouveaux: new Set(), etat: ETAT, recharger, tirer: jest.fn() });
    const vide = monter(MesCours);
    expect(textes(vide).join(' ')).toMatch(/Vos cours apparaissent dès que l’école publie votre emploi du temps/);
    act(() => role(vide, 'button').find((b) => b.props.accessibilityLabel === 'Actualiser').props.onPress());
    expect(recharger).toHaveBeenCalled();
    useCours.useListeCours.mockReturnValue({ donnees: null, nouveaux: new Set(), etat: { ...ETAT, erreur: true }, recharger, tirer: jest.fn() });
    expect(textes(monter(MesCours)).join(' ')).toMatch(/Vos cours n’ont pas pu s’afficher/);
  });
});

describe('Espace d\'un cours', () => {
  const preparer = (cours, espaces) => {
    useCours.useCoursDeLaListe.mockReturnValue({ cours, introuvable: !cours });
    useCours.useEspaceCours.mockReturnValue({ donnees: { espaces, documents: [] }, sondages: [], etat: ETAT, recharger: jest.fn(), rechargerSondages: jest.fn() });
  };

  test('ouvre sur Flux ; pas de pastille Questions sans questions ouvertes ; une pastille change la partie dans l\'adresse', () => {
    preparer(coursB([classe(4, 'Promotion')]), [espace(4, 'Promotion', 'Chapitre fictif')]);
    mockParametres = { classe: '2' };
    const rendu = monter(EspaceDuCours);
    const onglets = role(rendu, 'tab');
    expect(onglets.map((o) => [o.props.accessibilityLabel, o.props.accessibilityState.selected])).toEqual([['Flux', true], ['Supports de cours', false], ['À propos', false]]);
    expect(textes(rendu)).toEqual(expect.arrayContaining(['Module fictif B', 'Support 4']));
    act(() => onglets[1].props.onPress());
    expect(mockRouteur.setParams).toHaveBeenCalledWith({ partie: 'supports' });
    act(() => role(rendu, 'button').find((b) => /^Support 4\./.test(b.props.accessibilityLabel)).props.onPress());
    expect(ouvrirSupport).toHaveBeenCalledWith(mockRouteur, expect.objectContaining({ id_support: 4 }), 'MOD-B');
  });

  test('Supports : sections rangées par classe quand le cours en réunit deux (Q13), poids de chaque fichier', () => {
    preparer(coursB([classe(4, 'Promotion'), classe(5, 'Groupe TD')]), [espace(4, 'Promotion', 'Chapitre fictif'), espace(5, 'Groupe TD', 'Série fictive')]);
    mockParametres = { classe: '2-5', partie: 'supports' };
    const rendu = monter(EspaceDuCours);
    const vus = textes(rendu);
    expect(vus).toEqual(expect.arrayContaining(['Promotion', 'Chapitre fictif', 'Groupe TD', 'Série fictive', '2 Ko']));
    expect(vus.indexOf('Promotion')).toBeLessThan(vus.indexOf('Chapitre fictif'));
  });

  test('Questions : une entrée par classe ouverte, vers les écrans de COU-04', () => {
    preparer(coursB([classe(4, 'Promotion', true)]), [espace(4, 'Promotion', 'Chapitre fictif')]);
    mockParametres = { classe: '2', partie: 'questions' };
    const rendu = monter(EspaceDuCours);
    expect(role(rendu, 'tab').map((o) => o.props.accessibilityLabel)).toEqual(['Flux', 'Supports de cours', 'Questions', 'À propos']);
    const entree = role(rendu, 'button').find((b) => /^Questions de la classe/.test(b.props.accessibilityLabel));
    act(() => entree.props.onPress());
    expect(mockRouteur.push).toHaveBeenCalledWith({ pathname: '/questions/[classe]', params: { classe: '2-4', nom: 'Module fictif B', ligne: 'MOD-B' } });
  });

  test('lien de notification sans nom : le nom du cours vient de la réponse du serveur', () => {
    preparer({ id_cours: 1, code_cours: '', nom_cours: '', classes: [classe(2, '')] }, [{ ...espace(2, 'Groupe fictif', 'Chapitre fictif'), cours: { nom_cours: 'Cours fictif du serveur', code_cours: 'MOD-S' } }]);
    mockParametres = { classe: '1-2' };
    expect(textes(monter(EspaceDuCours))).toContain('Cours fictif du serveur');
  });

  test('une partie inconnue ou éteinte retombe sur Flux ; un cours introuvable le dit', () => {
    preparer(coursB([classe(4, 'Promotion')]), []);
    mockParametres = { classe: '2', partie: 'questions' };
    expect(role(monter(EspaceDuCours), 'tab').find((o) => o.props.accessibilityState.selected).props.accessibilityLabel).toBe('Flux');
    preparer(null, []);
    mockParametres = { classe: 'abc' };
    expect(textes(monter(EspaceDuCours)).join(' ')).toMatch(/pas dans votre liste/);
  });
});
