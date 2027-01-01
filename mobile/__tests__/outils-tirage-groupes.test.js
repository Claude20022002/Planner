// Rôle : tirage animé et envoi des groupes (MOB-30, avenant 1) : le nom montré est celui tiré, un seul tirage, un seul envoi, rien sans confirmation.
import React from 'react';
import { AccessibilityInfo, Alert, Text } from 'react-native';
import { act, create } from 'react-test-renderer';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/theme', () => ({ useTheme: () => ({ couleurs: { accent: '#17395C', surAccent: '#FFFFFF', annule: '#B42318' } }) }));
jest.mock('../src/ui/Appui', () => {
  const { View } = require('react-native');
  return ({ children, className, haptique, exterieur, ...props }) => <View {...props}>{children}</View>;
});
jest.mock('../src/ui/Icone', () => () => null);
jest.mock('lucide-react-native/icons/arrow-left', () => () => null);
jest.mock('lucide-react-native/icons/check', () => () => null);
jest.mock('lucide-react-native/icons/chevron-down', () => () => null);
jest.mock('lucide-react-native/icons/chevron-right', () => () => null);
jest.mock('lucide-react-native/icons/circle-alert', () => () => null);
jest.mock('lucide-react-native/icons/minus', () => () => null);
jest.mock('lucide-react-native/icons/plus', () => () => null);
jest.mock('../src/board/Ecran', () => {
  const { Text: T, View } = require('react-native');
  return { __esModule: true, default: ({ titre, retour, children }) => <View><T>{titre}</T>{retour}{children}</View>, Message: ({ children }) => <T>{children}</T> };
});
jest.mock('../src/ui/Squelette', () => ({ SqueletteListe: () => null }));
jest.mock('../src/verre/Feuille', () => {
  const { Text: T, View } = require('react-native');
  return ({ titre, children }) => <View><T>{titre}</T>{children}</View>;
});
jest.mock('../src/verre/Defilement', () => ({ children }) => children);
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
const mockRouter = { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, Redirect: ({ href }) => `vers ${href}` }));
jest.mock('../src/api/donnees', () => ({ roleDuCompte: () => 'enseignant' }));
jest.mock('../src/api/client', () => ({ planner: jest.fn() }));
jest.mock('react-native-worklets', () => ({ scheduleOnRN: (f, ...args) => f(...args) }));

const mockReduire = { valeur: false };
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
    useReducedMotion: () => mockReduire.valeur,
    useSharedValue: (depart) => useState(() => partagee(depart))[0],
    useAnimatedStyle: (style) => style(),
    useAnimatedReaction: () => {},
    withTiming: (vers) => vers,
    cancelAnimation: () => {},
    Easing: { bezier: () => 0 },
  };
});

require('../src/i18n');
const { planner } = require('../src/api/client');
const { viderOutils, lireOutils, garderListe } = require('../src/enseignant/outils/memoire');
const { DUREE_DEFILE_MS } = require('../src/enseignant/outils/DefileNoms');
const Tirage = require('../src/app/outils/tirage').default;
const Groupes = require('../src/app/outils/groupes').default;

global.IS_REACT_ACT_ENVIRONMENT = true;

const CLASSES = [{ id_cours: 1, id_groupe: 9, nom_cours: 'Algèbre', nom_groupe: 'G1' }];
const ELEVES = [1, 2, 3, 4].map((n) => ({ id_user: n, nom: `Nom${n}`, prenom: `P${n}` }));
const repondre = (classes = CLASSES, eleves = ELEVES) => planner.mockImplementation(async (chemin, options) => {
  if (chemin === '/annonces' && options?.method === 'POST') return { id: 1 };
  if (String(chemin).endsWith('/eleves')) return { etudiants: eleves };
  return classes;
});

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
const mesurer = (rendu) => {
  const caches = rendu.root.findAll((n) => n.props.onLayout && n.props.style?.opacity === 0);
  caches.forEach((n) => n.props.onLayout({ nativeEvent: { layout: { height: 40 } } }));
};

