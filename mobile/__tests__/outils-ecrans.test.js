// Rôle : écrans des outils du prof (MOB-30), avec les vrais textes : accès réservé, parcours de chaque outil, classes du prof seulement.
import React from 'react';
import { act, create } from 'react-test-renderer';
import { Share, Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: {} }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return function AppuiDouble({ children, className, haptique, exterieur, ...props }) {
    return <View {...props}>{children}</View>;
  };
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('lucide-react-native/icons/chevron-down', () => () => null);
jest.mock('lucide-react-native/icons/chevron-right', () => () => null);
jest.mock('lucide-react-native/icons/circle-alert', () => () => null);
jest.mock('lucide-react-native/icons/minus', () => () => null);
jest.mock('lucide-react-native/icons/pause', () => () => null);
jest.mock('lucide-react-native/icons/play', () => () => null);
jest.mock('lucide-react-native/icons/plus', () => () => null);
jest.mock('lucide-react-native/icons/rotate-ccw', () => () => null);
jest.mock('lucide-react-native/icons/shuffle', () => () => null);
jest.mock('lucide-react-native/icons/timer', () => () => null);
jest.mock('lucide-react-native/icons/users', () => () => null);
jest.mock('lucide-react-native/icons/x', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View } = require('react-native');
  return { __esModule: true, default: ({ titre, retour, children }) => <View><T>{titre}</T>{retour}{children}</View>, Message: ({ children }) => <T>{children}</T> };
});
jest.mock('../src/ui/Squelette', () => ({ SqueletteListe: () => null }));
jest.mock('../src/verre/Feuille', () => {
  const { Text: T, View } = require('react-native');
  return function FeuilleDouble({ titre, children }) {
    return <View><T>{titre}</T>{children}</View>;
  };
});
jest.mock('../src/verre/Defilement', () => ({ children }) => children);
jest.mock('../src/direct/ecranAllume', () => jest.fn());
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (f, ...args) => f(...args) }));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const { useState } = require('react');
  const partagee = (depart) => {
    let valeur = depart;
    return { get: () => valeur, set: (suivante) => { valeur = suivante; } };
  };
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c) => c },
    FadeIn: { duration: () => undefined },
    useReducedMotion: () => true,
    useSharedValue: (depart) => useState(() => partagee(depart))[0],
    useAnimatedStyle: (style) => style(),
    useAnimatedReaction: () => {},
    withTiming: (vers) => vers,
    cancelAnimation: () => {},
    Easing: { bezier: () => 0 },
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
const mockRouter = { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, Redirect: ({ href }) => `vers ${href}` }));
let mockRole = 'enseignant';
jest.mock('../src/api/donnees', () => ({ roleDuCompte: () => mockRole }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('../src/notifications', () => ({ Notifications: null }));

require('../src/i18n');
const { planner } = require('../src/api/client');
const useEcranAllume = require('../src/direct/ecranAllume');
const { viderOutils } = require('../src/enseignant/outils/memoire');
const Outils = require('../src/app/outils/index').default;
const Minuteur = require('../src/app/outils/minuteur').default;
const Tirage = require('../src/app/outils/tirage').default;
const Groupes = require('../src/app/outils/groupes').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const CLASSES = [{ id_cours: 1, id_groupe: 9, nom_cours: 'Algèbre', nom_groupe: 'G1' }];
const ELEVES = [1, 2, 3, 4].map((n) => ({ id_user: n, nom: `Nom${n}`, prenom: `P${n}`, email: `p${n}@exemple.test` }));
const repondre = (classes = CLASSES, eleves = ELEVES) => planner.mockImplementation(async (chemin) => (chemin.endsWith('/eleves') ? { etudiants: eleves } : classes));

const texte = (rendu) => rendu.root.findAllByType(Text).map((n) => [].concat(n.props.children).filter((c) => typeof c !== 'object').join('')).join(' | ');
const bouton = (rendu, libelle) => rendu.root.findAll((n) => n.props.accessibilityLabel === libelle && n.props.onPress)[0];
const appuyer = async (rendu, libelle) => act(async () => { bouton(rendu, libelle).props.onPress(); });
const montes = [];
const monter = async (Page) => {
  let rendu;
  await act(async () => { rendu = create(<Page />); });
  montes.push(rendu);
  return rendu;
};

const demonter = () => act(async () => { montes.splice(0).forEach((r) => r.unmount()); });
afterEach(demonter);
beforeEach(() => { mockRole = 'enseignant'; planner.mockReset(); repondre(); viderOutils(); jest.clearAllMocks(); });

test.each([['Outils', Outils], ['Minuteur', Minuteur], ['Tirage', Tirage], ['Groupes', Groupes]])('%s : un étudiant est renvoyé à l’accueil', async (_nom, Page) => {
  mockRole = 'etudiant';
  const rendu = await monter(Page);
  expect(JSON.stringify(rendu.toJSON())).toBe('"vers /"');
});

test('Outils ouvre chacun de ses trois écrans', async () => {
  const rendu = await monter(Outils);
  rendu.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.onPress && /\. /.test(n.props.accessibilityLabel ?? '') && typeof n.type === 'string').forEach((n) => n.props.onPress());
  expect(mockRouter.push.mock.calls.map(([c]) => c)).toEqual(['/outils/minuteur', '/outils/tirage', '/outils/groupes']);
});

test('les classes viennent de « mes classes » ; un seul groupe s’ouvre sans choix, sans lire d’adresse', async () => {
  const rendu = await monter(Tirage);
  expect(planner.mock.calls.map(([c]) => c)).toEqual(['/enseignants/mes-classes', '/classes/1/9/eleves']);
  await appuyer(rendu, 'Tirer un étudiant');
  expect(texte(rendu)).toMatch(/P\d Nom\d/);
  expect(texte(rendu)).toContain('Encore 3 sur 4');
  expect(JSON.stringify(rendu.toJSON())).not.toContain('@exemple.test');
});

test('« Marquer absent » écarte la personne tirée, la liste permet de la remettre', async () => {
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Tirer un étudiant');
  await appuyer(rendu, 'Marquer absent');
  expect(texte(rendu)).toContain('Encore 3 sur 3');
  await appuyer(rendu, 'Revoir la liste');
  const absente = rendu.root.findAll((n) => n.props.accessibilityRole === 'switch' && n.props.accessibilityState?.checked === false)[0];
  await act(async () => { absente.props.onPress(); });
  expect(texte(rendu)).toContain('Encore 4 sur 4');
});

test('plusieurs classes : rien n’est lu avant le choix du prof', async () => {
  repondre([...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }]);
  const rendu = await monter(Groupes);
  expect(planner).toHaveBeenCalledTimes(1);
  expect(texte(rendu)).toContain('Choisissez une classe pour commencer.');
});

