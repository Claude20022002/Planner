// Rôle : vérifier le calage de la roue, ses bornes et la lecture de sa valeur.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { act, create } from 'react-test-renderer';
import { selectionAsync } from 'expo-haptics';
import { haptiqueActif } from '../src/ui/haptique';
import Roue from '../src/formulaire/Roue';
import { ContexteRoues, creerRegistre } from '../src/formulaire/rouesEnCours';

let mockReduire = true;
jest.mock('react-native-reanimated', () => {
  const { View: V } = require('react-native');
  const { useState } = require('react');
  const partagee = (depart) => {
    let valeur = depart;
    return { get: () => valeur, set: (suivante) => { valeur = suivante; } };
  };
  return { __esModule: true, default: { View: V }, useReducedMotion: () => mockReduire, useSharedValue: (v) => useState(() => partagee(v))[0], useAnimatedStyle: (f) => f() };
});
jest.mock('expo-haptics', () => ({ selectionAsync: jest.fn(async () => {}) }));
jest.mock('../src/ui/haptique', () => ({ haptiqueActif: jest.fn(() => true) }));

global.IS_REACT_ACT_ENVIRONMENT = true;

const props = { libelle: 'Minutes', min: 1, max: 4, valeur: 2, afficher: (n) => `0${n}` };
let rendu;
let onChanger;

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  haptiqueActif.mockReturnValue(true);
  onChanger = jest.fn();
  act(() => { rendu = create(<Roue {...props} onChanger={onChanger} />); });
});

afterEach(() => {
  act(() => { rendu.unmount(); });
  jest.useRealTimers();
});

const liste = () => rendu.root.findByType(ScrollView).props;
const roue = () => rendu.root.findAllByType(View).find((n) => n.props.accessibilityRole === 'adjustable').props;
const auCran = (n) => ({ nativeEvent: { contentOffset: { y: (n - props.min) * liste().snapToInterval } } });
const agir = (actionName) => roue().onAccessibilityAction({ nativeEvent: { actionName } });

test('le défilement natif se cale sur les crans, publie la valeur finale et vibre à chaque cran traversé', () => {
  expect(liste()).toMatchObject({ nestedScrollEnabled: true, disableIntervalMomentum: true });
  act(() => {
    liste().onScrollBeginDrag();
    liste().onScroll(auCran(3));
    liste().onScrollEndDrag(auCran(3));
    liste().onMomentumScrollBegin();
    liste().onScroll(auCran(4));
    liste().onMomentumScrollEnd(auCran(4));
  });
  act(() => { jest.advanceTimersByTime(200); });
  expect(onChanger).toHaveBeenCalledTimes(1);
  expect(onChanger).toHaveBeenCalledWith(4);
  expect(selectionAsync).toHaveBeenCalledTimes(2);
  expect(roue().accessibilityValue).toEqual({ min: 1, max: 4, now: 4, text: '04' });
});

test('le lecteur d’écran ajuste d’un cran, avec la valeur lue et ses bornes', () => {
  act(() => agir('decrement'));
  expect(onChanger).toHaveBeenCalledWith(1);
  act(() => { rendu.update(<Roue {...props} valeur={1} onChanger={onChanger} />); });
  act(() => agir('decrement'));
  expect(onChanger).toHaveBeenCalledTimes(1);
  expect(roue().accessibilityValue).toEqual({ min: 1, max: 4, now: 1, text: '01' });
  act(() => agir('increment'));
  expect(onChanger).toHaveBeenLastCalledWith(2);
});

test('un appui voisin fonctionne sans haptique si la préférence est désactivée', () => {
  haptiqueActif.mockReturnValue(false);
  const voisin = rendu.root.findAll((n) => typeof n.props.onPress === 'function' && n.props.style?.height === liste().snapToInterval)[2];
  act(() => voisin.props.onPress());
  expect(onChanger).toHaveBeenCalledWith(3);
  expect(selectionAsync).not.toHaveBeenCalled();
});

test('une mise à jour externe change le cran lu et ignore les événements du déplacement automatique', () => {
  act(() => { rendu.update(<Roue {...props} valeur={99} onChanger={onChanger} />); });
  act(() => {
    liste().onScroll(auCran(4));
    liste().onMomentumScrollEnd(auCran(4));
    agir('increment');
  });
  expect(roue().accessibilityValue).toEqual({ min: 1, max: 4, now: 4, text: '04' });
  expect(onChanger).not.toHaveBeenCalled();
  expect(selectionAsync).not.toHaveBeenCalled();
});

const ecrits = () => rendu.root.findAllByType(Text).map((n) => n.props.children);
const styleDuCran = (texte) => Object.assign({}, ...rendu.root.findAllByType(Text).find((n) => n.props.children === texte).parent.props.style);

test('l’unité s’accorde au nombre pendant que la roue tourne ; sans unité, rien ne s’ajoute', () => {
  expect(ecrits()).toEqual(['01', '02', '03', '04']);
  const unite = (n) => (n < 2 ? 'minute' : 'minutes');
  act(() => { rendu.update(<Roue {...props} unite={unite} largeurUnite={60} onChanger={onChanger} />); });
  expect(ecrits().at(-1)).toBe('minutes');
  act(() => {
    liste().onScrollBeginDrag();
    liste().onScroll(auCran(1));
  });
  expect(ecrits().at(-1)).toBe('minute');
  expect(onChanger).not.toHaveBeenCalled();
});

test('les voisins pâlissent et rapetissent ; animations réduites, ils gardent leur taille', () => {
  expect(styleDuCran('02').opacity).toBe(1);
  expect(styleDuCran('03').opacity).toBeLessThan(1);
  expect(styleDuCran('04').opacity).toBeLessThan(styleDuCran('03').opacity);
  expect(styleDuCran('03').transform).toBeUndefined();
  mockReduire = false;
  act(() => { rendu.update(<Roue {...props} key="animee" onChanger={onChanger} />); });
  const taille = (texte) => styleDuCran(texte).transform.find((t) => t.scale !== undefined).scale;
  expect(taille('02')).toBe(1);
  expect(taille('04')).toBeLessThan(taille('03'));
  mockReduire = true;
});

test('un bouton touché pendant que la roue tourne prend le cran affiché, et laisse celles d’un autre formulaire', () => {
  const sien = creerRegistre();
  const autre = creerRegistre();
  const dans = (valeur) => <ContexteRoues.Provider value={sien}><Roue {...props} valeur={valeur} onChanger={onChanger} /></ContexteRoues.Provider>;
  act(() => { rendu.update(dans(2)); });
  expect(sien.enMouvement()).toBe(false);
  act(() => {
    liste().onScrollBeginDrag();
    liste().onScroll(auCran(4));
  });
  expect(sien.enMouvement()).toBe(true);
  act(() => autre.poser());
  expect(onChanger).not.toHaveBeenCalled();
  act(() => sien.poser());
  expect(sien.enMouvement()).toBe(false);
  expect(onChanger).toHaveBeenCalledTimes(1);
  expect(onChanger).toHaveBeenCalledWith(4);
  // Roue arrêtée : rien à reprendre
  act(() => { rendu.update(dans(4)); });
  act(() => sien.poser());
  expect(onChanger).toHaveBeenCalledTimes(1);
});