let dit;
let alerte;
beforeEach(() => {
  mockReduire.valeur = false;
  planner.mockReset();
  repondre();
  viderOutils();
  jest.clearAllMocks();
  jest.spyOn(Math, 'random').mockReturnValue(0);
  dit = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
  alerte = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(async () => {
  await demonter();
  Math.random.mockRestore();
  dit.mockRestore();
  alerte.mockRestore();
  jest.useRealTimers();
});

test('le nom montré est celui qui a été tiré', async () => {
  mockReduire.valeur = true;
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Tirer un étudiant');
  expect(texte(rendu)).toContain('P1 Nom1');
  expect(dit).toHaveBeenCalledTimes(1);
  expect(dit).toHaveBeenCalledWith('P1 Nom1');
});

test('deux appuis rapides ne tirent pas deux personnes', async () => {
  mockReduire.valeur = true;
  const rendu = await monter(Tirage);
  const tirerBouton = bouton(rendu, 'Tirer un étudiant');
  await act(async () => {
    tirerBouton.props.onPress();
    tirerBouton.props.onPress();
  });
  expect(lireOutils().listes['1-9'].tour.passes).toHaveLength(1);
  expect(dit).toHaveBeenCalledTimes(1);
});

test('un appui pendant le défilement montre tout de suite le résultat', async () => {
  jest.useFakeTimers();
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  expect(bouton(rendu, 'Marquer absent')).toBeUndefined();
  await appuyer(rendu, 'Voir le résultat');
  expect(texte(rendu)).toContain('P1 Nom1');
  expect(bouton(rendu, 'Marquer absent')).toBeTruthy();
  expect(dit).toHaveBeenCalledTimes(1);
});

test('animations réduites : le nom s’affiche sans défiler', async () => {
  mockReduire.valeur = true;
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Tirer un étudiant');
  expect(texte(rendu)).toContain('P1 Nom1');
  expect(bouton(rendu, 'Voir le résultat')).toBeUndefined();
  expect(bouton(rendu, 'Marquer absent')).toBeTruthy();
});

test('quitter l’écran pendant le défilement arrête tout', async () => {
  jest.useFakeTimers();
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  await demonter();
  await act(async () => { jest.advanceTimersByTime(DUREE_DEFILE_MS + 50); });
  expect(dit).not.toHaveBeenCalled();
});

test('rien ne part sans confirmation ; le corps part au groupe, sans e-mail', async () => {
  mockReduire.valeur = true;
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  expect(alerte).toHaveBeenCalledTimes(1);
  expect(alerte.mock.calls[0][0]).toContain('G1');
  expect(alerte.mock.calls[0][1]).toMatch(/4 groupes/);
  expect(planner.mock.calls.some(([c, o]) => c === '/annonces' && o?.method === 'POST')).toBe(false);
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  const envoi = planner.mock.calls.find(([c, o]) => c === '/annonces' && o?.method === 'POST');
  expect(envoi[1].body).toMatchObject({ portee: 'groupe', id_cible: 9, envoyer_email: false, public: 'etudiants' });
  expect(envoi[1].body.corps).toContain('- P');
  expect(envoi[1].body.titre).toBe('Liste des groupes');
});

test('après l’envoi, la même liste ne repart pas', async () => {
  mockReduire.valeur = true;
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  expect(texte(rendu)).toContain('La liste est envoyée aux étudiants.');
  expect(bouton(rendu, 'Envoyer aux étudiants')).toBeUndefined();
  expect(planner.mock.calls.filter(([c, o]) => c === '/annonces' && o?.method === 'POST')).toHaveLength(1);
});

test('une liste trop longue est refusée avant l’envoi', async () => {
  mockReduire.valeur = true;
  const longs = [1, 2].map((n) => ({ id_user: n, nom: 'N'.repeat(6000), prenom: `P${n}` }));
  repondre(CLASSES, longs);
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 2 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  expect(alerte).not.toHaveBeenCalled();
  expect(texte(rendu)).toContain('La liste est trop longue pour une annonce. Partagez-la autrement.');
  expect(planner.mock.calls.some(([c]) => c === '/annonces')).toBe(false);
});

test('réponse perdue : rien n’est renvoyé seul, l’écran invite à voir les annonces', async () => {
  mockReduire.valeur = true;
  planner.mockImplementation(async (chemin, options) => {
    if (chemin === '/annonces' && options?.method === 'POST') throw Object.assign(new Error('reseau'), { code: 'RESEAU' });
    if (String(chemin).endsWith('/eleves')) return { etudiants: ELEVES };
    return CLASSES;
  });
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  expect(texte(rendu)).toContain('Ouvrez les annonces de la classe');
  expect(planner.mock.calls.filter(([c, o]) => c === '/annonces' && o?.method === 'POST')).toHaveLength(1);
});

test('un seul envoi même si l’on confirme deux fois', async () => {
  mockReduire.valeur = true;
  let rendre;
  planner.mockImplementation((chemin, options) => {
    if (chemin === '/annonces' && options?.method === 'POST') return new Promise((ok) => { rendre = ok; });
    if (String(chemin).endsWith('/eleves')) return Promise.resolve({ etudiants: ELEVES });
    return Promise.resolve(CLASSES);
  });
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  const confirmer = alerte.mock.calls[0][2][1].onPress;
  await act(async () => { confirmer(); confirmer(); });
  expect(planner.mock.calls.filter(([c, o]) => c === '/annonces' && o?.method === 'POST')).toHaveLength(1);
  await act(async () => { rendre({ id: 1 }); });
});

test('changer de classe pendant l’envoi n’écrit pas sur l’autre classe', async () => {
  mockReduire.valeur = true;
  const deux = [...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }];
  let rendre;
  planner.mockImplementation((chemin, options) => {
    if (chemin === '/annonces' && options?.method === 'POST') return new Promise((ok) => { rendre = ok; });
    if (String(chemin).endsWith('/eleves')) return Promise.resolve({ etudiants: ELEVES });
    return Promise.resolve(deux);
  });
  const rendu = await monter(Groupes);
  const { garder } = require('../src/enseignant/outils/memoire');
  await act(async () => { garder({ derniere: '1-9' }); });
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  await act(async () => { garder({ derniere: '2-10' }); });
  await act(async () => { garderListe('2-10', { eleves: ELEVES, groupes: { liste: [[ELEVES[0]]], retouche: false } }); });
  await act(async () => { rendre({ id: 1 }); });
  expect(lireOutils().listes['1-9'].groupes.envoi.etat).toBe('ok');
  expect(lireOutils().listes['2-10'].groupes.envoi).toBeUndefined();
});

test('absent pendant le défilement : le tirage s’arrête et l’écran reste utilisable', async () => {
  jest.useFakeTimers();
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Revoir la liste');
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  expect(bouton(rendu, 'Voir le résultat')).toBeTruthy();
  const tire = rendu.root.findAll((n) => n.props.accessibilityRole === 'switch' && String(n.props.accessibilityLabel).startsWith('P1 Nom1'))[0];
  await act(async () => { tire.props.onPress(); });
  expect(bouton(rendu, 'Voir le résultat')).toBeUndefined();
  expect(bouton(rendu, 'Tirer un étudiant')).toBeTruthy();
  await act(async () => { jest.runOnlyPendingTimers(); });
  await appuyer(rendu, 'Tirer un étudiant');
  expect(bouton(rendu, 'Voir le résultat')).toBeTruthy();
});

test('changer de classe pendant le défilement arrête le tirage', async () => {
  jest.useFakeTimers();
  const deux = [...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }];
  repondre(deux);
  const rendu = await monter(Tirage);
  const { garder } = require('../src/enseignant/outils/memoire');
  await act(async () => { garder({ derniere: '1-9' }); });
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  expect(bouton(rendu, 'Voir le résultat')).toBeTruthy();
  await act(async () => { garder({ derniere: '2-10' }); });
  expect(bouton(rendu, 'Voir le résultat')).toBeUndefined();
  expect(bouton(rendu, 'Tirer un étudiant')).toBeTruthy();
  await act(async () => { jest.runOnlyPendingTimers(); });
  await appuyer(rendu, 'Tirer un étudiant');
  expect(bouton(rendu, 'Voir le résultat')).toBeTruthy();
});