test('sans classe, sans étudiant ou sans réseau : l’écran dit pourquoi', async () => {
  repondre([]);
  expect(texte(await monter(Tirage))).toContain('Aucune classe ne vous est confiée');
  await demonter();
  viderOutils();
  repondre(CLASSES, []);
  expect(texte(await monter(Tirage))).toContain('pas encore d’étudiant');
  await demonter();
  viderOutils();
  planner.mockRejectedValue(Object.assign(new Error('x'), { code: 'RESEAU' }));
  const rendu = await monter(Tirage);
  expect(texte(rendu)).toContain('se charge avec Internet');
  repondre();
  await appuyer(rendu, 'Réessayer');
  expect(texte(rendu)).toContain('Tirer un étudiant');
});

test('une réponse arrivée après la déconnexion n’écrit aucun nom', async () => {
  const { lireOutils } = require('../src/enseignant/outils/memoire');
  let rendre;
  planner.mockImplementation((chemin) => (chemin.endsWith('/eleves') ? new Promise((ok) => { rendre = ok; }) : Promise.resolve(CLASSES)));
  await monter(Tirage);
  await demonter();
  viderOutils();
  await act(async () => { rendre({ etudiants: ELEVES }); });
  expect(lireOutils().listes).toEqual({});
});

test('groupes : former, déplacer, partager les noms seulement', async () => {
  const partage = jest.spyOn(Share, 'share').mockResolvedValue({});
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  expect(texte(rendu)).toContain('Groupe 4 · 1 étudiant');
  await appuyer(rendu, 'P1 Nom1');
  expect(texte(rendu)).toContain('Déplacer P1 Nom1');
  const cible = rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && /^Groupe/.test(n.props.accessibilityLabel) && !n.props.accessibilityState.selected && n.props.onPress)[0];
  await act(async () => { cible.props.onPress(); });
  expect(texte(rendu)).toContain('· 2 étudiants');
  await appuyer(rendu, 'Partager la liste');
  expect(partage.mock.calls[0][0].message).toContain('- P1 Nom1');
  expect(partage.mock.calls[0][0].message).not.toMatch(/@|id_user/);
});

test('minuteur : lancer, pause longue, reprise au bon temps ; il ne lit aucune classe', async () => {
  jest.useFakeTimers();
  const rendu = await monter(Minuteur);
  expect(rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'adjustable')).toHaveLength(3);
  await appuyer(rendu, 'Démarrer');
  expect(useEcranAllume).toHaveBeenLastCalledWith(true);
  expect(texte(rendu)).toContain('Fin à');
  expect(texte(rendu)).toContain('Gardez l’application ouverte');
  await act(async () => { jest.advanceTimersByTime(60_000); });
  expect(texte(rendu)).toContain('04:00');
  await appuyer(rendu, 'Pause');
  await act(async () => { jest.advanceTimersByTime(600_000); });
  await appuyer(rendu, 'Reprendre');
  expect(texte(rendu)).toContain('04:00');
  await act(async () => { jest.advanceTimersByTime(241_000); });
  expect(texte(rendu)).toContain('Minuteur terminé');
  expect(planner).not.toHaveBeenCalled();
  await demonter();
  jest.useRealTimers();
});

test('à zéro, le motif est écrit et le minuteur ne part pas', async () => {
  const rendu = await monter(Minuteur);
  const minutes = rendu.root.findAll((n) => typeof n.type === 'string' && n.props.accessibilityRole === 'adjustable' && n.props.accessibilityLabel === 'Minutes')[0];
  for (let i = 0; i < 5; i += 1) {
    await act(async () => minutes.props.onAccessibilityAction({ nativeEvent: { actionName: 'decrement' } }));
  }
  expect(minutes.props.accessibilityValue.now).toBe(0);
  expect(texte(rendu)).toContain('Choisissez au moins 10 secondes.');
  expect(bouton(rendu, 'Démarrer').props.accessibilityState.disabled).toBe(true);
  await appuyer(rendu, 'Démarrer');
  expect(useEcranAllume).toHaveBeenLastCalledWith(false);
  expect(bouton(rendu, 'Annuler').props.disabled).toBe(true);
  await appuyer(rendu, 'Démarrer 5 min');
  expect(useEcranAllume).toHaveBeenLastCalledWith(true);
  expect(bouton(rendu, 'Annuler').props.disabled).toBe(false);
  await appuyer(rendu, 'Annuler');
  expect(bouton(rendu, 'Démarrer')).toBeDefined();
});