test('pendant le défilement, « déjà passé » et le reste gardent leur valeur d’avant', async () => {
  jest.useFakeTimers();
  const rendu = await monter(Tirage);
  await appuyer(rendu, 'Revoir la liste');
  expect(texte(rendu)).toContain('Encore 4 sur 4');
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  expect(texte(rendu)).toContain('Encore 4 sur 4');
  expect(texte(rendu)).not.toContain('Déjà passé');
  await appuyer(rendu, 'Voir le résultat');
  expect(texte(rendu)).toContain('Encore 3 sur 4');
  expect(texte(rendu)).toContain('Déjà passé');
});

test('changer de classe ne rejoue pas les confettis', async () => {
  jest.useFakeTimers();
  const deux = [...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }];
  repondre(deux);
  const rendu = await monter(Tirage);
  const { garder, garderListe: garderClasse } = require('../src/enseignant/outils/memoire');
  await act(async () => { garder({ derniere: '1-9' }); });
  await appuyer(rendu, 'Tirer un étudiant');
  await act(async () => { mesurer(rendu); });
  await appuyer(rendu, 'Voir le résultat');
  const confettis = (r) => r.root.findAll((n) => Array.isArray(n.props.style) && n.props.style[0]?.width === 8);
  expect(confettis(rendu).length).toBeGreaterThan(0);
  await act(async () => { garderClasse('2-10', { eleves: ELEVES, tour: { passes: [1], absents: [], courant: 1 } }); });
  await act(async () => { garder({ derniere: '2-10' }); });
  expect(texte(rendu)).toContain('P1 Nom1');
  expect(confettis(rendu)).toHaveLength(0);
});

test('le refus s’efface après Refaire, un déplacement et un changement de classe', async () => {
  mockReduire.valeur = true;
  const deux = [...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }];
  const longs = [1, 2, 3, 4].map((n) => ({ id_user: n, nom: 'N'.repeat(3000), prenom: `P${n}` }));
  repondre(deux, longs);
  const rendu = await monter(Groupes);
  const { garder, garderListe: garderClasse } = require('../src/enseignant/outils/memoire');
  await act(async () => { garder({ derniere: '1-9' }); });
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  expect(texte(rendu)).toContain('La liste est trop longue pour une annonce.');
  await appuyer(rendu, 'Refaire les groupes');
  expect(texte(rendu)).not.toContain('La liste est trop longue pour une annonce.');
  await appuyer(rendu, 'Envoyer aux étudiants');
  expect(texte(rendu)).toContain('La liste est trop longue pour une annonce.');
  const nom = texte(rendu).match(/P\d N+/)[0];
  await appuyer(rendu, nom);
  const cible = rendu.root.findAll((n) => n.props.accessibilityRole === 'radio' && /^Groupe/.test(n.props.accessibilityLabel) && !n.props.accessibilityState.selected && n.props.onPress)[0];
  await act(async () => { cible.props.onPress(); });
  expect(texte(rendu)).not.toContain('La liste est trop longue pour une annonce.');
  await appuyer(rendu, 'Envoyer aux étudiants');
  expect(texte(rendu)).toContain('La liste est trop longue pour une annonce.');
  await act(async () => { garderClasse('2-10', { eleves: longs, groupes: { liste: [[longs[0]], [longs[1]], [longs[2]], [longs[3]]], retouche: false } }); });
  await act(async () => { garder({ derniere: '2-10' }); });
  expect(texte(rendu)).not.toContain('La liste est trop longue pour une annonce.');
});

test('un refus arrivé après un changement de classe ne se montre pas dans l’autre', async () => {
  mockReduire.valeur = true;
  let refuser;
  const deux = [...CLASSES, { id_cours: 2, id_groupe: 10, nom_cours: 'Droit', nom_groupe: 'G2' }];
  planner.mockImplementation((chemin, options) => {
    if (chemin === '/annonces' && options?.method === 'POST') return new Promise((_, non) => { refuser = non; });
    if (String(chemin).endsWith('/eleves')) return Promise.resolve({ etudiants: ELEVES });
    return Promise.resolve(deux);
  });
  const rendu = await monter(Groupes);
  const { garder } = require('../src/enseignant/outils/memoire');
  await act(async () => { garder({ derniere: '1-9' }); });
  await appuyer(rendu, 'Former 4 groupes');
  await appuyer(rendu, 'Envoyer aux étudiants');
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  await act(async () => { garderListe('2-10', { eleves: ELEVES, groupes: { liste: [[ELEVES[0]], [ELEVES[1]]], retouche: false } }); garder({ derniere: '2-10' }); });
  await act(async () => { refuser(Object.assign(new Error('refus'), { statut: 403 })); });
  expect(texte(rendu)).not.toContain('La liste n’a pas pu être envoyée.');
  await act(async () => { garder({ derniere: '1-9' }); });
  expect(bouton(rendu, 'Envoyer aux étudiants')).toBeTruthy();
});

test('pendant l’envoi, le bouton dit « Envoi en cours » ; Refaire et le déplacement attendent', async () => {
  mockReduire.valeur = true;
  let rendre;
  planner.mockImplementation((chemin, options) => {
    if (chemin === '/annonces' && options?.method === 'POST') return new Promise((ok) => { rendre = ok; });
    if (String(chemin).endsWith('/eleves')) return Promise.resolve({ etudiants: ELEVES });
    return Promise.resolve(CLASSES);
  });
  const rendu = await monter(Groupes);
  await appuyer(rendu, 'Former 4 groupes');
  const avant = JSON.stringify(lireOutils().listes['1-9'].groupes.liste.map((g) => g.map((e) => e.id_user)));
  await appuyer(rendu, 'Envoyer aux étudiants');
  await act(async () => { alerte.mock.calls[0][2][1].onPress(); });
  expect(texte(rendu)).toContain('Envoi en cours');
  expect(bouton(rendu, 'Envoyer aux étudiants')).toBeUndefined();
  const envoyer = rendu.root.findAll((n) => n.props.accessibilityLabel === 'Envoi en cours')[0];
  expect(envoyer.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
  await appuyer(rendu, 'P1 Nom1');
  expect(texte(rendu)).not.toContain('Déplacer P1 Nom1');
  const pied = bouton(rendu, 'Refaire les groupes');
  expect(pied.props.accessibilityState?.disabled).toBe(true);
  await act(async () => { pied.props.onPress(); });
  expect(JSON.stringify(lireOutils().listes['1-9'].groupes.liste.map((g) => g.map((e) => e.id_user)))).toBe(avant);
  await act(async () => { rendre({ id: 1 }); });
});
